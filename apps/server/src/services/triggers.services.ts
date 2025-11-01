import {
  ICronConfig,
  INodeCron,
  INodeGoogle,
  INodeDiscord,
  INodeNewGithubPush,
  INodeGithubFork,
  INodeGithubCreateIssue,
  INodeGithubRunWorkflow,
  INodeGitlab,
  INodeSlack,
  INodeSpotify,
} from "@repo/types";
import {
  Cron,
  Google,
  Discord,
  GithubPush,
  GithubFork,
  GithubCreateIssue,
  GithubRunWorkflow,
  Gitlab,
  Slack,
  Spotify,
} from "../schemas/triggers.schema";
import { reloadCronNode } from "./cron.services";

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
  const updated = await Cron.findOneAndUpdate(
    { _id, email },
    { cronConfig: body }
  );
  // Tenter de recharger la config. de ce cron uniquement
  try {
    console.log("Reloading cron node after update:", _id);
    await reloadCronNode(_id, true);
  } catch (error) {
    console.error(`Failed to reload cron node ${_id} after update:`, error);
  }
  return updated;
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

export async function createNodeGithubPush(
  body: Omit<INodeNewGithubPush, "_id">
): Promise<INodeNewGithubPush | null> {
  try {
    const result = await GithubPush.create(body);
    return result.toObject();
  } catch (error) {
    console.error("Error creating Github node:", error);
    return null;
  }
}

export async function createNodeGithubFork(
  body: Omit<INodeGithubFork, "_id">
): Promise<INodeGithubFork | null> {
  try {
    const result = await GithubFork.create(body);
    return result.toObject();
  } catch (error) {
    console.error("Error creating GithubFork node:", error);
    return null;
  }
}

export async function createNodeGithubCreateIssue(
  body: Omit<INodeGithubCreateIssue, "_id">
): Promise<INodeGithubCreateIssue | null> {
  try {
    const result = await GithubCreateIssue.create(body);
    return result.toObject();
  } catch (error) {
    console.error("Error creating GithubCreateIssue node:", error);
    return null;
  }
}

export async function createNodeGithubRunWorkflow(
  body: Omit<INodeGithubRunWorkflow, "_id">
): Promise<INodeGithubRunWorkflow | null> {
  try {
    const result = await GithubRunWorkflow.create(body);
    return result.toObject();
  } catch (error) {
    console.error("Error creating GithubRunWorkflow node:", error);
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

export async function createNodeSlack(
  body: Omit<INodeSlack, "_id">
): Promise<INodeSlack | null> {
  try {
    const result = await Slack.create(body);
    return result.toObject();
  } catch (error) {
    console.error("Error creating Slack node:", error);
    return null;
  }
}

export async function createNodeSpotify(
  body: Omit<INodeSpotify, "_id">
): Promise<INodeSpotify | null> {
  try {
    const result = await Spotify.create(body);
    return result.toObject();
  } catch (error) {
    console.error("Error creating Spotify node:", error);
    return null;
  }
}
