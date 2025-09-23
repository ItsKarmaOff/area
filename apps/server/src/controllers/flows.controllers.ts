import { Request, Response } from "express";
import * as srvc from "../services/flows.services";
import * as t_srvc from "../services/triggers.services";
import * as u_srvc from "../services/users.services";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import {
  IEdge,
  IFlow,
  INodeCron,
  INodeGoogle,
  INodePosition,
  INodes,
} from "@repo/types";
import { verifyEmail } from "../utils/isEmailValid";
import { JwtPayload } from "jsonwebtoken";
import { decodeToken, verifyToken } from "../utils/token";
import cron, { ScheduledTask } from "node-cron";
import { ICronSchema, IGoogleSchema } from "../schemas/triggers.schema";

export async function listFlows(req: Request, res: Response) {
  const flows = await srvc.findAllFlows();
  res.send(flows);
}

export async function flowsById(req: Request, res: Response) {
  const id = req.params.id;
  const user = (req as any).user;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));

  const flow = await srvc.findFlowsById(id, user.email);
  if (flow == null) return res.status(404).json(errorF("Flow not found"));
  res.send(flow);
}

export async function flowsByUser(req: Request, res: Response) {
  const user = (req as any).user;
  const flows = await srvc.findFlowsByUserEmail(user.email);
  res.json(flows);
}

export async function createFlow(req: Request, res: Response) {
  const user = (req as any).user;
  const body: IFlow = req.body;
  body.email = user.email;

  const newFlow = await srvc.createFlow(body);
  res.status(201).send(newFlow);
}

export async function createNewNode(req: Request, res: Response) {
  const id = req.params.id;
  const user = (req as any).user;
  const body: INodes = req.body;
  let node: INodeCron | INodeGoogle | null = null;
  if (body.type === "triggerSchedule")
    node = await t_srvc.createNodeCron({ cronValue: "* * * * *" });
  if (body.type === "sendEmail")
    node = await t_srvc.createNodeGoogle({
      email: "",
      content: "",
      subject: "",
    }); // sûrement changer sendEmail par autre chose ?
  console.log("nodeId: ", node);
  if (node) body.nodeId = node._id;
  console.log("body: ", body);
  const newFlow = await srvc.createNewNode(id, user.email, body);
  res.status(201).send(newFlow);
}

const tasks = new Map<string, ScheduledTask>();

export async function activateWorkflow(req: Request, res: Response) {
  const id = req.params.id;
  const user = (req as any).user;

  const flow = await srvc.findFlowsById(id, user.email);
  if (!flow) return;

  const allTargets = new Set(flow.edges.map((e) => e.target));
  const n_sources = flow.nodes
    .map((n) => n._id.toString())
    .filter((id) => !allTargets.has(id));
  const nextBySource = new Map<string, string[]>();
  for (const e of flow.edges) {
    if (!nextBySource.has(e.source)) nextBySource.set(e.source, []);
    nextBySource.get(e.source)!.push(e.target);
  }
  n_sources.map((source) => {
    const firstEntry = flow.nodes.find((node) => String(node._id) === source);
    if (!firstEntry) return;
    if (firstEntry.type === "triggerSchedule") {
      const taskId = `flow-${firstEntry._id}`;
      if (tasks.has(taskId)) {
        tasks.get(taskId)?.stop();
        tasks.delete(taskId);
      }
      const task = cron.schedule("*/5 * * * * *", async () => {
        const queue: string[] = [String(firstEntry?._id)];
        const visited = new Set<string>();

        while (queue.length) {
          const curId = queue.shift()!;
          if (visited.has(curId)) continue;
          if (!curId) break;

          visited.add(curId);

          const node = flow.nodes.find((node) => String(node._id) === curId);
          if (node?.type === "sendEmail") {
            console.log("sendEmail");
          }
          const targets = nextBySource.get(curId) ?? [];
          queue.push(targets[0]);
        }
      });
      tasks.set(taskId, task);
    }
  });

  // if (node.type === "triggerSchedule") {
  //   const taskId = `flow-${node._id}`;
  //   if (tasks.has(taskId)) {
  //     tasks.get(taskId)?.stop();
  //     tasks.delete(taskId);
  //   }
  //   const task = cron.schedule(
  //     "* * * * *",
  //     async () => {
  //       console.log(
  //         `[CRON] Workflow ${node._id} tick à ${new Date().toISOString()}`
  //       );
  //       while (allTargets.size > 0) {
  //         const firstElement = Array.from(allTargets)[0];
  //         const firstSet = flow.nodes.find(
  //           (node) => String(node._id) === firstElement
  //         );
  //         if (firstSet?.type === "sendEmail") {
  //           console.log("sendEmail");
  //         }
  //         console.log("first: ", firstSet);
  //         allTargets.delete(firstElement);
  //       }
  //       console.log("allTargets: ", allTargets);
  //     },
  //     {
  //       timezone: "Europe/Paris",
  //     }
  //   );
  //   tasks.set(taskId, task);
  // }
  // console.log("node: ", node);

  //   tasks.set(taskId, task);
  // }
  // firstFlow?.edges.map(async (edge) => {
  //   const flow = await srvc.findFlowsById(edge.target);
  //   console.log("second flow: ", flow);
  // });
  // res.status(201).send(flows);
}

export async function updateFlowEdgeUpsert(req: Request, res: Response) {
  const user = (req as any).user;
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));
  const body = req.body as { edge: IEdge; node: INodes };
  if (!body) return res.status(400).json(errorF("Edge id mismatch"));
  const updated = await srvc.upsertFlowEdge(id, user.email, body.edge);
  if (!updated)
    return res.status(409).json(errorF("Conflict or flow not found"));
  res.json(updated);
}

export async function updateFlowPosition(req: Request, res: Response) {
  const user = (req as any).user;
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));
  const body: { position: INodePosition; nodeId: string } = req.body;
  if (!body) return res.status(400).json(errorF("Body mismatch"));
  const updated = await srvc.updateFlowPosition(id, user.email, body);
  if (!updated)
    return res.status(409).json(errorF("Conflict or flow not found"));
  res.json(updated);
}

export async function deleteFlowEdge(req: Request, res: Response) {
  const user = (req as any).user;
  const id = req.params.id;
  const edgeId = req.params.edgeId;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));
  const updated = await srvc.removeFlowEdge(id, user.email, edgeId);
  if (!updated)
    return res.status(409).json(errorF("Conflict or flow not found"));
  res.json(updated);
}

export async function deleteFlow(req: Request, res: Response) {
  const id = req.params.id;
  await srvc.deleteFlow(id);
  res.status(204).send({ status: "ok", message: "flow deleted" });
}

export async function deleteNode(req: Request, res: Response) {
  const user = (req as any).user;

  const flowId = req.params.id;
  const nodeId = req.params.nodeId;
  await srvc.deleteNode(flowId, user.email, nodeId);
  res.status(200).send({ status: "ok", message: "flow deleted" });
}
