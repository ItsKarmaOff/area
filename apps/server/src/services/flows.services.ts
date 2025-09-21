import mongoose from "mongoose";
import { IFlow } from "@repo/types";
import { Flow, IFlowSchema } from "../schemas/flows.schema";

export async function findAllFlows(): Promise<IFlow[] | null> {
  return Flow.find();
}

export async function findFlowsById(id: string): Promise<IFlow | null> {
  return Flow.findById(id);
}

export async function findFlowsByUserEmail(
  email: string
): Promise<IFlow[] | null> {
  return Flow.find({ email });
}

export async function createFlow(body: IFlow): Promise<IFlowSchema | null> {
  return Flow.create(body);
}

export async function deleteFlow(id: string): Promise<IFlowSchema | null> {
  return Flow.findOneAndDelete({ _id: id });
}
