import { Request, Response } from "express";
import { errorF } from "../utils/send";
import axios from "axios";
import { Gitlab } from "../schemas/triggers.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { User } from "../schemas/users.schema";
import { GitlabWebhookType, ServiceType } from "@repo/types";
import {
  createGitlabIssue,
  processGitlabWebhook,
} from "../services/gitlab.services";
import { convertAllToSymbol, convertSymbolToAll } from "../utils/convert";

/* Controller for GitLab nodes */

export async function createGitlabNode(req: Request, res: Response) {
  try {
    const {
      flowId,
      email,
      webhookType,
      repository,
      status,
      action,
      type,
      issueTitle,
      issueDescription,
    } = req.body;

    if (!flowId || !email) {
      return res.status(400).json(errorF("Missing flowId or email"));
    }

    const gitlabNode = new Gitlab({
      flowId,
      email,
      webhookType: webhookType || undefined,
      repository: repository || undefined,
      status: convertAllToSymbol(status),
      action: convertAllToSymbol(action),
      type: convertAllToSymbol(type),
      issueTitle: issueTitle || undefined,
      issueDescription: issueDescription || undefined,
    });

    await gitlabNode.save();

    return res.status(201).json({
      success: true,
      node: gitlabNode,
    });
  } catch (error) {
    console.error("Error creating GitLab node:", error);
    return res.status(500).json(errorF("Failed to create GitLab node"));
  }
}

export async function updateGitlabNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    let { webhookType } = req.body;
    const { repository, issueTitle, issueDescription, status, action, type } =
      req.body;

    if (repository) {
      const gitlabNode = await Gitlab.findById(nodeId);
      if (!gitlabNode) {
        return res.status(404).json(errorF("GitLab node not found"));
      }
      if (!webhookType) {
        webhookType = gitlabNode.webhookType;
      }

      const user = await User.findOne({ email: gitlabNode.email });
      if (!user) {
        return res.status(404).json(errorF("User not found"));
      }

      const gitlabService = await AreaService.findOne({
        userId: user._id,
        type: ServiceType.gitlab,
      });

      if (!gitlabService || !gitlabService.accessToken) {
        return res
          .status(401)
          .json(
            errorF(
              "GitLab account not connected. Please connect your GitLab account in settings."
            )
          );
      }

      const accessToken = gitlabService.accessToken;
      try {
        await axios.get(
          `https://gitlab.com/api/v4/projects/${encodeURIComponent(repository)}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            timeout: 5000, // 5 secondes max
          }
        );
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
                  "GitLab token is invalid or expired. Please reconnect your GitLab account."
                )
              );
          }
        }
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

      if (
        webhookType !== undefined &&
        Object.values(GitlabWebhookType).includes(webhookType)
      ) {
        try {
          const hooksRes = await axios.get(
            `https://gitlab.com/api/v4/projects/${encodeURIComponent(repository)}/hooks`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );
          const webhookUrl = `${process.env.SERVER_PUBLIC_URL}/services/gitlab_api/webhook/${webhookType}`;
          const alreadyExists = hooksRes.data.some(
            (h: { url: string }) => h.url === webhookUrl
          );

          if (!alreadyExists) {
            await axios.post(
              `https://gitlab.com/api/v4/projects/${encodeURIComponent(repository)}/hooks`,
              {
                url: webhookUrl,
                deployment_events: webhookType === "deployment",
                issues_events: webhookType === "issue",
                job_events: webhookType === "job",
                merge_requests_events: webhookType === "merge_request",
                milestone_events: webhookType === "milestone",
                note_events: webhookType === "note",
                pipeline_events: webhookType === "pipeline",
                push_events: webhookType === "push",
                releases_events: webhookType === "release",
                tag_push_events: webhookType === "tag",
                wiki_page_events: webhookType === "wiki_page",
                enable_ssl_verification: true,
              },
              {
                headers: {
                  Authorization: `Bearer ${accessToken}`,
                },
              }
            );
          } else {
            console.log("Webhook GitLab already exists, skipping creation.");
          }
        } catch (webhookError) {
          console.error("Error creating GitLab webhook:", webhookError);
        }
      }
    }

    const updatedNode = await Gitlab.findByIdAndUpdate(
      nodeId,
      {
        repository: repository || undefined,
        status: convertAllToSymbol(status),
        action: convertAllToSymbol(action),
        type: convertAllToSymbol(type),
        issueTitle: issueTitle || undefined,
        issueDescription: issueDescription || undefined,
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      node: updatedNode,
    });
  } catch (error) {
    console.error("Error updating GitLab node:", error);
    return res.status(500).json(errorF("Failed to update GitLab node"));
  }
}

export async function getGitlabNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    const gitlabNode = await Gitlab.findById(nodeId);

    if (!gitlabNode) {
      return res.status(404).json(errorF("GitLab node not found"));
    }

    return res.status(200).json({
      success: true,
      webhookType: gitlabNode.webhookType,
      repository: gitlabNode.repository,
      status: convertSymbolToAll(gitlabNode.status),
      action: convertSymbolToAll(gitlabNode.action),
      type: convertSymbolToAll(gitlabNode.type),
      issueTitle: gitlabNode.issueTitle,
      issueDescription: gitlabNode.issueDescription,
    });
  } catch (error) {
    console.error("Error fetching GitLab node:", error);
    return res.status(500).json(errorF("Failed to fetch GitLab node"));
  }
}

/* GitLab utils functions */

export async function getGitlabRepositories(req: Request, res: Response) {
  try {
    const userId = req.user?._id || req.query.userId;
    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const gitlabService = await AreaService.findOne({
      userId,
      type: ServiceType.gitlab,
    });
    if (!gitlabService || !gitlabService.accessToken) {
      return res
        .status(401)
        .json(
          errorF(
            "GitLab account not connected. Please connect your GitLab account in settings."
          )
        );
    }

    const accessToken = gitlabService.accessToken;

    const response = await axios.get(
      "https://gitlab.com/api/v4/projects?membership=true",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return res.status(200).json({ success: true, repositories: response.data });
  } catch (error) {
    console.error("Error fetching GitLab repositories:", error);
    return res.status(500).json(errorF("Failed to fetch repositories"));
  }
}

export async function getGitlabCommits(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    const { repository } = req.body;

    if (!repository) {
      return res.status(400).json(errorF("Repository is required"));
    }

    const gitlabNode = await Gitlab.findById(nodeId);
    if (!gitlabNode) {
      return res.status(404).json(errorF("GitLab node not found"));
    }

    const user = await User.findOne({ email: gitlabNode.email });
    if (!user) {
      return res.status(404).json(errorF("User not found"));
    }

    const gitlabService = await AreaService.findOne({
      userId: user._id,
      type: ServiceType.gitlab,
    });

    if (!gitlabService || !gitlabService.accessToken) {
      return res
        .status(401)
        .json(
          errorF(
            "GitLab account not connected. Please connect your GitLab account in settings."
          )
        );
    }

    const accessToken = gitlabService.accessToken;
    const response = await axios.get(
      `https://gitlab.com/api/v4/projects/${encodeURIComponent(repository)}/repository/commits`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    console.log(`Found ${response.data.length} commits on ${repository}`);

    return res.status(200).json({
      success: true,
      repository,
      totalCommits: response.data.length,
      commits: response.data,
    });
  } catch (error) {
    console.error("Error fetching GitLab commits:", error);
    return res.status(500).json({ error: "Failed to fetch GitLab commits" });
  }
}

/* GitLab webhooks and reactions */

export async function handleGitlabWebhook(req: Request, res: Response) {
  try {
    const { type } = req.params;
    const result = await processGitlabWebhook(type, req.body);

    return res.status(200).json({ success: true, result });
  } catch (error) {
    console.error("Error handling GitLab webhook:", error);
    return res.status(500).json(errorF("Failed to process GitLab webhook"));
  }
}

export async function createIssue(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    const gitlabNode = await Gitlab.findById(nodeId);
    if (!gitlabNode) {
      return res.status(404).json(errorF("GitLab node not found"));
    }

    if (!gitlabNode.repository || !gitlabNode.email) {
      return res
        .status(400)
        .json(errorF("Node is missing repository or email"));
    }

    if (!req.body.title) {
      return res.status(400).json(errorF("Issue title is required"));
    }

    await createGitlabIssue(
      gitlabNode.repository,
      gitlabNode.email,
      req.body.title,
      req.body.description
    );
    return res
      .status(200)
      .json({ success: true, message: "Issue created successfully" });
  } catch (error) {
    console.error("Error creating GitLab issue:", error);
    return res.status(500).json(errorF("Failed to create GitLab issue"));
  }
}
