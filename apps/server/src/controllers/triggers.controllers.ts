import { Response } from "express";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import * as srvc from "../services/triggers.services";
import { ICronConfig } from "@repo/types";
import { AuthenticatedRequest } from "../types/express";

export async function getNodeCron(req: AuthenticatedRequest, res: Response) {
  const user = req.user;
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));
  const cron = await srvc.findNodeCronById(id, user.email);
  if (!cron) return res.status(404).json(errorF("Node cron not found."));
  res.json(cron);
}

export async function updateNodeCronValue(
  req: AuthenticatedRequest,
  res: Response
) {
  const user = req.user;
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));
  const body: ICronConfig = req.body;
  const updated = await srvc.updateNodeCronValue(id, user.email, body);
  res.json(updated);
}
