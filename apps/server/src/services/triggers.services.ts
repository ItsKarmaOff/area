import { INodeCron, INodeGoogle } from "@repo/types";
import {
  Cron,
  ICronSchema,
  Google,
  IGoogleSchema,
} from "../schemas/triggers.schema";

export async function createNodeCron(
  body: Omit<INodeCron, "_id">
): Promise<INodeCron | null> {
  return Cron.create(body);
}

export async function createNodeGoogle(
  body: Omit<INodeGoogle, "_id">
): Promise<INodeGoogle | null> {
  return Google.create(body);
}
