import { ICronConfig, INodeCron, INodeGoogle } from "@repo/types";
import { Cron, Google } from "../schemas/triggers.schema";

export async function findNodeCronById(
  id: string,
  email: string
): Promise<INodeCron | null> {
  return Cron.findOne({ _id: id, email });
}

export async function createNodeCron(body: {
  cronConfig: ICronConfig;
  email: string;
}): Promise<INodeCron | null> {
  const result = await Cron.create(body);
  return result.toObject() as any;
}

export async function createNodeGoogle(
  body: Omit<INodeGoogle, "_id">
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
  body: ICronConfig
): Promise<INodeCron | null> {
  return Cron.findOneAndUpdate({ _id, email }, { cronConfig: body });
}
