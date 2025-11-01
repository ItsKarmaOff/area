import {
  FlowType,
  IEdge,
  IFlow,
  IFlowVariables,
  INodeGithubCreateIssue,
  INodeGithubFork,
  INodeGithubRunWorkflow,
  INodePosition,
  INodes,
  ServiceType,
} from "@repo/types";
import { Flow, IFlowSchema } from "../schemas/flows.schema";
import {
  AnyNodeDocument,
  Cron,
  Discord,
  GithubCreateIssue,
  GithubFork,
  GithubPush,
  GithubRunWorkflow,
  Gitlab,
  Google,
  Slack,
  Spotify,
  nodeModelMap,
} from "../schemas/triggers.schema";
import { User } from "../schemas/users.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { Types } from "mongoose";

import { sendDiscordMessage } from "./discord.services";
import { sendSlackMessage } from "./slack.services";
import {
  executeForkCreation,
  executeGithubIssueCreation,
  executeWorkflowDispatch,
} from "../controllers/github.controllers";
import { sendGoogleEmail } from "./google.services";
import { addTrackToPlaylist } from "./spotify.services";
import { replaceVariable } from "../utils/replaceVariable";
import { findAllDescendants } from "../utils/graphUtils";

export async function findAllFlows(): Promise<IFlow[] | null> {
  return Flow.find();
}

export async function findFlowsByEmail(email: string): Promise<IFlow[] | null> {
  return Flow.find({ email });
}

export async function findFlowsById(
  id: string,
  email: string
): Promise<IFlow | null> {
  // faudra rename par findFlow pas findFlows
  return Flow.findOne({ _id: id, email });
}

export async function findFlowNodeById(
  id: string,
  email: string,
  nodeId: string
): Promise<IFlow | null> {
  // faudra rename par findFlow pas findFlows
  return Flow.findOne({ _id: id, email, "node.id": nodeId });
}

export async function findFlowsByUserEmail(
  email: string
): Promise<IFlow[] | null> {
  return Flow.find({ email });
}

export async function createFlow(body: IFlow): Promise<IFlow> {
  const result = await Flow.create(body);
  return result.toObject();
}

export async function createNewNode(id: string, email: string, body: INodes) {
  return Flow.findOneAndUpdate(
    { _id: id, email },
    { $push: { nodes: body } },
    { new: true }
  );
}

export async function toggleFlowActive(
  id: string,
  email: string,
  isActive: boolean
): Promise<IFlow | null> {
  return Flow.findOneAndUpdate(
    { _id: id, email },
    { $set: { isActive } },
    { new: true }
  );
}

async function cleanupSpecializedData(
  nodeType: string,
  nodeId: string
): Promise<void> {
  const model = nodeModelMap[nodeType as FlowType];
  if (!model) return;
  await model.findOneAndDelete({ _id: nodeId });
}

export async function deleteNode(
  flowId: string,
  email: string,
  nodeId: string
): Promise<IFlowSchema | null> {
  try {
    const flow = await Flow.findOne({ _id: flowId, email });
    if (!flow) {
      console.error("Flow not found", flowId);
      return null;
    }

    const nodeToDelete = flow.nodes.find(
      (node) => node.nodeId?.toString() === nodeId
    );
    if (!nodeToDelete) {
      console.error("Node not found", nodeId);
      return null;
    }
    await cleanupSpecializedData(
      nodeToDelete.type,
      String(nodeToDelete.nodeId)
    );

    return Flow.findOneAndUpdate(
      { _id: flowId, email },
      {
        $pull: {
          nodes: { nodeId: nodeId },
          edges: {
            $or: [{ source: nodeToDelete._id }, { target: nodeToDelete._id }],
          },
        },
      },
      { new: true }
    );
  } catch (error) {
    console.error("Error deleting node:", error);
    return null;
  }
}

export async function updateFlowsEdges(
  flowId: string,
  email: string,
  edges: IEdge[]
): Promise<IFlow | null> {
  return Flow.findOneAndUpdate(
    { _id: flowId, email },
    { $set: { edges } },
    { new: true }
  );
}

export async function upsertFlowEdge(
  flowId: string,
  email: string,
  edge: IEdge
) {
  // Validation: Check if target node already has an incoming connection
  // (Only applies to new edges, not updates)
  const existingFlow = await Flow.findOne({ _id: flowId, email });
  if (!existingFlow) return null;

  // Check if this is an update by trying to find the edge by _id
  let isUpdate = false;
  let validObjectId: Types.ObjectId | null = null;

  // Try to convert the _id to a valid ObjectId (only if provided)
  if (edge._id) {
    try {
      if (Types.ObjectId.isValid(edge._id)) {
        validObjectId = new Types.ObjectId(edge._id);
        isUpdate = existingFlow.edges.some(
          (e) => String(e._id) === String(validObjectId)
        );
      }
    } catch (error) {
      // Invalid ObjectId, treat as new edge
      isUpdate = false;
    }
  }

  if (!isUpdate) {
    // This is a new edge, validate max 1 incoming connection
    const targetHasIncomingConnection = existingFlow.edges.some(
      (e) => e.target === edge.target
    );
    if (targetHasIncomingConnection) {
      // Target already has an incoming connection, reject
      console.log(
        `Validation failed: Target node ${edge.target} already has an incoming connection`
      );
      return null;
    }
  }

  // If it's an update and we have a valid ObjectId, try to update
  if (isUpdate && validObjectId) {
    const edgeToUpdate = {
      _id: validObjectId,
      source: edge.source,
      target: edge.target,
    };
    const r1 = await Flow.updateOne(
      { _id: flowId, email, "edges._id": validObjectId },
      { $set: { "edges.$": edgeToUpdate } }
    );
    if (r1.modifiedCount > 0) return Flow.findById(flowId);
  }

  // If no update, push new edge (let MongoDB generate the _id)
  const newEdge = {
    source: edge.source,
    target: edge.target,
  };
  const r2 = await Flow.updateOne(
    { _id: flowId, email },
    { $push: { edges: newEdge } }
  );
  if (r2.modifiedCount > 0) return Flow.findById(flowId);

  return null;
}

export async function updateFlowPosition(
  flowId: string,
  email: string,
  body: { position: INodePosition; nodeId: string }
) {
  return Flow.findOneAndUpdate(
    {
      _id: flowId,
      email,
      "nodes._id": body.nodeId,
    },
    { $set: { "nodes.$.position": body.position } }
  );
}

export async function removeFlowEdge(
  flowId: string,
  email: string,
  edgeId: string
) {
  return Flow.updateOne(
    { _id: flowId, email: email },
    { $pull: { edges: { _id: edgeId } } }
  );
}

export async function deleteFlow(
  id: string,
  email: string
): Promise<IFlowSchema | null> {
  await Cron.deleteMany({ flowId: id });
  await Google.deleteMany({ flowId: id });
  await Discord.deleteMany({ flowId: id });
  await Slack.deleteMany({ flowId: id });
  await GithubPush.deleteMany({ flowId: id });
  await GithubFork.deleteMany({ flowId: id });
  await GithubCreateIssue.deleteMany({ flowId: id });
  await GithubRunWorkflow.deleteMany({ flowId: id });
  await Gitlab.deleteMany({ flowId: id });

  return Flow.findOneAndDelete({ _id: id, email });
}

async function recordNodeError(
  flowId: Types.ObjectId,
  nodeId: Types.ObjectId,
  error: { message: string; type: string; status?: number }
): Promise<void> {
  const flow = await Flow.findById(flowId);
  if (!flow) return;

  const node = flow.nodes.find(
    (n) => n.nodeId && n.nodeId.toString() === nodeId.toString()
  );
  if (!node) return;

  const retryCount = (node.lastExecutionError?.retryCount ?? 0) + 1;

  node.lastExecutionError = {
    message: error.message.substring(0, 500),
    timestamp: new Date(),
    errorType: error.type as
      | "network"
      | "validation"
      | "auth"
      | "api"
      | "unknown"
      | "skipped",
    httpStatus: error.status,
    retryCount,
  };
  flow.nodes = flow.nodes.filter((n) => n.nodeId);
  await flow.save();
  console.log(
    `Recorded error for node ${nodeId} in flow ${flowId}: ${error.type} - ${error.message}`
  );
}

async function clearNodeError(
  flowId: Types.ObjectId,
  nodeId: Types.ObjectId
): Promise<void> {
  await Flow.updateOne(
    { _id: flowId, "nodes.nodeId": nodeId },
    { $set: { "nodes.$.lastExecutionError": null } }
  );
}

async function recordSkippedNode(
  flowId: Types.ObjectId,
  nodeFlowId: Types.ObjectId,
  reason: string
): Promise<void> {
  const flow = await Flow.findById(flowId);
  if (!flow) return;

  const node = flow.nodes.find(
    (n) => n._id?.toString() === nodeFlowId.toString()
  );
  if (!node) return;

  node.lastExecutionError = {
    message: reason,
    timestamp: new Date(),
    errorType: "skipped",
    retryCount: 0,
  };

  await flow.save();
  console.log(
    `Marked node ${nodeFlowId} as skipped in flow ${flowId}: ${reason}`
  );
}

function categorizeError(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  error: any
): {
  message: string;
  type: "network" | "validation" | "auth" | "api" | "unknown" | "skipped";
  status?: number;
} {
  const message = error.message || error.error || "Unknown error occurred";

  if (error.response?.status || error.status) {
    const status = error.response?.status || error.status;
    if (status === 401 || status === 403) {
      return { message, type: "auth", status };
    }
    if (status >= 400 && status < 500) {
      return { message, type: "validation", status };
    }
    if (status >= 500) {
      return { message, type: "api", status };
    }
  }

  if (
    error.code === "ENOTFOUND" ||
    error.code === "ETIMEDOUT" ||
    error.code === "ECONNREFUSED"
  ) {
    return { message, type: "network" };
  }

  return { message, type: "unknown" };
}

const ignoredKeys = ["_id", "flowId", "email", "__v", "$__", "$isNew", "_doc"];

function nodesMatch(
  nodeInformations: AnyNodeDocument,
  node: AnyNodeDocument
): boolean {
  const keys = Object.keys(node).filter(
    (key) => !ignoredKeys.includes(key)
  ) as (keyof typeof node)[];

  //console.log(Object.keys(node));
  //console.log(nodeInformations, node);

  for (const key of keys) {
    const valueInformations = nodeInformations[key];
    const valueNode = node[key];
    //console.log(
    //  `Comparing key: ${key}, Info value: ${valueInformations}, Node value: ${valueNode}`
    //);

    if (
      valueInformations === undefined ||
      (valueNode !== "*" &&
        JSON.stringify(valueInformations) !== JSON.stringify(valueNode))
    ) {
      //console.log(`Values do not match for key: ${key}`);
      return false;
    }
  }

  return true;
}

export async function executeFlowFromTrigger(
  triggerType: string,
  nodeInformations: AnyNodeDocument,
  variables: IFlowVariables
): Promise<void> {
  try {
    variables.triggered_at = new Date().toISOString();
    const flows = await Flow.find({
      "nodes.type": triggerType,
      isActive: true,
    });

    console.log(`\nFound ${flows.length} flows with trigger ${triggerType}`);
    for (const flow of flows) {
      const nodes = flow.nodes.filter((node) => node.type === triggerType);
      if (nodes.length === 0) continue;

      for (const node of nodes) {
        const model = nodeModelMap[node.type as FlowType];
        if (!model) continue;
        const realNode = await model.findById(node.nodeId).lean();
        //console.log(`Trigger node: ${nodeInformations._id} vs Real node: ${realNode?._id}`);
        if (
          !realNode ||
          (nodeInformations._id.toString() !== realNode._id.toString() &&
            !nodesMatch(nodeInformations, realNode))
        )
          continue;

        console.log(
          `Executing flow: ${flow.name} (${flow._id}) with trigger ${node._id}`
        );

        const nextBySource = new Map<string, string[]>();
        for (const edge of flow.edges) {
          if (!nextBySource.has(edge.source)) {
            nextBySource.set(edge.source, []);
          }
          nextBySource.get(edge.source)!.push(edge.target);
        }

        const queue: string[] = [String(node._id)];
        const visited = new Set<string>();

        while (queue.length > 0) {
          const currentId = queue.shift()!;
          if (visited.has(currentId)) continue;
          visited.add(currentId);

          const node = flow.nodes.find((n) => String(n._id) === currentId);
          if (!node) continue;

          console.log(`Executing node: ${node.type} (${node._id})`);

          try {
            await executeNodeAction(flow, node, variables);

            // Add next nodes to queue
            const targets = nextBySource.get(currentId) ?? [];
            queue.push(...targets);
          } catch (error) {
            // Node execution failed
            console.error(
              `Node ${node.type} (${node._id}) failed, will skip its descendants`
            );

            // Find all descendants of this failed node and mark them as skipped immediately
            const descendants = findAllDescendants(currentId, nextBySource);

            console.log(
              `Marking ${descendants.size} descendant nodes as skipped: ${Array.from(descendants).join(", ")}`
            );

            // Record each descendant as skipped in the database
            for (const descendantId of Array.from(descendants)) {
              const descendantNode = flow.nodes.find(
                (n) => String(n._id) === descendantId
              );
              if (descendantNode) {
                await recordSkippedNode(
                  flow._id,
                  descendantNode._id,
                  `Previous node ${node.type} failed in the execution chain`
                );
                console.log(
                  `Recorded skip for node ${descendantNode.type} (${descendantNode._id})`
                );
              }
            }

            // Continue with independent branches (don't add descendants to queue)
            const targets = nextBySource.get(currentId) ?? [];
            queue.push(...targets);
          }
        }

        console.log(
          `Flow ${flow.name} execution completed for trigger ${node._id}`
        );
      }
    }
  } catch (error) {
    console.error("Error executing flow from trigger:", error);
  }
}

async function executeNodeAction(
  flow: IFlow,
  node: INodes,
  variables: IFlowVariables
): Promise<void> {
  try {
    switch (node.type) {
      /* Reactions */
      case FlowType.sendDiscordMessage: {
        const discordNode = await Discord.findById(node.nodeId);
        if (!discordNode || !discordNode.channelId || !discordNode.message) {
          console.log("Discord node not configured, skipping");
          return;
        }
        const result = await sendDiscordMessage(
          discordNode.channelId,
          replaceVariable(discordNode.message, variables)
        );
        if (result.success) {
          console.log(
            `Discord message sent to channel ${discordNode.channelId}`
          );
        } else {
          const error = new Error("Discord message send failed");
          console.error(`Discord message send failed`);
          throw error;
        }
        break;
      }

      case FlowType.newSlackMessage: {
        const slackNode = await Slack.findById(node.nodeId);
        if (!slackNode || !slackNode.channel || !slackNode.message) {
          console.log("Slack node not configured, skipping");
          return;
        }
        const result = await sendSlackMessage(
          slackNode.email,
          slackNode.channel,
          replaceVariable(slackNode.message, variables)
        );
        if (result.success) {
          console.log(`Slack message sent to channel ${slackNode.channel}`);
        } else {
          const error = new Error("Slack message send failed");
          console.error(`Slack message send failed`);
          throw error;
        }
        break;
      }

      case FlowType.sendGoogleEmail: {
        const googleNode = await Google.findById(node.nodeId);
        if (!googleNode || !googleNode.email) {
          console.log("Google node not configured, skipping");
          return;
        }
        console.log("SEND GOOGLE EMAIL: ", googleNode);
        const user = await User.findOne({ email: googleNode.email });
        if (!user) {
          console.log("user not found");
          return;
        }
        const googleService = await AreaService.findOne({
          userId: user._id,
          type: ServiceType.google,
        });
        if (
          !googleService ||
          !googleService.refreshToken ||
          !googleService.accessToken
        ) {
          console.log("Google service not found");
          return;
        }
        await sendGoogleEmail({
          to: googleNode.to || "",
          subject: googleNode.subject || "",
          body: googleNode.message || "",
          accessToken: googleService.accessToken,
          refreshToken: googleService.refreshToken,
        });
        break;
      }

      case FlowType.createGithubFork: {
        const forkNode: INodeGithubFork | null = await GithubFork.findById(
          node.nodeId
        );
        if (!forkNode || !forkNode.repository) {
          console.log("GithubFork node not configured, skipping");
          return;
        }

        // Split repository into owner/repo
        const [owner, repo] = forkNode.repository.split("/");
        if (!owner || !repo) {
          console.log("Invalid repository format in GithubFork node, skipping");
          return;
        }

        // Get user and access token
        const user = await User.findOne({ email: forkNode.email });
        if (!user) {
          console.log("User not found for GithubFork action");
          return;
        }

        const githubService = await AreaService.findOne({
          userId: user._id,
          type: ServiceType.github,
        });

        if (!githubService || !githubService.accessToken) {
          console.log("GitHub account not connected for user, skipping fork");
          return;
        }

        const result = await executeForkCreation({
          owner,
          repo,
          accessToken: githubService.accessToken,
          organization: forkNode.organization,
          name: replaceVariable(forkNode.name, variables),
          default_branch_only: forkNode.default_branch_only,
        });

        if (result.success) {
          console.log(`GitHub fork created successfully`);
        } else {
          const error = new Error(result.error || "Fork creation failed");
          console.error(`GitHub fork creation failed: ${result.error}`);
          throw error;
        }
        break;
      }

      case FlowType.createGithubIssue: {
        const issueNode: INodeGithubCreateIssue | null =
          await GithubCreateIssue.findById(node.nodeId);
        if (!issueNode || !issueNode.repository || !issueNode.title) {
          console.log("GithubCreateIssue node not configured, skipping");
          return;
        }

        // Split repository into owner/repo
        const [owner, repo] = issueNode.repository.split("/");
        if (!owner || !repo) {
          console.log(
            "Invalid repository format in GithubCreateIssue node, skipping"
          );
          return;
        }

        // Get user and access token
        const user = await User.findOne({ email: issueNode.email });
        if (!user) {
          console.log("User not found for GithubCreateIssue action");
          return;
        }

        const githubService = await AreaService.findOne({
          userId: user._id,
          type: ServiceType.github,
        });

        if (!githubService || !githubService.accessToken) {
          console.log(
            "GitHub account not connected for user, skipping issue creation"
          );
          return;
        }

        const result = await executeGithubIssueCreation({
          owner,
          repo,
          accessToken: githubService.accessToken,
          title: issueNode.title,
          issueBody: issueNode.body,
        });

        if (result.success) {
          console.log(`GitHub issue created successfully`);
        } else {
          const error = new Error(result.error || "Issue creation failed");
          console.error(`GitHub issue creation failed: ${result.error}`);
          throw error;
        }
        break;
      }

      case FlowType.runGithubWorkflow: {
        const workflowNode: INodeGithubRunWorkflow | null =
          await GithubRunWorkflow.findById(node.nodeId);
        if (
          !workflowNode ||
          !workflowNode.repository ||
          !workflowNode.workflowId
        ) {
          console.log("GithubRunWorkflow node not configured, skipping");
          return;
        }

        // Split repository into owner/repo
        const [owner, repo] = workflowNode.repository.split("/");
        if (!owner || !repo) {
          console.log(
            "Invalid repository format in GithubRunWorkflow node, skipping"
          );
          return;
        }

        // Get user and access token
        const user = await User.findOne({ email: workflowNode.email });
        if (!user) {
          console.log("User not found for GithubRunWorkflow action");
          return;
        }

        const githubService = await AreaService.findOne({
          userId: user._id,
          type: ServiceType.github,
        });

        if (!githubService || !githubService.accessToken) {
          console.log(
            "GitHub account not connected for user, skipping workflow dispatch"
          );
          return;
        }

        const result = await executeWorkflowDispatch({
          owner,
          repo,
          accessToken: githubService.accessToken,
          workflowId: workflowNode.workflowId,
          ref: workflowNode.ref,
          inputs: workflowNode.inputs,
        });

        if (result.success) {
          console.log(
            `GitHub workflow ${workflowNode.workflowId} triggered successfully`
          );
        } else {
          const error = new Error(result.error || "Workflow dispatch failed");
          console.error(`GitHub workflow dispatch failed: ${result.error}`);
          throw error;
        }
        break;
      }

      case FlowType.createGitlabIssue: {
        const gitlabNode = await Gitlab.findById(node.nodeId);
        if (
          !gitlabNode ||
          !gitlabNode.email ||
          !gitlabNode.repository ||
          !gitlabNode.issueTitle
        ) {
          console.log("GitLab node not configured, skipping", gitlabNode);
          return;
        }

        const { createGitlabIssue } = await import("./gitlab.services");

        await createGitlabIssue(
          gitlabNode.email,
          gitlabNode.repository,
          replaceVariable(gitlabNode.issueTitle, variables),
          replaceVariable(gitlabNode.issueDescription, variables)
        );
        console.log(`New issue for ${gitlabNode.repository}`);
        break;
      }

      case FlowType.addSpotifyTrackToPlaylist: {
        const spotifyNode = await Spotify.findById(node.nodeId);
        if (!spotifyNode || !spotifyNode.playlistId || !spotifyNode.email) {
          console.log("Spotify node not configured, skipping");
          return;
        }

        const user = await User.findOne({ email: spotifyNode.email });
        if (!user) {
          console.log("user not found");
          return;
        }

        const spotifyService = await AreaService.findOne({
          userId: user._id,
          type: ServiceType.spotify,
        });

        if (!spotifyService || !spotifyService.accessToken) {
          console.log("Spotify service not found");
          return;
        }

        const trackUri = replaceVariable(
          spotifyNode.trackUri || variables.track_uri || "",
          variables
        );

        if (!trackUri) {
          console.log("No track URI provided");
          return;
        }

        await addTrackToPlaylist({
          playlistId: spotifyNode.playlistId,
          trackUri: trackUri,
          accessToken: spotifyService.accessToken,
        });

        console.log(`Track added to playlist ${spotifyNode.playlistId}`);
        break;
      }

      /* Actions */
      default:
        console.log(`Action node triggered of type: ${node.type}`);
    }

    // After successful execution, clear any previous error
    await clearNodeError(flow._id, node.nodeId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    // Categorize and record the error
    console.log("!!!!!!!!!!!!!!!!!!!!!!!!!");
    console.log(node);
    const errorDetails = categorizeError(error);
    console.log(errorDetails);
    await recordNodeError(flow._id, node.nodeId, errorDetails);

    console.error(
      `Node execution failed: ${node.type} (${node.nodeId})`,
      errorDetails
    );

    // Rethrow all errors to stop the flow chain
    throw error;
  }
}
