import axios from "axios";

/**
 * Synchronizes a fork with its upstream repository
 * @param owner - Fork owner (username or organization)
 * @param repo - Fork repository name
 * @param branch - Branch to sync with upstream
 * @param accessToken - GitHub access token
 * @returns Result object with success status, data, or error message
 */
export async function syncForkWithUpstream(params: {
  owner: string;
  repo: string;
  branch: string;
  accessToken: string;
}): Promise<{ success: boolean; data?: unknown; error?: string }> {
  const { owner, repo, branch, accessToken } = params;

  try {
    const response = await axios.post(
      `https://api.github.com/repos/${owner}/${repo}/merge-upstream`,
      { branch },
      {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return { success: true, data: response.data };
  } catch (e: unknown) {
    if (axios.isAxiosError(e) && e.response) {
      const status = e.response.status;
      const statusText = e.response.statusText;

      switch (status) {
        case 404:
          return {
            success: false,
            error: "Fork or upstream repository not found",
          };
        case 409:
          return {
            success: false,
            error:
              "Merge conflict detected. Manual resolution required in GitHub.",
          };
        case 422:
          return {
            success: false,
            error: `Validation failed: branch '${branch}' may not exist or cannot be synced`,
          };
        default:
          return {
            success: false,
            error: `Fork sync failed: ${statusText}`,
          };
      }
    }
    return {
      success: false,
      error: e instanceof Error ? e.message : "Failed to sync fork",
    };
  }
}

export async function verifyRepositoryAccess(
  repoFullName: string,
  accessToken: string
): Promise<
  { success: true } | { success: false; errorCode: number; error: string }
> {
  try {
    await axios.get(`https://api.github.com/repos/${repoFullName}/activity`, {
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
        return {
          success: false,
          errorCode: 404,
          error: `Repository '${repoFullName}' not found or not accessible`,
        };
      } else if (status === 403) {
        return {
          success: false,
          errorCode: 403,
          error: `Access forbidden to repository '${repoFullName}'`,
        };
      } else if (status === 401) {
        return {
          success: false,
          errorCode: 401,
          error:
            "GitHub token is invalid or expired. Please reconnect your GitHub account.",
        };
      }
    }
    // Autres erreurs (timeout, network, etc.)
    const errorMessage =
      validationError instanceof Error
        ? validationError.message
        : "Unknown error";
    return {
      success: false,
      errorCode: 500,
      error: `Error validating repository access: ${errorMessage}`,
    };
  }
  return { success: true };
}

export async function preflightForkChecks(params: {
  owner: string;
  repo: string;
  accessToken: string;
  organization?: string | null | undefined;
  name?: string | null | undefined;
  default_branch_only?: boolean | null | undefined;
}): Promise<
  | {
      success: true;
      existsData?: unknown;
      ownerTarget: string;
      targetName: string;
    }
  | { success: false; error: string }
> {
  const { owner, repo, accessToken, organization, name } = params;

  const targetName = name || `${repo}-fork`;

  try {
    // Get current user login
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

    if (!ownerTarget) {
      return { success: false, error: "Unable to determine target owner" };
    }

    if (ownerTarget.toLowerCase() === owner.toLowerCase()) {
      return {
        success: false,
        error: "Cannot fork a repository into the same account or organization",
      };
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
      const isFork = !!targetCheck.data.fork;
      if (!isFork) {
        return {
          success: false,
          error: "Target repository already exists and is not a fork",
        };
      }

      // if fork:true, check parent.full_name
      const parentFull =
        targetCheck.data.parent && targetCheck.data.parent.full_name
          ? String(targetCheck.data.parent.full_name)
          : null;
      const sourceFull = `${owner}/${repo}`;
      if (parentFull && parentFull.toLowerCase() !== sourceFull.toLowerCase()) {
        return {
          success: false,
          error:
            "Target repository exists but is a fork of a different repository",
        };
      }

      // Otherwise it's a fork of the same repo -> return existsData to caller
      return {
        success: true,
        existsData: targetCheck.data,
        ownerTarget,
        targetName,
      };
    } catch (e: unknown) {
      if (axios.isAxiosError(e) && e.response && e.response.status === 404) {
        // OK -> proceed to create fork (no existing target)
        return { success: true, ownerTarget, targetName };
      } else if (axios.isAxiosError(e) && e.response) {
        return {
          success: false,
          error: `Unable to check target repository: ${e.response.statusText}`,
        };
      } else {
        return { success: false, error: "Unable to check target repository" };
      }
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
