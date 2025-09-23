import { Request, Response } from "express";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import * as srvc from "../services/triggers.services";
import { INodeCron } from "@repo/types";

export async function updateNodeCronValue(req: Request, res: Response) {
  const user = (req as any).user;
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));
  const body: Pick<INodeCron, "cronValue"> = req.body;
  const updated = await srvc.updateNodeCronValue(id, user.email, body);
  res.json(updated);
}
