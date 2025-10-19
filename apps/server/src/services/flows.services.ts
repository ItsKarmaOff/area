import {
  FlowType,
  IEdge,
  IFlow,
  INodeGithubCreateIssue,
  INodeGithubFork,
  INodeGithubRunWorkflow,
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
  GithubCreateIssue,
  GithubRunWorkflow,
} from "../schemas/triggers.schema";
import { User } from "../schemas/users.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { ServiceType } from "@repo/types";

import { sendDiscordMessage } from "./discord.services";
import {
  executeForkCreation,
  executeGithubIssueCreation,
  executeWorkflowDispatch,
} from "../controllers/github.controllers";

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
    sendGoogle: async () => await Google.findOneAndDelete({ _id: nodeId }),
    sendDiscordMessage: async () =>
      await Discord.findOneAndDelete({ _id: nodeId }),
    newGithubPush: async () =>
      await GithubPush.findOneAndDelete({ _id: nodeId }),
    createGithubFork: async () =>
      await GithubFork.findOneAndDelete({ _id: nodeId }),
    createGithubIssue: async () =>
      await GithubCreateIssue.findOneAndDelete({ _id: nodeId }),
    runGithubWorkflow: async () =>
      await GithubRunWorkflow.findOneAndDelete({ _id: nodeId }),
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
  await GithubFork.deleteMany({ flowId: id });
  await GithubCreateIssue.deleteMany({ flowId: id });
  await GithubRunWorkflow.deleteMany({ flowId: id });

  return Flow.findOneAndDelete({ _id: id, email });
}

export async function executeFlowFromTrigger(
  triggerType: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  triggerData?: any // @TEMP -> Type IMicrosoftInfo | IDiscordInfo |
): Promise<void> {
  try {
    const flows = await Flow.find({
      "nodes.type": triggerType,
      isActive: true,
    });

    console.log(`Found ${flows.length} flows with trigger ${triggerType}`);

    for (const flow of flows) {
      const triggerNodes = flow.nodes.filter(
        (node) => node.type === triggerType
      );
      if (triggerNodes.length === 0) continue;

      console.log(triggerNodes);
      for (const triggerNode of triggerNodes) {
        console.log(
          `Executing flow: ${flow.name} (${flow._id}) with trigger ${triggerNode._id}`
        );

        // TODO: les gars y'a un problème, on check pas la data, genre si j'ai un commit sur un repo
        // et bien ça va quand même activer les flows qui attendent un commit sur un autre repo
        // Je vais essayer de m'occuper de ça en rajoutant un check qui compare la data du trigger et la data du node
        // (celle qu'il y en plus genre le repository par exemple) - Nico

        const nextBySource = new Map<string, string[]>();
        for (const edge of flow.edges) {
          if (!nextBySource.has(edge.source)) {
            nextBySource.set(edge.source, []);
          }
          nextBySource.get(edge.source)!.push(edge.target);
        }

        const queue: string[] = [String(triggerNode._id)];
        const visited = new Set<string>();

        while (queue.length > 0) {
          const currentId = queue.shift()!;
          if (visited.has(currentId)) continue;
          visited.add(currentId);

          const node = flow.nodes.find((n) => String(n._id) === currentId);
          if (!node) continue;

          console.log(`Executing node: ${node.type} (${node._id})`);

          await executeNodeAction(node, triggerData);

          const targets = nextBySource.get(currentId) ?? [];
          queue.push(...targets);
        }

        console.log(
          `Flow ${flow.name} executed successfully for trigger ${triggerNode._id}`
        );
      }
    }
  } catch (error) {
    console.error("Error executing flow from trigger:", error);
  }
}

async function executeNodeAction(
  node: INodes,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
  triggerData?: any // @TEMP -> Type IMicrosoftInfo | IDiscordInfo |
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

        await sendDiscordMessage(discordNode.channelId, discordNode.message);
        console.log(`Discord message sent to channel ${discordNode.channelId}`);
        break;
      }

      case FlowType.sendGoogle: {
        // TODO: Implémenter l'envoi d'email
        console.log("Send Google email - not implemented yet");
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
          // @TEMP -> Essayer de dégrossir la fonction en déplaçant certaines vérifications dans la fct.
          owner,
          repo,
          accessToken: githubService.accessToken,
          organization: forkNode.organization,
          name: forkNode.name,
          default_branch_only: forkNode.default_branch_only,
        });

        if (result.success) {
          console.log(`GitHub fork created successfully`);
        } else {
          console.error(`GitHub fork creation failed: ${result.error}`);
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
          console.error(`GitHub issue creation failed: ${result.error}`);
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
          console.error(`GitHub workflow dispatch failed: ${result.error}`);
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
          gitlabNode.issueTitle,
          gitlabNode.issueDescription
        );
        console.log(`New issue for ${gitlabNode.repository}`);
        break;
      }

      /* Actions */
      case FlowType.triggerSchedule:
      case FlowType.newDiscordMessage:
      case FlowType.newOutlookMail:
      case FlowType.newGithubPush:
      case FlowType.newGitlabPush:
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
