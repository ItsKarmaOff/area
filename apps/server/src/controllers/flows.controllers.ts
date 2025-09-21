import { Request, Response } from "express";
import * as srvc from "../services/flows.services";
import * as u_srvc from "../services/users.services";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import { IFlow } from "@repo/types";
import { verifyEmail } from "../utils/isEmailValid";
import { JwtPayload } from "jsonwebtoken";
import { decodeToken, verifyToken } from "../utils/token";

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

export async function flowsByUserToken(req: Request, res: Response) {
  console.log("req.header: ", req.headers.authorization?.split(" ")[1]);
  const userToken = req.headers.authorization?.split(" ")[1];
  if (!userToken) return res.status(401).json(errorF("User token not found"));

  const tokenDecoded = verifyToken(userToken);
  if (!tokenDecoded)
    return res.status(401).json(errorF("Invalid or expired token"));

  console.log("token Decoded: ", tokenDecoded);

  const flows = await srvc.findFlowsByUserEmail(tokenDecoded.email);
  res.json(flows);
}

export async function createFlow(req: Request, res: Response) {
  const body: IFlow = req.body;

  const newFlow = await srvc.createFlow(body);
  res.status(201).send(newFlow);
}
