import { Request, Response } from "express";
import * as srvc from "../services/flows.services";
import * as u_srvc from "../services/users.services";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import { IFlow } from "@repo/types";
import { verifyEmail } from "../utils/isEmailValid";

export async function listFlows(req: Request, res: Response) {
  const users = await srvc.findAllFlows();
  res.send(users);
}

export async function flowsById(req: Request, res: Response) {
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));

  const flow = await srvc.findFlowsById(id);
  if (flow == null) return res.status(404).json(errorF("Flow not found"));
  res.send(flow);
}

export async function flowsByUserId(req: Request, res: Response) {
  const userId = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(userId))
    return res.status(400).json(errorF("Format ID error"));

  const user = await u_srvc.findUsersById(userId);
  if (user == null) return res.status(404).json({ error: "User not found" });
  const flows = await srvc.findFlowsByUserId(userId);
  res.send(flows);
}

export async function createFlow(req: Request, res: Response) {
  const body: IFlow = req.body;

  const newFlow = await srvc.createFlow(body);
  res.status(201).send(newFlow);
}
