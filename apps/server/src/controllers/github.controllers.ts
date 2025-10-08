import { Request, Response } from "express";
import { errorF } from "../utils/send";
import axios from "axios";
import { Github } from "../schemas/triggers.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { User } from "../schemas/users.schema";
import { ServiceType } from "@repo/types";
import type { AuthenticatedRequest } from "../types/express";

interface GithubActivityResponse {
  activity_type: string;
  [key: string]: unknown;
}

export async function createGithubNode(req: Request, res: Response) {
  try {
    const { flowId, email, repository } = req.body;

    if (!flowId || !email) {
      return res.status(400).json(errorF("Missing flowId or email"));
    }

    const githubNode = new Github({
      flowId,
      email,
      repository: repository || undefined,
    });

    await githubNode.save();

    return res.status(201).json({
      success: true,
      node: githubNode,
    });
  } catch (error) {
    console.error("Error creating GitHub node:", error);
    return res.status(500).json(errorF("Failed to create GitHub node"));
  }
}

export async function updateGithubNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    const { repository } = req.body;

    if (!repository) {
      return res.status(400).json(errorF("Repository is required"));
    }

    // Récupérer le noeud GitHub pour obtenir l'email de l'utilisateur
    const githubNode = await Github.findById(nodeId);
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
    const updatedNode = await Github.findByIdAndUpdate(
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

export async function getGithubNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;

    const githubNode = await Github.findById(nodeId);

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

export async function getGithubEvents(req: Request, res: Response) {
  try {
    // Récupérer le repository depuis les query params (ex: ?repo=facebook/react)
    const repository = (req.query.repo as string) || null;
    if (repository === null) {
      return res
        .status(400)
        .json(errorF("Missing 'repo' query parameter (format: owner/repo)"));
    }

    const response = await axios.get<GithubActivityResponse[]>(
      `https://api.github.com/repos/${repository}/activity`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
      }
    );

    const pushActivities = response.data.filter(
      (activity: GithubActivityResponse) => activity.activity_type === "push"
    );

    console.log(
      `Found ${pushActivities.length} push activities on ${repository}`
    );

    return res.status(200).json({
      success: true,
      repository: repository,
      totalActivities: response.data.length,
      pushActivities: pushActivities.length,
      activities: pushActivities,
    });
  } catch (error) {
    console.error("Error fetching GitHub activities:", error);
    return res.status(500).json(errorF("Failed to fetch GitHub activities"));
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

    // If owner === currentLogin -> cannot fork into same account
    if (currentLogin && owner.toLowerCase() === currentLogin.toLowerCase()) {
      return res
        .status(400)
        .json(errorF("Cannot fork a repository into the owner's own account"));
    }

    // If organization provided and organization equals owner -> cannot fork into same account/org
    if (organization && organization.toLowerCase() === owner.toLowerCase()) {
      return res
        .status(400)
        .json(
          errorF("Cannot fork a repository into the same owner/organization")
        );
    }

    // Check if target repo exists already
    if (organization) {
      try {
        const targetCheck = await axios.get(
          `https://api.github.com/repos/${organization}/${targetName}`,
          {
            headers: {
              Accept: "application/vnd.github+json",
              "X-GitHub-Api-Version": "2022-11-28",
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        // If exists, inspect fork flag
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
        if (
          parentFull &&
          parentFull.toLowerCase() !== sourceFull.toLowerCase()
        ) {
          return res
            .status(400)
            .json(
              errorF(
                "Target repository exists but is a fork of a different repository"
              )
            );
        }

        // Otherwise it's a fork of the same repo -> Sync @TEMP
        return res
          .status(200)
          .json({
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
    } else {
      // No organization => target will be under user's own account. Check if user would be owner (we already checked owner != currentLogin)
      try {
        const targetCheck = await axios.get(
          `https://api.github.com/repos/${currentLogin}/${targetName}`,
          {
            headers: {
              Accept: "application/vnd.github+json",
              "X-GitHub-Api-Version": "2022-11-28",
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );
        const isFork = !!targetCheck.data.fork;
        if (!isFork) {
          return res
            .status(400)
            .json(errorF("Target repository already exists and is not a fork"));
        }
        const parentFull =
          targetCheck.data.parent && targetCheck.data.parent.full_name
            ? String(targetCheck.data.parent.full_name)
            : null;
        const sourceFull = `${owner}/${repo}`;
        if (
          parentFull &&
          parentFull.toLowerCase() !== sourceFull.toLowerCase()
        ) {
          return res
            .status(400)
            .json(
              errorF(
                "Target repository exists but is a fork of a different repository"
              )
            );
        }
        return res
          .status(200)
          .json({
            success: true,
            message:
              "Target fork already exists and is forked from the same source. Will sync (not implemented).",
          });
      } catch (e: unknown) {
        if (axios.isAxiosError(e) && e.response && e.response.status === 404) {
          // OK -> proceed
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
