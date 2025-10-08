import { Request, Response } from "express";
import { errorF } from "../utils/send";
import axios from "axios";
import { GithubPush, GithubFork } from "../schemas/triggers.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { User } from "../schemas/users.schema";
import { ServiceType } from "@repo/types";
import type { AuthenticatedRequest } from "../types/express";

export async function updateGithubPushNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    const { repository } = req.body;

    if (!repository) {
      return res.status(400).json(errorF("Repository is required"));
    }

    // Récupérer le noeud GitHub pour obtenir l'email de l'utilisateur
    const githubNode = await GithubPush.findById(nodeId);
    if (!githubNode) {
      return res.status(404).json(errorF("GitHub node not found"));
    }

    // Récupérer l'utilisateur et son token GitHub
    const user = await User.findOne({ email: githubNode.email });
    if (!user) {
      return res.status(404).json(errorF("User not found"));
    }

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

    // Validation du repository via l'API GitHub avec le token de l'utilisateur
    try {
      await axios.get(`https://api.github.com/repos/${repository}/activity`, {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          Authorization: `Bearer ${accessToken}`,
        },
        timeout: 5000, // 5 secondes max
      });
    } catch (validationError: unknown) {
      if (axios.isAxiosError(validationError) && validationError.response) {
        const status = validationError.response.status;
        if (status === 404) {
          return res
            .status(404)
            .json(
              errorF(`Repository '${repository}' not found or not accessible`)
            );
        } else if (status === 403) {
          return res
            .status(403)
            .json(errorF(`Access forbidden to repository '${repository}'`));
        } else if (status === 401) {
          return res
            .status(401)
            .json(
              errorF(
                "GitHub token is invalid or expired. Please reconnect your GitHub account."
              )
            );
        }
      }
      // Autres erreurs (timeout, network, etc.)
      const errorMessage =
        validationError instanceof Error
          ? validationError.message
          : "Unknown error";
      return res
        .status(400)
        .json(
          errorF(
            `Unable to validate repository '${repository}': ${errorMessage}`
          )
        );
    }

    // Mise à jour du repository après validation réussie
    const updatedNode = await GithubPush.findByIdAndUpdate(
      nodeId,
      { repository: repository || undefined },
      { new: true }
    );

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

export async function createFork(req: AuthenticatedRequest, res: Response) {
  try {
    const { owner, repo, organization, name, default_branch_only } = req.body;

    if (!owner || !repo) {
      return res.status(400).json(errorF("Missing owner or repo in body"));
    }

    const targetName = name || `${repo}-fork`;

    const user = await User.findOne({ email: req.user?.email });
    if (!user) return res.status(404).json(errorF("User not found"));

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

    const userResp = await axios.get(`https://api.github.com/user`, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const currentLogin =
      userResp.data && userResp.data.login ? String(userResp.data.login) : null;
    const ownerTarget = organization ? organization : currentLogin;

    if (ownerTarget.toLowerCase() === owner.toLowerCase()) {
      return res
        .status(400)
        .json(
          errorF(
            "Cannot fork a repository into the same account or organization"
          )
        );
    }

    try {
      const targetCheck = await axios.get(
        `https://api.github.com/repos/${ownerTarget}/${targetName}`,
        {
          headers: {
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      // If exists, inspect fork flag
      console.log("Target repo exists:", targetCheck.data.full_name);
      const isFork = !!targetCheck.data.fork;
      if (!isFork) {
        return res
          .status(400)
          .json(errorF("Target repository already exists and is not a fork"));
      }

      // if fork:true, check parent.full_name
      const parentFull =
        targetCheck.data.parent && targetCheck.data.parent.full_name
          ? String(targetCheck.data.parent.full_name)
          : null;
      const sourceFull = `${owner}/${repo}`;
      if (parentFull && parentFull.toLowerCase() !== sourceFull.toLowerCase()) {
        return res
          .status(400)
          .json(
            errorF(
              "Target repository exists but is a fork of a different repository"
            )
          );
      }

      // Otherwise it's a fork of the same repo -> Sync @TEMP
      return res.status(200).json({
        success: true,
        message:
          "Target fork already exists and is forked from the same source. Will sync (not implemented).",
      });
    } catch (e: unknown) {
      if (axios.isAxiosError(e) && e.response && e.response.status === 404) {
        // OK -> proceed to create fork
      } else if (axios.isAxiosError(e) && e.response) {
        return res
          .status(e.response.status)
          .json(
            errorF(
              `Unable to check target repository: ${e.response.statusText}`
            )
          );
      } else {
        return res
          .status(400)
          .json(errorF("Unable to check target repository"));
      }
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

      return res.status(201).json({ success: true, data: forkResp.data });
    } catch (e: unknown) {
      if (axios.isAxiosError(e) && e.response) {
        return res
          .status(e.response.status)
          .json(errorF(`Fork creation failed: ${e.response.statusText}`));
      }
      return res.status(500).json(errorF("Failed to create fork"));
    }
  } catch (error) {
    console.error("Error creating fork:", error);
    return res.status(500).json(errorF("Failed to create fork"));
  }
}

// ============ GithubFork Node Controllers ============

export async function createGithubForkNode(req: Request, res: Response) {
  try {
    const { email, flowId } = req.body;

    if (!email || !flowId) {
      return res.status(400).json(errorF("Missing email or flowId"));
    }

    const newNode = await GithubFork.create({
      email,
      flowId,
      repository: undefined,
      organization: undefined,
      name: undefined,
      default_branch_only: true,
    });

    return res.status(201).json({
      success: true,
      nodeId: newNode._id,
    });
  } catch (error) {
    console.error("Error creating GithubFork node:", error);
    return res.status(500).json(errorF("Failed to create GithubFork node"));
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

export async function updateGithubForkNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    const { repository, organization, name, default_branch_only } = req.body;

    const forkNode = await GithubFork.findById(nodeId);
    if (!forkNode) {
      return res.status(404).json(errorF("GithubFork node not found"));
    }

    // Validate repository format if provided
    if (repository) {
      const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
      if (!repoPattern.test(repository)) {
        return res
          .status(400)
          .json(errorF("Invalid repository format. Use: owner/repo"));
      }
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
