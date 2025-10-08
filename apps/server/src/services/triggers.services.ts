import {
  ICronConfig,
  INodeCron,
  INodeGoogle,
  INodeDiscord,
  INodeGitlab,
} from "@repo/types";
import {
  Cron,
  Google,
  Discord,
  Github,
  Gitlab,
} from "../schemas/triggers.schema";
import { INodeGithub } from "@repo/types";

export async function findNodeCronById(
  id: string,
  email: string
): Promise<INodeCron | null> {
  return Cron.findOne({ _id: id, email });
}

export async function createNodeCron(
  body: Omit<INodeCron, "_id">
): Promise<INodeCron> {
  const result = await Cron.create(body);
  return result.toObject();
}

export async function createNodeGoogle(
  body: Omit<INodeGoogle, "_id">
): Promise<INodeGoogle | null> {
  try {
    const result = await Google.create(body);
    return result.toObject();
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

export async function createNodeDiscord(
  body: Omit<INodeDiscord, "_id">
): Promise<INodeDiscord | null> {
  try {
    const result = await Discord.create(body);
    return result.toObject();
  } catch (error) {
    console.error("Error creating Discord node:", error);
    return null;
  }
}

export async function createNodeGithub(
  body: Omit<INodeGithub, "_id">
): Promise<INodeGithub | null> {
  try {
    const result = await Github.create(body);
    return result.toObject();
  } catch (error) {
    console.error("Error creating Github node:", error);
    return null;
  }
}

export async function createNodeGitlab(
  body: Omit<INodeGitlab, "_id">
): Promise<INodeGitlab | null> {
  try {
    const result = await Gitlab.create(body);
    return result.toObject();
  } catch (error) {
    console.error("Error creating Gitlab node:", error);
    return null;
  }
}

