import { Request, Response } from "express";
import * as srvc from "../services/flows.services";
import * as t_srvc from "../services/triggers.services";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import {
  FlowType,
  IEdge,
  IFlow,
  INodeCron,
  INodeGoogle,
  INodeDiscord,
  INodePosition,
  INodes,
  IntervalType,
  IUser,
  INodeGitlab,
} from "@repo/types";
import cron, { ScheduledTask } from "node-cron";
import { Cron } from "../schemas/triggers.schema";
import { AuthenticatedRequest } from "../types/express";

export async function listFlows(_req: Request, res: Response) {
  const flows = await srvc.findAllFlows();
  res.send(flows);
}

export async function flowsById(req: AuthenticatedRequest, res: Response) {
  const id = req.params.id;
  const user = req.user;

  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));

  const flow = await srvc.findFlowsById(id, user.email);
  if (flow == null) return res.status(404).json(errorF("Flow not found"));
  res.send(flow);
}

export async function flowsByUser(req: AuthenticatedRequest, res: Response) {
  const user = req.user;
  const flows = await srvc.findFlowsByUserEmail(user.email);
  res.json(flows);
}

export async function createFlow(req: AuthenticatedRequest, res: Response) {
  const user = req.user;
  const body: IFlow = req.body;
  body.email = user.email;

  const newFlow = await srvc.createFlow(body);
  res.status(201).send(newFlow);
}

export async function createNewNode(req: AuthenticatedRequest, res: Response) {
  const id = req.params.id;
  const user = req.user;
  const body: INodes = req.body;
  let node: INodeCron | INodeGoogle | INodeDiscord | INodeGitlab | null = null;

  if (body.type === FlowType.triggerSchedule)
    node = await t_srvc.createNodeCron({
      cronConfig: {
        cronExpression: "* * * * *",
        interval: IntervalType.minutes,
        value: 1,
      },
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.sendGoogle)
    node = await t_srvc.createNodeGoogle({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.newDiscordMessage)
    node = await t_srvc.createNodeDiscord({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.sendDiscordMessage)
    node = await t_srvc.createNodeDiscord({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.newGithubPush)
    node = await t_srvc.createNodeGithub({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.newGitlabPush)
    node = await t_srvc.createNodeGitlab({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.newGitlabIssue)
    node = await t_srvc.createNodeGitlab({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.createGitlabIssue)
    node = await t_srvc.createNodeGitlab({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });

  if (node) body.nodeId = node._id;

  const newFlow = await srvc.createNewNode(id, user.email, body);
  res.status(201).send(newFlow);
}

const tasks = new Map<string, ScheduledTask>();

async function execTrigglerSchedule(
  user: IUser,
  flow: IFlow,
  firstEntry: INodes,
  nextBySource: Map<string, string[]>
) {
  const taskId = `flow-${firstEntry._id}`;
  if (tasks.has(taskId)) {
    tasks.get(taskId)?.stop();
    tasks.delete(taskId);
  }
  const cronDoc = await Cron.findOne({ _id: firstEntry.nodeId });
  const cronValue =
    cronDoc && cronDoc.cronConfig?.cronExpression
      ? cronDoc.cronConfig?.cronExpression
      : "* * * * *";
  const task = cron.schedule(cronValue, async () => {
    const queue: string[] = [String(firstEntry?._id)];
    const visited = new Set<string>();

    while (queue.length) {
      const curId = queue.shift()!;
      if (visited.has(curId)) continue;
      if (!curId) break;

      visited.add(curId);

      const node = flow.nodes.find((node) => String(node._id) === curId);
      if (node?.type === FlowType.sendGoogle) {
        //Send google mail here
      }
      const targets = nextBySource.get(curId) ?? [];
      queue.push(targets[0]);
    }
  });
  tasks.set(taskId, task);
}

export async function activateWorkflow(
  req: AuthenticatedRequest,
  res: Response
) {
  const id = req.params.id;
  const user = req.user;

  const flow = await srvc.findFlowsById(id, user.email);
  if (!flow) return res.status(404).json(errorF("Flow not found"));

  const allTargets = new Set(flow.edges.map((e) => e.target));
  const n_sources = flow.nodes
    .map((n) => n._id.toString())
    .filter((id) => !allTargets.has(id));
  const nextBySource = new Map<string, string[]>();
  for (const e of flow.edges) {
    if (!nextBySource.has(e.source)) nextBySource.set(e.source, []);
    nextBySource.get(e.source)!.push(e.target);
  }
  await Promise.all(
    n_sources.map(async (source) => {
      const firstEntry = flow.nodes.find((node) => String(node._id) === source);
      if (!firstEntry) return;
      if (firstEntry.type === FlowType.triggerSchedule) {
        await execTrigglerSchedule(user, flow, firstEntry, nextBySource);
      }
    })
  );
  return res.status(200).json({ message: "Workflow activated" });
}

export async function updateFlowEdgeUpsert(
  req: AuthenticatedRequest,
  res: Response
) {
  const user = req.user;
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));
  const body = req.body as { edge: IEdge };
  if (!body) return res.status(400).json(errorF("Edge id mismatch"));
  const updated = await srvc.upsertFlowEdge(id, user.email, body.edge);
  if (!updated)
    return res.status(409).json(errorF("Conflict or flow not found"));
  res.json(updated);
}

export async function updateFlowPosition(
  req: AuthenticatedRequest,
  res: Response
) {
  const user = req.user;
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

export async function deleteFlowEdge(req: AuthenticatedRequest, res: Response) {
  const user = req.user;
  const flowId = req.params.id;
  const edgeId = req.params.edgeId;
  if (!mongoose.Types.ObjectId.isValid(flowId))
    return res.status(400).json(errorF("Format ID error"));
  if (!mongoose.Types.ObjectId.isValid(edgeId))
    return res.status(400).json(errorF("Format ID error"));
  const updated = await srvc.removeFlowEdge(flowId, user.email, edgeId);
  if (!updated)
    return res.status(409).json(errorF("Conflict or flow not found"));
  res.json(updated);
}

export async function deleteFlow(req: AuthenticatedRequest, res: Response) {
  const user = req.user;

  const id = req.params.id;
  await srvc.deleteFlow(id, user.email);
  //Supprimer avec les parties associés en ajoutant flowId aux triggers
  res.status(200).send({ status: "ok", message: "flow deleted" });
}

export async function deleteNode(req: AuthenticatedRequest, res: Response) {
  const user = req.user;

  const flowId = req.params.id;
  const nodeId = req.params.nodeId;
  await srvc.deleteNode(flowId, user.email, nodeId);
  res.status(200).send({ status: "ok", message: "flow deleted" });
}
