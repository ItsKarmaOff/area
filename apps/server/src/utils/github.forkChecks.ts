import axios from "axios";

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
