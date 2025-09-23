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
  body: INodeGoogle | null
): Promise<INodeGoogle | null> {
  try {
    const result = await Google.create(body);
    return result.toObject() as INodeGoogle;
  } catch (error) {
    console.error("Error creating Google node:", error);
    return null;
  }
}

export async function updateNodeCronValue(
  _id: string,
  email: string,
  body: Pick<INodeCron, "cronValue">
) {
  return Cron.findOneAndUpdate({ _id, email }, body);
}
