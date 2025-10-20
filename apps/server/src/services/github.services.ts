import axios from "axios";
import { executeFlowFromTrigger } from "./flows.services";
import { FlowType, INodeNewGithubPush, ServiceType } from "@repo/types";
import { AreaService } from "../schemas/areaServices.schema";
import { Flow } from "../schemas/flows.schema";
import { User } from "../schemas/users.schema";
import { GithubPush } from "../schemas/triggers.schema";
import { POLL_INTERVAL } from "@repo/actions";
import { Types } from "mongoose";

interface GithubActivity {
  id: number;
  node_id: string;
  before: string;
  after: string;
  ref: string;
  timestamp: string;
  activity_type: string;
  actor: {
    login: string;
    id: number;
    avatar_url: string;
    url: string;
    html_url: string;
    [key: string]: unknown;
  };
}

const lastActivityIdByUserAndRepo = new Map<string, number>();

// Fonction helper pour générer une clé unique par utilisateur et repository
function getUserRepoKey(userId: string, repository: string): string {
  return `${userId}:${repository}`;
}

let githubPollingInterval: NodeJS.Timeout | undefined;

export function startGithubPolling() {
  console.log("Starting GitHub polling service...");

  // Première exécution immédiate
  pollGithubEvents();

  // Puis tous les polls intervals
  githubPollingInterval = setInterval(pollGithubEvents, POLL_INTERVAL);
}

export function stopGithubPolling() {
  if (githubPollingInterval) {
    clearInterval(githubPollingInterval);
    githubPollingInterval = undefined;
    console.log("GitHub polling service stopped");
  }
}

async function pollGithubEvents() {
  try {
    // Récupérer tous les flows qui utilisent l'action newGithubPush ET qui sont actifs
    const flowsWithGithubPush = await Flow.find({
      "nodes.type": FlowType.newGithubPush,
      isActive: true,
    });

    if (flowsWithGithubPush.length === 0) {
      return; // Pas de flows actifs avec GitHub, pas besoin de poller
    }

    //console.log(
    //  `Found ${flowsWithGithubPush.length} active flow(s) with GitHub trigger`
    //);

    // Map pour grouper les repos par utilisateur
    const reposByUser = new Map<string, Set<string>>();

    // Pour chaque flow, récupérer le repository configuré
    for (const flow of flowsWithGithubPush) {
      const githubNode = flow.nodes.filter(
        (node) => node.type === FlowType.newGithubPush
      );
      if (!githubNode) continue;

      for (const node of githubNode) {
        // Récupérer la configuration du noeud GitHub
        const githubConfig = await GithubPush.findById(node.nodeId);
        const repository = githubConfig?.repository || null; // Défaut si pas configuré
        if (!repository) continue;

        const email = flow.email;

        if (!reposByUser.has(email)) {
          reposByUser.set(email, new Set());
        }
        reposByUser.get(email)!.add(repository);
      }
    }

    // Pour chaque utilisateur, poller ses repositories
    const userRepoEntries = Array.from(reposByUser.entries());
    for (const [email, repositories] of userRepoEntries) {
      const user = await User.findOne({ email });
      if (!user) continue;

      const githubService = await AreaService.findOne({
        userId: user._id,
        type: ServiceType.github,
      });

      if (!githubService) {
        console.warn(
          `User ${email} has GitHub flows but no GitHub service connected`
        );
        continue;
      }

      const userId = String(user._id);
      const accessToken = githubService.accessToken;

      if (!accessToken) {
        console.warn(`No access token for user ${email}`);
        continue;
      }

      // Poller chaque repository
      const repoArray = Array.from(repositories);
      for (const repository of repoArray) {
        await pollEventsForUserAndRepo(userId, email, accessToken, repository);
      }
    }
  } catch (error: unknown) {
    console.error("Error in GitHub polling service:", error);
  }
}

async function pollEventsForUserAndRepo(
  userId: string,
  email: string,
  accessToken: string,
  repository: string
) {
  try {
    const apiUrl = `https://api.github.com/repos/${repository}/activity`;
    const userRepoKey = getUserRepoKey(userId, repository);

    const response = await axios.get<GithubActivity[]>(apiUrl, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const activities = response.data;

    if (activities.length === 0) {
      return;
    }

    const lastActivityId = lastActivityIdByUserAndRepo.get(userRepoKey);

    // Si c'est la première exécution pour cet utilisateur et ce repo
    if (!lastActivityId) {
      lastActivityIdByUserAndRepo.set(userRepoKey, activities[0].id);
      console.log(
        `GitHub polling initialized for user ${email} on ${repository} with activity ID: ${activities[0].id}`
      );
      return;
    }

    // Trouver les nouvelles activités
    const newActivities: GithubActivity[] = [];
    for (const activity of activities) {
      if (activity.id === lastActivityId) {
        break;
      }
      newActivities.push(activity);
    }

    if (newActivities.length > 0) {
      console.log(
        `Found ${newActivities.length} new GitHub activity(ies) for user ${email} on ${repository}`
      );

      // Traiter les activités du plus ancien au plus récent
      for (const activity of newActivities.reverse()) {
        if (activity.activity_type === "push") {
          console.log(
            `Push activity on ${repository} by ${activity.actor.login}`
          );
          console.log("Activity details:", JSON.stringify(activity, null, 2));

          const node: INodeNewGithubPush = {
            _id: new Types.ObjectId(),
            flowId: new Types.ObjectId(),
            email: "",
            repository: repository,
          };
          await executeFlowFromTrigger(FlowType.newGithubPush, node, {
            repository: repository,
            author: activity.actor.login,
          });
        }
      }

      // Mettre à jour la dernière activité traitée
      lastActivityIdByUserAndRepo.set(userRepoKey, activities[0].id);
    }
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      console.error(
        `GitHub API error for user ${email} on ${repository}:`,
        error.response?.status,
        error.response?.data
      );
    } else {
      console.error(
        `Error polling GitHub events for user ${email} on ${repository}:`,
        error
      );
    }
  }
}

// Reload / initialize polling for a single user/repository
export async function reloadGithubRepo(
  userId: string,
  email: string,
  accessToken: string,
  repository: string,
  runOnce = false
) {
  try {
    console.log(`Reloading GitHub repo ${repository} for user ${email}`);
    await pollEventsForUserAndRepo(userId, email, accessToken, repository);

    if (runOnce) {
      await pollEventsForUserAndRepo(userId, email, accessToken, repository);
    }

    return { ok: true };
  } catch (error) {
    console.error(
      `Error reloading GitHub repo ${repository} for user ${email}:`,
      error
    );
    return { ok: false, message: String(error) };
  }
}

// List all workflows in a repository
export async function listRepositoryWorkflows(
  owner: string,
  repo: string,
  accessToken: string
): Promise<{ success: boolean; data?: unknown; error?: string }> {
  try {
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/actions/workflows`;

    const response = await axios.get(apiUrl, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return { success: true, data: response.data };
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const statusCode = error.response?.status;
      const errorMessage = error.response?.data?.message || error.message;

      if (statusCode === 404) {
        return {
          success: false,
          error: `Repository ${owner}/${repo} not found or no workflows available`,
        };
      }

      return {
        success: false,
        error: `Failed to list workflows: ${errorMessage}`,
      };
    }

    return {
      success: false,
      error: "An unexpected error occurred while listing workflows",
    };
  }
}

// Trigger a workflow dispatch event
export async function runWorkflow(
  owner: string,
  repo: string,
  workflowId: string,
  ref: string,
  inputs: Record<string, string | number | boolean> | undefined,
  accessToken: string
): Promise<{ success: boolean; data?: unknown; error?: string }> {
  try {
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflowId}/dispatches`;

    const body: Record<string, unknown> = {
      ref: ref || "main", // Default to main branch if not specified
    };

    // Only include inputs if they are provided
    if (inputs && Object.keys(inputs).length > 0) {
      body.inputs = inputs;
    }

    await axios.post(apiUrl, body, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        Authorization: `Bearer ${accessToken}`,
      },
    });

    // GitHub returns 204 No Content on success
    return {
      success: true,
      data: { message: "Workflow dispatch triggered successfully" },
    };
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const statusCode = error.response?.status;
      const errorMessage = error.response?.data?.message || error.message;

      if (statusCode === 404) {
        return {
          success: false,
          error: `Workflow ${workflowId} not found in ${owner}/${repo}`,
        };
      }

      if (statusCode === 422) {
        return {
          success: false,
          error: `Workflow dispatch failed: ${errorMessage}. Ensure the workflow has workflow_dispatch trigger and the ref exists.`,
        };
      }

      return {
        success: false,
        error: `Failed to trigger workflow: ${errorMessage}`,
      };
    }

    return {
      success: false,
      error: "An unexpected error occurred while triggering workflow",
    };
  }
}
