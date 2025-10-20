import {
  FlowType,
  IEdge,
  IFlow,
  IFlowVariables,
  INodePosition,
  INodes,
} from "@repo/types";
import { Flow, IFlowSchema } from "../schemas/flows.schema";
import {
  Cron,
  Google,
  Discord,
  GithubPush,
  GithubFork,
  Gitlab,
  nodeModelMap,
  AnyNodeDocument,
} from "../schemas/triggers.schema";
import { User } from "../schemas/users.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { ServiceType } from "@repo/types";

import { sendDiscordMessage } from "./discord.services";
import { executeForkCreation } from "../controllers/github.controllers";
import { sendGoogleEmail } from "./google.services";
import { replaceVariable } from "../utils/replaceVariable";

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
  const cleanupMap = {
    triggerSchedule: async () => await Cron.findOneAndDelete({ _id: nodeId }),
    sendGoogleEmail: async () => await Google.findOneAndDelete({ _id: nodeId }),
    receiveGoogleEmail: async () =>
      await Google.findOneAndDelete({ _id: nodeId }),
    sendDiscordMessage: async () =>
      await Discord.findOneAndDelete({ _id: nodeId }),
    newGithubPush: async () =>
      await GithubPush.findOneAndDelete({ _id: nodeId }),
    createGithubFork: async () =>
      await GithubFork.findOneAndDelete({ _id: nodeId }),
  };
  const cleanupFn = cleanupMap[nodeType as keyof typeof cleanupMap];
  if (cleanupFn) {
    await cleanupFn();
  }
}

export async function deleteNode(
  flowId: string,
  email: string,
  nodeId: string
): Promise<IFlowSchema | null> {
  try {
    const flow = await Flow.findOne({ _id: flowId, email });
    if (!flow) return null;

    const nodeToDelete = flow.nodes.find(
      (node) => node._id?.toString() === nodeId
    );
    if (!nodeToDelete) return null;
    await cleanupSpecializedData(
      nodeToDelete.type,
      String(nodeToDelete.nodeId)
    );

    return Flow.findOneAndUpdate(
      { _id: flowId, email },
      {
        $pull: {
          nodes: { _id: nodeId },
          edges: { $or: [{ source: nodeId }, { target: nodeId }] },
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
  const { _id, ...restEdge } = edge;
  const r1 = await Flow.updateOne(
    { _id: flowId, email, "edges.id": edge._id },
    { $set: { "edges.$": restEdge } }
  );
  if (r1.modifiedCount > 0) return Flow.findById(flowId);
  const r2 = await Flow.updateOne(
    { _id: flowId, email },
    { $push: { edges: restEdge } }
  );
  if (r2.modifiedCount > 0) return Flow.findById(flowId);
  void _id;
  return null;
}

export async function updateFlowPosition(
  flowId: string,
  email: string,
  body: { position: INodePosition; nodeId: string }
) {
  const updatedFlow = await Flow.findOneAndUpdate(
    {
      _id: flowId,
      email,
      "nodes._id": body.nodeId,
    },
    { $set: { "nodes.$.position": body.position } }
  );
  return updatedFlow;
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
  await GithubPush.deleteMany({ flowId: id });

  return Flow.findOneAndDelete({ _id: id, email });
}

const ignoredKeys = ["_id", "flowId", "email"];

function nodesMatch(
  nodeInformations: AnyNodeDocument,
  node: AnyNodeDocument
): boolean {
  const keys = Object.keys(nodeInformations).filter(
    (key) => !ignoredKeys.includes(key)
  ) as (keyof typeof nodeInformations)[];

  for (const key of keys) {
    const valueInformations = nodeInformations[key];
    const valueNode = node[key];

    if (valueInformations !== undefined && valueInformations !== valueNode) {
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

    console.log(`Found ${flows.length} flows with trigger ${triggerType}`);
    for (const flow of flows) {
      const nodes = flow.nodes.filter((node) => node.type === triggerType);
      if (nodes.length === 0) continue;

      for (const node of nodes) {
        const model = nodeModelMap[node.type as FlowType];
        if (!model) continue;
        const realNode = await model.findById(node.nodeId);
        if (!realNode || !nodesMatch(nodeInformations, realNode)) continue;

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

          await executeNodeAction(node, variables);

          const targets = nextBySource.get(currentId) ?? [];
          queue.push(...targets);
        }

        console.log(
          `Flow ${flow.name} executed successfully for trigger ${node._id}`
        );
      }
    }
  } catch (error) {
    console.error("Error executing flow from trigger:", error);
  }
}

async function executeNodeAction(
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

        await sendDiscordMessage(
          discordNode.channelId,
          replaceVariable(discordNode.message, variables)
        );
        console.log(`Discord message sent to channel ${discordNode.channelId}`);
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

      case FlowType.receiveGoogleEmail: {
        console.log("RECEIVE GOOGLE EMAIL");
        break;
      }

      case FlowType.createGithubFork: {
        const forkNode = await GithubFork.findById(node.nodeId);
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
          console.error(`GitHub fork creation failed: ${result.error}`);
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

      /* Actions */
      case FlowType.triggerSchedule:
        break;
      case FlowType.newDiscordMessage:
        break;
      case FlowType.newOutlookMail:
        break;
      case FlowType.newGithubPush:
        break;
      case FlowType.newGitlabPush:
        break;
      case FlowType.newGitlabIssue: {
        console.log(`Trigger node ${node.type}, skipping`);
        break;
      }

      default:
        console.log(`Unknown node type: ${node.type}`);
    }
  } catch (error) {
    console.error(`Error executing node ${node.type}:`, error);
  }
}

// export async function findFlowsByEdgeSourceAndTargetId(id: string): Promise<IFlow | null> {
//   return Flow.find({edges: [{}]});
// }
