import mongoose from "mongoose";
import { IFlow } from "@repo/types";
import { Flow, IFlowSchema } from "../schemas/flows.schema";

export async function findAllFlows(): Promise<IFlow[] | null> {
  return Flow.find();
}

export async function findFlowsById(id: string): Promise<IFlow | null> {
  return Flow.findById(id);
}

export async function findFlowsByUserId(
  userId: string
): Promise<IFlow[] | null> {
  return Flow.find({ userId });
}

export async function createFlow(body: IFlow): Promise<IFlowSchema | null> {
  return Flow.create(body);
}
