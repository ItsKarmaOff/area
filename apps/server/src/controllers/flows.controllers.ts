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
  INodeNewGithubPush,
  INodeGithubFork,
  INodeGithubCreateIssue,
  INodeGithubRunWorkflow,
  INodeGitlab,
  INodeSpotify,
} from "@repo/types";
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
  let node:
    | INodeCron
    | INodeGoogle
    | INodeDiscord
    | INodeNewGithubPush
    | INodeGithubFork
    | INodeGithubCreateIssue
    | INodeGithubRunWorkflow
    | INodeGitlab
    | INodeSpotify
    | null = null;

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
  if (
    body.type === FlowType.sendGoogleEmail ||
    body.type === FlowType.receiveGoogleEmail
  )
    node = await t_srvc.createNodeGoogle({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (
    body.type === FlowType.newDiscordMessage ||
    body.type === FlowType.sendDiscordMessage
  )
    node = await t_srvc.createNodeDiscord({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.newGithubPush)
    node = await t_srvc.createNodeGithubPush({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.createGithubFork)
    node = await t_srvc.createNodeGithubFork({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.createGithubIssue)
    node = await t_srvc.createNodeGithubCreateIssue({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (body.type === FlowType.runGithubWorkflow)
    node = await t_srvc.createNodeGithubRunWorkflow({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (
    body.type === FlowType.eventGitlabDeployment ||
    body.type === FlowType.eventGitlabIssue ||
    body.type === FlowType.eventGitlabJob ||
    body.type === FlowType.eventGitlabMergeRequest ||
    body.type === FlowType.eventGitlabMilestone ||
    body.type === FlowType.eventGitlabNote ||
    body.type === FlowType.eventGitlabPipeline ||
    body.type === FlowType.newGitlabPush ||
    body.type === FlowType.eventGitlabRelease ||
    body.type === FlowType.eventGitlabTag ||
    body.type === FlowType.eventGitlabWikiPage ||
    body.type === FlowType.createGitlabIssue
  )
    node = await t_srvc.createNodeGitlab({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });
  if (
    body.type === FlowType.newSpotifySavedTrack ||
    body.type === FlowType.addSpotifyTrackToPlaylist
  )
    node = await t_srvc.createNodeSpotify({
      email: user.email,
      flowId: new mongoose.Types.ObjectId(id),
    });

  if (node) body.nodeId = node._id;

  const newFlow = await srvc.createNewNode(id, user.email, body);
  res.status(201).send(newFlow);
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

export async function toggleFlowActive(
  req: AuthenticatedRequest,
  res: Response
) {
  const user = req.user;
  const id = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json(errorF("Format ID error"));
  }

  const flow = await srvc.findFlowsById(id, user.email);
  if (!flow) {
    return res.status(404).json(errorF("Flow not found"));
  }

  const newIsActive = !flow.isActive;
  const updated = await srvc.toggleFlowActive(id, user.email, newIsActive);

  if (!updated) {
    return res.status(409).json(errorF("Failed to update flow"));
  }

  res.json({
    success: true,
    isActive: newIsActive,
    message: `Flow ${newIsActive ? "activated" : "deactivated"}`,
  });
}
