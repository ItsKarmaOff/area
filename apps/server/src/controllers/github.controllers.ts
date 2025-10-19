import { Request, Response } from "express";
import { errorF } from "../utils/send";
import axios from "axios";
import {
  GithubPush,
  GithubFork,
  GithubCreateIssue,
  GithubRunWorkflow,
} from "../schemas/triggers.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { ServiceType } from "@repo/types";
import {
  reloadGithubRepo,
  listRepositoryWorkflows,
  runWorkflow,
} from "../services/github.services";
import {
  preflightForkChecks,
  verifyRepositoryAccess,
  syncForkWithUpstream,
} from "../utils/github.check";
import { AuthenticatedRequest } from "../types/express";

export async function updateGithubPushNode(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const { nodeId } = req.params;
    const { repository } = req.body;

    if (!repository) {
      return res.status(400).json(errorF("Repository is required"));
    }

    const user = req.user;

    const githubService = await AreaService.findOne({
      userId: user._id,
      type: ServiceType.github,
    });

    if (!githubService || !githubService.accessToken) {
      return res
        .status(401)
        .json(
          errorF(
            "GitHub account not connected. Please connect your GitHub account in settings."
          )
        );
    }

    const accessToken = githubService.accessToken;

    const initialCheck = await verifyRepositoryAccess(repository, accessToken);
    if (!initialCheck.success) {
      return res
        .status(initialCheck.errorCode || 400)
        .json(errorF(initialCheck.error));
    }

    // Mise à jour du repository après validation réussie
    const updatedNode = await GithubPush.findByIdAndUpdate(
      nodeId,
      { repository: repository || undefined },
      { new: true }
    );

    // Tenter de recharger le polling pour ce repo uniquement
    try {
      await reloadGithubRepo(
        String(user._id),
        user.email,
        accessToken,
        repository,
        false
      );
      console.log(
        `Reloaded GitHub polling for repo ${repository} (node ${nodeId})`
      );
    } catch (error) {
      console.error(
        `Failed to reload GitHub repo ${repository} after update:`,
        error
      );
    }

    return res.status(200).json({
      success: true,
      node: updatedNode,
    });
  } catch (error) {
    console.error("Error updating GitHub node:", error);
    return res.status(500).json(errorF("Failed to update GitHub node"));
  }
}

export async function getGithubPushNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;

    const githubNode = await GithubPush.findById(nodeId);

    if (!githubNode) {
      return res.status(404).json(errorF("GitHub node not found"));
    }

    return res.status(200).json({
      success: true,
      repository: githubNode.repository,
    });
  } catch (error) {
    console.error("Error fetching GitHub node:", error);
    return res.status(500).json(errorF("Failed to fetch GitHub node"));
  }
}

export async function executeForkCreation(params: {
  owner: string;
  repo: string; // @TEMP -> Migrer pour prendre le repo entier d'un coup.
  accessToken: string;
  organization?: string;
  name?: string;
  default_branch_only?: boolean;
}): Promise<{ success: boolean; data?: unknown; error?: string }> {
  const { owner, repo, accessToken, organization, name, default_branch_only } =
    params;

  const initialCheck = await verifyRepositoryAccess(
    `${owner}/${repo}`,
    accessToken
  );
  if (!initialCheck.success) {
    return { success: false, error: initialCheck.error };
  }

  const preflight = await preflightForkChecks({
    owner,
    repo,
    accessToken,
    organization,
    name,
    default_branch_only,
  });

  if (!preflight.success) {
    return { success: false, error: preflight.error };
  }

  if (preflight.existsData) {
    // Fork already exists -> sync it with upstream
    const forkOwner = preflight.ownerTarget;
    const forkName = preflight.targetName;
    const defaultBranch =
      (preflight.existsData as { default_branch?: string }).default_branch ||
      "main";

    const syncResult = await syncForkWithUpstream({
      owner: forkOwner,
      repo: forkName,
      branch: defaultBranch,
      accessToken,
    });

    if (!syncResult.success) {
      return {
        success: false,
        error: `Fork exists but sync failed: ${syncResult.error}`,
      };
    }

    return {
      success: true,
      data: {
        ...preflight.existsData,
        syncResult: syncResult.data,
        message: "Fork synchronized with upstream",
      },
    };
  }

  // All checks passed -> create fork
  try {
    const body: Record<string, unknown> = {};
    if (organization) body.organization = organization;
    if (name) body.name = name;
    if (typeof default_branch_only !== "undefined")
      body.default_branch_only = !!default_branch_only;

    const forkResp = await axios.post(
      `https://api.github.com/repos/${owner}/${repo}/forks`,
      body,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return { success: true, data: forkResp.data };
  } catch (e: unknown) {
    if (axios.isAxiosError(e) && e.response) {
      return {
        success: false,
        error: `Fork creation failed: ${e.response.statusText}`,
      };
    }
    return { success: false, error: "Failed to create fork" };
  }
}

export async function getGithubForkNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;

    const forkNode = await GithubFork.findById(nodeId);

    if (!forkNode) {
      return res.status(404).json(errorF("GithubFork node not found"));
    }

    return res.status(200).json({
      success: true,
      repository: forkNode.repository,
      organization: forkNode.organization,
      name: forkNode.name,
      default_branch_only: forkNode.default_branch_only,
    });
  } catch (error) {
    console.error("Error fetching GithubFork node:", error);
    return res.status(500).json(errorF("Failed to fetch GithubFork node"));
  }
}

export async function updateGithubForkNode(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const { nodeId } = req.params;
    const { repository, organization, name, default_branch_only } = req.body;

    const forkNode = await GithubFork.findById(nodeId);
    if (!forkNode) {
      return res.status(404).json(errorF("GithubFork node not found"));
    }

    const [owner, repo] = repository.split("/");
    if (!owner || !repo) {
      return res
        .status(400)
        .json(errorF("Invalid repository format. Use: owner/repo"));
    }

    const user = req.user;

    const githubService = await AreaService.findOne({
      userId: user._id,
      type: ServiceType.github,
    });

    if (!githubService || !githubService.accessToken) {
      return res
        .status(401)
        .json(
          errorF(
            "GitHub account not connected. Please connect your GitHub account in settings."
          )
        );
    }

    const accessToken = githubService.accessToken;

    const initialCheck = await verifyRepositoryAccess(repository, accessToken);
    if (!initialCheck.success) {
      return res
        .status(initialCheck.errorCode || 400)
        .json(errorF(initialCheck.error));
    }

    const preflight = await preflightForkChecks({
      owner,
      repo,
      accessToken,
      organization,
      name,
      default_branch_only,
    });

    if (!preflight.success) {
      return res.status(400).json(errorF(preflight.error));
    }

    // Update fields
    const updatedNode = await GithubFork.findByIdAndUpdate(
      nodeId,
      {
        repository: repository !== undefined ? repository : forkNode.repository,
        organization:
          organization !== undefined ? organization : forkNode.organization,
        name: name !== undefined ? name : forkNode.name,
        default_branch_only:
          default_branch_only !== undefined
            ? default_branch_only
            : forkNode.default_branch_only,
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      node: updatedNode,
    });
  } catch (error) {
    console.error("Error updating GithubFork node:", error);
    return res.status(500).json(errorF("Failed to update GithubFork node"));
  }
}

export async function executeGithubIssueCreation(params: {
  owner: string;
  repo: string; // @TEMP -> Migrer pour prendre le repo entier d'un coup.
  accessToken: string;
  title?: string;
  issueBody?: string;
}): Promise<{ success: boolean; data?: unknown; error?: string }> {
  const { owner, repo, accessToken, title, issueBody } = params;

  const initialCheck = await verifyRepositoryAccess(
    `${owner}/${repo}`,
    accessToken
  );
  if (!initialCheck.success) {
    return { success: false, error: initialCheck.error };
  }

  // Process to create the issue
  try {
    const body: Record<string, unknown> = {};
    if (title) body.title = title;
    if (issueBody) body.body = issueBody;

    const issueResp = await axios.post(
      `https://api.github.com/repos/${owner}/${repo}/issues`,
      body,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return { success: true, data: issueResp.data };
  } catch (e: unknown) {
    if (axios.isAxiosError(e) && e.response) {
      return {
        success: false,
        error: `Issue creation failed: ${e.response.statusText}`,
      };
    }
    return { success: false, error: "Failed to create issue" };
  }
}

export async function getGithubCreateIssueNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;

    const issueNode = await GithubCreateIssue.findById(nodeId);

    if (!issueNode) {
      return res.status(404).json(errorF("GithubCreateIssue node not found"));
    }

    return res.status(200).json({
      success: true,
      repository: issueNode.repository,
      title: issueNode.title,
      body: issueNode.body,
    });
  } catch (error) {
    console.error("Error fetching GithubCreateIssue node:", error);
    return res
      .status(500)
      .json(errorF("Failed to fetch GithubCreateIssue node"));
  }
}

export async function updateGithubCreateIssueNode(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const { nodeId } = req.params;
    const { repository, title, body } = req.body;

    if (!repository) {
      return res.status(400).json(errorF("Repository is required"));
    }

    const user = req.user;

    const githubService = await AreaService.findOne({
      userId: user._id,
      type: ServiceType.github,
    });

    if (!githubService || !githubService.accessToken) {
      return res
        .status(401)
        .json(
          errorF(
            "GitHub account not connected. Please connect your GitHub account in settings."
          )
        );
    }

    const accessToken = githubService.accessToken;

    const initialCheck = await verifyRepositoryAccess(repository, accessToken);
    if (!initialCheck.success) {
      return res
        .status(initialCheck.errorCode || 400)
        .json(errorF(initialCheck.error));
    }

    const updatedNode = await GithubCreateIssue.findByIdAndUpdate(
      nodeId,
      {
        repository: repository || undefined,
        title: title,
        body: body || undefined,
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      node: updatedNode,
    });
  } catch (error) {
    console.error("Error updating GithubCreateIssue node:", error);
    return res
      .status(500)
      .json(errorF("Failed to update GithubCreateIssue node"));
  }
}

// Get GitHub Run Workflow node configuration
export async function getGithubRunWorkflowNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;

    const workflowNode = await GithubRunWorkflow.findById(nodeId);

    if (!workflowNode) {
      return res.status(404).json(errorF("GithubRunWorkflow node not found"));
    }

    return res.status(200).json({
      success: true,
      repository: workflowNode.repository,
      workflowId: workflowNode.workflowId,
      ref: workflowNode.ref,
      inputs: workflowNode.inputs,
    });
  } catch (error) {
    console.error("Error fetching GithubRunWorkflow node:", error);
    return res
      .status(500)
      .json(errorF("Failed to fetch GithubRunWorkflow node"));
  }
}

// Update GitHub Run Workflow node configuration
export async function updateGithubRunWorkflowNode(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const { nodeId } = req.params;
    const { repository, workflowId, ref, inputs } = req.body;

    if (!repository) {
      return res.status(400).json(errorF("Repository is required"));
    }

    const user = req.user;

    const githubService = await AreaService.findOne({
      userId: user._id,
      type: ServiceType.github,
    });

    if (!githubService || !githubService.accessToken) {
      return res
        .status(401)
        .json(
          errorF(
            "GitHub account not connected. Please connect your GitHub account in settings."
          )
        );
    }

    const accessToken = githubService.accessToken;

    const initialCheck = await verifyRepositoryAccess(repository, accessToken);
    if (!initialCheck.success) {
      return res
        .status(initialCheck.errorCode || 400)
        .json(errorF(initialCheck.error));
    }

    const updatedNode = await GithubRunWorkflow.findByIdAndUpdate(
      nodeId,
      {
        repository: repository || undefined,
        workflowId: workflowId || undefined,
        ref: ref || undefined,
        inputs: inputs || undefined,
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      node: updatedNode,
    });
  } catch (error) {
    console.error("Error updating GithubRunWorkflow node:", error);
    return res
      .status(500)
      .json(errorF("Failed to update GithubRunWorkflow node"));
  }
}

// List workflows for a repository
export async function listWorkflows(req: AuthenticatedRequest, res: Response) {
  try {
    const { repository } = req.query;

    if (!repository || typeof repository !== "string") {
      return res.status(400).json(errorF("Repository is required"));
    }

    const [owner, repo] = repository.split("/");
    if (!owner || !repo) {
      return res
        .status(400)
        .json(errorF("Invalid repository format. Use: owner/repo"));
    }

    const user = req.user;

    const githubService = await AreaService.findOne({
      userId: user._id,
      type: ServiceType.github,
    });

    if (!githubService || !githubService.accessToken) {
      return res
        .status(401)
        .json(
          errorF(
            "GitHub account not connected. Please connect your GitHub account in settings."
          )
        );
    }

    const accessToken = githubService.accessToken;

    const result = await listRepositoryWorkflows(owner, repo, accessToken);

    if (!result.success) {
      return res.status(400).json(errorF(result.error || "Unknown error"));
    }

    return res.status(200).json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Error listing workflows:", error);
    return res.status(500).json(errorF("Failed to list workflows"));
  }
}

// Execute workflow dispatch
export async function executeWorkflowDispatch(params: {
  owner: string;
  repo: string;
  accessToken: string;
  workflowId?: string;
  ref?: string;
  inputs?: Record<string, string | number | boolean>;
}): Promise<{ success: boolean; data?: unknown; error?: string }> {
  const { owner, repo, accessToken, workflowId, ref, inputs } = params;

  if (!workflowId) {
    return { success: false, error: "Workflow ID is required" };
  }

  const initialCheck = await verifyRepositoryAccess(
    `${owner}/${repo}`,
    accessToken
  );
  if (!initialCheck.success) {
    return { success: false, error: initialCheck.error };
  }

  const result = await runWorkflow(
    owner,
    repo,
    workflowId,
    ref || "main",
    inputs,
    accessToken
  );

  return result;
}
