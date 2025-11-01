import { Request, Response } from "express";
import type { AuthenticatedRequest } from "../types/express";
import * as srvc from "../services/areaServices.services";
import * as u_srvc from "../services/users.services";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import { AreaService } from "../schemas/areaServices.schema";
import {
  IAreaService,
  IUser,
  ServiceType,
  ITokenResponse,
  ISlackOAuthResponse,
} from "@repo/types";
import { User } from "../schemas/users.schema";
import jwt from "jsonwebtoken";
import { google } from "googleapis";
import { Credentials, OAuth2Client } from "google-auth-library";

interface ExtendedCredentials extends Credentials {
  refresh_token_expires_in?: number;
}

export async function listServices(req: Request, res: Response) {
  const services = await srvc.findAllServices();
  return res.send(services);
}

export async function serviceById(req: Request, res: Response) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Id is not a valid ObjectId.");
  }
  const service = await srvc.findServiceById(id);
  if (!service) {
    return res.status(404).json(errorF("Service not found."));
  }
  return res.send(service);
}

export async function servicesByUserId(req: Request, res: Response) {
  const { user_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(user_id)) {
    return res.status(400).send("Id is not a valid ObjectId.");
  }

  const services = await AreaService.find({ userId: user_id });
  return res.send(services);
}

export async function updateServiceById(req: Request, res: Response) {
  const { id } = req.params;
  const body: Partial<IAreaService> = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).send("Id is not a valid ObjectId.");
  }
  const updated = await srvc.updateServiceById(id, body);
  if (!updated) {
    return res
      .status(404)
      .json(errorF("Service not found therefore can't be updated."));
  }
  return res.send(updated);
}

export async function createService(req: Request, res: Response) {
  const body: Partial<IAreaService> = req.body;

  const newService = await srvc.createService(body);
  if (!newService)
    return res.status(400).json(errorF("Service can't be created."));

  await User.findByIdAndUpdate(newService.userId, {
    $push: { services: newService._id },
  });

  return res.status(201).send(newService);
}

export async function deleteServiceById(req: Request, res: Response) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json(errorF("Id is not a valid Object Id."));
  }

  const deleted = await srvc.deleteServiceById(id);
  if (!deleted) {
    return res.status(404).json(errorF(`Service not found: ${id}`));
  }
  return res.send(deleted);
}

// EVERYTHING UNDER IS WHEN THE USER WANT TO CONNECT TO A THIRD SERVICE, WE SEND HIM THE ENDPOINT TO GO ON THE THIRD SERVICE

async function consentToSlack(req: AuthenticatedRequest, res: Response) {
  try {
    const user = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/slack/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }
    const state = jwt.sign(
      { userId: user._id, type: req.body.type },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );
    const scopes = [
      "channels:history",
      "channels:read",
      "chat:write",
      "chat:write.public",
      "im:history",
      "team:read",
      "users:read",
      "groups:read",
      "mpim:read",
    ].join(",");

    const params = new URLSearchParams({
      client_id: process.env.VITE_SLACK_CLIENT_ID!,
      redirect_uri: redirect_uri,
      scope: scopes,
      state,
    });
    const url = `https://slack.com/oauth/v2/authorize?${params.toString()}`;
    return res.json({ url: url });
  } catch (error) {
    console.error("Error in consentToSlack:", error);
    return res.status(500).json(errorF("Failed to generate Slack consent URL"));
  }
}

async function consentToLinkedIn(req: AuthenticatedRequest, res: Response) {
  try {
    const user: IUser = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/linkedin/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign(
      { userId: user._id, type: req.body.type },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    const params = new URLSearchParams({
      response_type: "code",
      client_id: process.env.VITE_LINKEDIN_CLIENT_ID!,
      redirect_uri: redirect_uri,
      scope: "openid profile email",
      state,
    });

    const url = `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
    return res.json({ url: url });
  } catch (error) {
    console.error("Error in consentToLinkedIin:", error);
    return res
      .status(500)
      .json(errorF("Failed to generate LinkedIn consent URL"));
  }
}

async function consentToGoogle(req: AuthenticatedRequest, res: Response) {
  try {
    const user = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/google/callback`;
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.VITE_GOOGLE_CLIENT_ID,
      process.env.VITE_GOOGLE_SERVER_SECRET,
      redirect_uri
    );

    const state = jwt.sign(
      { userId: user._id, type: req.body.type },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    const scopes = ["https://mail.google.com/", "openid", "email", "profile"];

    const url = oauth2Client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      state,
      scope: scopes,
    });
    return res.json({ url });
  } catch (error) {
    console.error("Error in consentToGoogle:", error);
    return res
      .status(500)
      .json(errorF("Failed to generate Google consent URL"));
  }
}

async function consentToGithub(req: AuthenticatedRequest, res: Response) {
  try {
    const user: IUser = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/github/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign(
      { userId: user._id, type: req.body.type },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    const scopes = [
      "repo",
      "admin:repo_hook",
      "admin:org",
      "admin:public_key",
      "admin:gpg_key",
      "admin:org_hook",
      "gist",
      "notifications",
      "delete_repo",
      "workflow",
      "write:packages",
      "read:packages",
      "delete:packages",
      "user",
    ].join(" ");

    const params = new URLSearchParams({
      client_id: process.env.VITE_GITHUB_CLIENT_ID!,
      redirect_uri: redirect_uri,
      scope: scopes,
      state,
      allow_signup: "true",
    });

    const url = `https://github.com/login/oauth/authorize?${params.toString()}`;
    return res.json({ url: url });
  } catch (error) {
    console.error("Error in consentToGithub:", error);
    return res
      .status(500)
      .json(errorF("Failed to generate GitHub consent URL"));
  }
}

async function consentToX(req: AuthenticatedRequest, res: Response) {
  try {
    const user: IUser = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/x/callback`;

    if (!process.env.JWT_SECRET || !process.env.VITE_X_CLIENT_ID) {
      console.error(
        "Missing JWT_SECRET or VITE_X_CLIENT_ID in environment variables"
      );
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign(
      { userId: user._id, type: req.body.type },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    const params = new URLSearchParams({
      response_type: "code",
      client_id: process.env.VITE_X_CLIENT_ID,
      redirect_uri: redirect_uri,
      scope: "offline.access",
      state,
      code_challenge: "challenge",
      code_challenge_method: "plain",
      prompt: "consent",
    });

    const url = `https://x.com/i/oauth2/authorize?${params.toString()}`;

    return res.json({ url });
  } catch (error) {
    console.error("Error in consentToX:", error);
    return res.status(500).json(errorF("Failed to generate X consent URL"));
  }
}

async function consentToDiscord(req: AuthenticatedRequest, res: Response) {
  try {
    const user: IUser = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/discord/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign(
      { userId: user._id, type: req.body.type },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    const params = new URLSearchParams({
      client_id: process.env.VITE_DISCORD_CLIENT_ID!,
      redirect_uri: redirect_uri,
      response_type: "code",
      scope: "identify email",
      state,
      prompt: "consent",
    });

    const url = `https://discord.com/api/oauth2/authorize?${params.toString()}`;
    return res.json({ url: url });
  } catch (error) {
    console.error("Error in consentToDiscord:", error);
    return res
      .status(500)
      .json(errorF("Failed to generate Discord consent URL"));
  }
}

async function consentToGitLab(req: AuthenticatedRequest, res: Response) {
  try {
    const user: IUser = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/gitlab/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign(
      { userId: user._id, type: req.body.type },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    const params = new URLSearchParams({
      client_id: process.env.VITE_GITLAB_CLIENT_ID!,
      redirect_uri: redirect_uri,
      response_type: "code",
      scope: "api read_user profile email",
      state,
      client_secret: process.env.VITE_GITLAB_CLIENT_SECRET!,
      grant_type: "authorization_code",
    });

    const url = `https://gitlab.com/oauth/authorize?${params.toString()}`;
    return res.json({ url: url });
  } catch (error) {
    console.error("Error in consentToGitLab:", error);
    return res
      .status(500)
      .json(errorF("Failed to generate GitLab consent URL"));
  }
}

async function consentToSpotify(req: AuthenticatedRequest, res: Response) {
  try {
    const user: IUser = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/spotify/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign(
      { userId: user._id, type: req.body.type },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      }
    );

    const scopes = [
      "user-library-read",
      "playlist-modify-public",
      "playlist-modify-private",
    ].join(" ");

    const params = new URLSearchParams({
      client_id: process.env.VITE_SPOTIFY_CLIENT_ID!,
      redirect_uri: redirect_uri,
      response_type: "code",
      scope: scopes,
      state,
    });

    const url = `https://accounts.spotify.com/authorize?${params.toString()}`;
    return res.json({ url: url });
  } catch (error) {
    console.error("Error in consentToSpotify:", error);
    return res
      .status(500)
      .json(errorF("Failed to generate Spotify consent URL"));
  }
}

export async function thirdServicesUrl(
  req: AuthenticatedRequest,
  res: Response
) {
  const { provider } = req.params;
  if (!provider) {
    return res.status(400).json(errorF("No provider provided."));
  }
  if (provider == "slack") {
    return consentToSlack(req, res);
  } else if (provider == "linkedin") {
    return consentToLinkedIn(req, res);
  } else if (provider == "github") {
    return consentToGithub(req, res);
  } else if (provider == "google") {
    return consentToGoogle(req, res);
  } else if (provider == "x") {
    return consentToX(req, res);
  } else if (provider == "discord") {
    return consentToDiscord(req, res);
  } else if (provider == "gitlab") {
    return consentToGitLab(req, res);
  } else if (provider == "spotify") {
    return consentToSpotify(req, res);
  } else {
    return res
      .status(500)
      .json(errorF("You must implement the backend route for this service."));
  }
}

// EVERYTHING UNDER IS WHEN THE THIRD SERVICE DOES THE CALLBACK ON THE ENDPOINT

async function linkSlackService(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;
  if (!code || !state) {
    return res.status(400).json(errorF("code or state is missing."));
  }
  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_SECRET!);
  } catch (err) {
    return res.status(400).json(errorF("Invalid state"));
  }
  const user_id = (payload as jwt.JwtPayload).userId;
  const type = (payload as jwt.JwtPayload).type;
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_SLACK_CLIENT_ID!,
    client_secret: process.env.VITE_SLACK_CLIENT_SECRET!,
    code,
    redirect_uri: `${process.env.SERVER_PUBLIC_URL}/services/slack/callback`,
  });

  const response = await fetch(`https://slack.com/api/oauth.v2.access`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });
  const data: ISlackOAuthResponse = await response.json();
  if (!data.ok) {
    console.error("Slack token error:", data);
    return res
      .status(400)
      .json(errorF(data.error || "Failed to get token from Slack."));
  }

  console.log("Slack OAuth data:", data);
  const createdService = await srvc.createService({
    userId: user_id,
    type: ServiceType.slack,
    accessToken: data.access_token,
    refreshToken: null,
    expiresIn: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
    meta: {
      bot_user_id: data.bot_user_id || "",
    },
  });
  console.log("document in db created:", createdService);
  if (type === "mobile") {
    return res.redirect("area://dashboard?connected=slack");
  } else {
    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  }
}

async function linkLinkedInService(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;

  if (!code || !state) {
    return res.status(400).json(errorF("code or state is missing."));
  }

  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_SECRET!);
  } catch (err) {
    return res.status(400).json(errorF("Invalid state"));
  }

  const user_id = (payload as jwt.JwtPayload).userId;
  const type = (payload as jwt.JwtPayload).type;
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const tokenParams = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: process.env.VITE_LINKEDIN_CLIENT_ID!,
    client_secret: process.env.VITE_LINKEDIN_CLIENT_SECRET!,
    redirect_uri: `${process.env.SERVER_PUBLIC_URL}/services/linkedin/callback`,
  });

  try {
    const response = await fetch(
      "https://www.linkedin.com/oauth/v2/accessToken",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: tokenParams,
      }
    );

    const tokens: ITokenResponse = await response.json();

    if ("error" in tokens) {
      console.error("LinkedIn token error:", tokens);
      return res.status(400).json(errorF(tokens.error_description));
    }

    await srvc.createService({
      userId: user_id,
      type: ServiceType.linkedin,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresIn: new Date(Date.now() + tokens.expires_in! * 1000),
    });

    if (type === "mobile") {
      return res.redirect("area://dashboard?connected=linkedin");
    }
    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  } catch (error) {
    console.error("LinkedIn OAuth error:", error);
    return res.status(500).json(errorF("Failed to exchange code for tokens"));
  }
}

async function linkGithubService(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;
  if (!code || !state) {
    return res.status(400).json(errorF("code or state is missing."));
  }
  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_SECRET!);
  } catch (err) {
    return res.status(400).json(errorF("Invalid state"));
  }
  const user_id = (payload as jwt.JwtPayload).userId;
  const type = (payload as jwt.JwtPayload).type;
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_GITHUB_CLIENT_ID!,
    client_secret: process.env.VITE_GITHUB_CLIENT_SECRET!,
    code,
    redirect_uri: `${process.env.SERVER_PUBLIC_URL}/services/github/callback`,
    state,
  });
  const response = await fetch(`https://github.com/login/oauth/access_token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const tokensData = Object.fromEntries(
    new URLSearchParams(await response.text())
  );

  const tokens = tokensData as unknown as ITokenResponse;

  if ("error" in tokens) {
    console.error("GitHub token error:", tokens);
    return res.status(400).json(errorF(tokens.error_description));
  }
  try {
    await srvc.createService({
      userId: user_id,
      type: ServiceType.github,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresIn: new Date(
        Date.now() +
          (tokens.expires_in ? tokens.expires_in * 1000 : 3600 * 1000)
      ),
    });

    if (type === "mobile") {
      return res.redirect("area://dashboard?connected=github");
    }
    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  } catch (error) {
    console.error("GitHub OAuth error:", error);
    return res.status(500).json(errorF("Failed to exchange code for tokens"));
  }
}

async function linkGoogleService(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;
  if (!code || !state) {
    return res.status(400).json(errorF("code or state is missing."));
  }
  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_SECRET!);
  } catch (err) {
    return res.status(400).json({ error: "Invalid state" });
  }
  const user_id = (payload as jwt.JwtPayload).userId;
  const type = (payload as jwt.JwtPayload).type;
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json("User in payload doesn't exist.");
  }

  const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/google/callback`;

  const oAuth2Client = new OAuth2Client(
    process.env.VITE_GOOGLE_CLIENT_ID!,
    process.env.VITE_GOOGLE_SERVER_SECRET!,
    redirect_uri
  );
  const { tokens }: { tokens: ExtendedCredentials } =
    await oAuth2Client.getToken(code);
  if (!tokens.access_token) {
    return res.status(400).json("A token error occurred");
  }
  try {
    await srvc.createService({
      userId: user_id,
      type: ServiceType.google,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresIn: new Date(
        Date.now() +
          (tokens?.refresh_token_expires_in
            ? tokens.refresh_token_expires_in * 1000
            : 3600 * 1000)
      ),
    });

    if (type === "mobile") {
      return res.redirect("area://dashboard?connected=google");
    }
    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  } catch (error) {
    console.error("Google OAuth error:", error);
    return res.status(500).json(errorF("Failed to exchange code for tokens"));
  }
}

async function linkXService(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;
  if (!code || !state) {
    return res.status(400).json(errorF("code or state is missing."));
  }
  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_SECRET!);
  } catch (err) {
    return res.status(400).json({ error: "Invalid state" });
  }
  const user_id = (payload as jwt.JwtPayload).userId;
  const type = (payload as jwt.JwtPayload).type;
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json("User in payload doesn't exist.");
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_X_CLIENT_ID!,
    client_secret: process.env.VITE_X_CLIENT_SECRET!,
    code,
    redirect_uri: `${process.env.SERVER_PUBLIC_URL}/services/x/callback`,
    state,
    code_verifier: "challenge",
    grant_type: "authorization_code",
  });
  const response = await fetch(`https://api.x.com/2/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const tokens = await response.json();
  try {
    await srvc.createService({
      userId: user_id,
      type: ServiceType.x,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
    });

    if (type === "mobile") {
      return res.redirect("area://dashboard?connected=x");
    }
    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  } catch (error) {
    console.error("X OAuth error:", error);
    return res.status(500).json(errorF("Failed to exchange code for tokens"));
  }
}

async function linkDiscordService(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;
  if (!code || !state) {
    return res.status(400).json(errorF("code or state is missing."));
  }
  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_SECRET!);
  } catch (err) {
    return res.status(400).json(errorF("Invalid state"));
  }
  const user_id = (payload as jwt.JwtPayload).userId;
  const type = (payload as jwt.JwtPayload).type;
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_DISCORD_CLIENT_ID!,
    client_secret: process.env.VITE_DISCORD_CLIENT_SECRET!,
    grant_type: "authorization_code",
    code,
    redirect_uri: `${process.env.SERVER_PUBLIC_URL}/services/discord/callback`,
    scope: "identify email",
  });
  const response = await fetch(`https://discord.com/api/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const tokens: ITokenResponse = await response.json();
  if ("error" in tokens) {
    console.error("Discord token error:", tokens);
    return res.status(400).json(errorF(tokens.error_description));
  }

  try {
    await srvc.createService({
      userId: user_id,
      type: ServiceType.discord,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresIn: new Date(Date.now() + tokens.expires_in! * 1000),
    });

    if (type === "mobile") {
      return res.redirect("area://dashboard?connected=discord");
    }
    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  } catch (error) {
    console.error("Discord OAuth error:", error);
    return res.status(500).json(errorF("Failed to exchange code for tokens"));
  }
}

async function linkGitLabService(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;
  if (!code || !state) {
    return res.status(400).json(errorF("code or state is missing."));
  }
  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_SECRET!);
  } catch (err) {
    return res.status(400).json(errorF("Invalid state"));
  }
  const user_id = (payload as jwt.JwtPayload).userId;
  const type = (payload as jwt.JwtPayload).type;
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_GITLAB_CLIENT_ID!,
    client_secret: process.env.VITE_GITLAB_CLIENT_SECRET!,
    grant_type: "authorization_code",
    code,
    redirect_uri: `${process.env.SERVER_PUBLIC_URL}/services/gitlab/callback`,
    state,
  });
  const response = await fetch(`https://gitlab.com/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const tokens: ITokenResponse = await response.json();

  if ("error" in tokens) {
    console.error("GitLab token error:", tokens);
    return res.status(400).json(errorF(tokens.error_description));
  }

  try {
    await srvc.createService({
      userId: user_id,
      type: ServiceType.gitlab,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresIn: new Date(Date.now() + tokens.expires_in! * 100000),
    });

    if (type === "mobile") {
      return res.redirect("area://dashboard?connected=gitlab");
    }
    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  } catch (error) {
    console.error("GitLab OAuth error:", error);
    return res.status(500).json(errorF("Failed to exchange code for tokens"));
  }
}

async function linkSpotifyService(req: Request, res: Response) {
  const code = req.query.code as string;
  const state = req.query.state as string;
  if (!code || !state) {
    return res.status(400).json(errorF("code or state is missing."));
  }
  let payload;
  try {
    payload = jwt.verify(state, process.env.JWT_SECRET!);
  } catch (err) {
    return res.status(400).json(errorF("Invalid state"));
  }
  const user_id = (payload as jwt.JwtPayload).userId;
  const type = (payload as jwt.JwtPayload).type;
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const authHeader = Buffer.from(
    `${process.env.VITE_SPOTIFY_CLIENT_ID}:${process.env.VITE_SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");

  const params = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: `${process.env.SERVER_PUBLIC_URL}/services/spotify/callback`,
  });

  const response = await fetch(`https://accounts.spotify.com/api/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${authHeader}`,
    },
    body: params,
  });

  const tokens: ITokenResponse = await response.json();

  if ("error" in tokens) {
    console.error("Spotify token error:", tokens);
    return res.status(400).json(errorF(tokens.error_description));
  }

  try {
    await srvc.createService({
      userId: user_id,
      type: ServiceType.spotify,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresIn: new Date(Date.now() + tokens.expires_in! * 1000),
    });

    if (type === "mobile") {
      return res.redirect("area://dashboard?connected=spotify");
    }
    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  } catch (error) {
    console.error("Spotify OAuth error:", error);
    return res.status(500).json(errorF("Failed to exchange code for tokens"));
  }
}

export async function thirdServicesCallback(req: Request, res: Response) {
  const { provider } = req.params;
  if (!provider) {
    return res.status(400).json(errorF("No provider provided."));
  }

  if (provider == "slack") {
    return linkSlackService(req, res);
  } else if (provider == "linkedin") {
    return linkLinkedInService(req, res);
  } else if (provider == "github") {
    return linkGithubService(req, res);
  } else if (provider == "google") {
    return linkGoogleService(req, res);
  } else if (provider == "x") {
    return linkXService(req, res);
  } else if (provider == "discord") {
    return linkDiscordService(req, res);
  } else if (provider == "gitlab") {
    return linkGitLabService(req, res);
  } else if (provider == "spotify") {
    return linkSpotifyService(req, res);
  } else {
    return res
      .status(500)
      .json("This provider is not yet supported on back-end.");
  }
}

async function getUserInformation(
  url: string,
  accessToken: string,
  headers: Record<string, string> = {}
) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}`, ...headers },
  });
  const text = await response.text();
  //console.log("la response text:", text);

  try {
    const json = JSON.parse(text);
    if (!response.ok) {
      return { ok: false, ...json };
    }
    return json;
  } catch {
    return { ok: false, error: `Invalid JSON returned by ${url}: ${text}` };
  }
}

//const getMicrosoftUser = (accessToken: string) =>
//  getUserInformation("https://graph.microsoft.com/v1.0/me", accessToken);
const getDiscordUser = (accessToken: string) =>
  getUserInformation("https://discord.com/api/users/@me", accessToken);
const getGoogleUser = (accessToken: string) =>
  getUserInformation(
    "https://www.googleapis.com/oauth2/v1/userinfo?alt=json",
    accessToken
  );
const getSpotifyUser = (accessToken: string) =>
  getUserInformation("https://api.spotify.com/v1/me", accessToken);
const getXUser = (accessToken: string) =>
  getUserInformation("https://api.x.com/2/users/me", accessToken);
const getGitLabUser = (accessToken: string) =>
  getUserInformation("https://gitlab.com/api/v4/user", accessToken);
const getGithubUser = (accessToken: string) =>
  getUserInformation("https://api.github.com/user", accessToken, {
    Accept: "application/vnd.github+json",
  });
const getLinkedinUser = (accessToken: string) =>
  getUserInformation("https://api.linkedin.com/v2/me", accessToken, {
    Accept: "application/json",
  });
const getSlackUser = (accessToken: string) =>
  getUserInformation("https://slack.com/api/users.identity", accessToken);

async function updateGoogleServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.google) {
    throw new Error("Service is not Google");
  }
  if (!service.refreshToken) {
    throw new Error("No refresh token available");
  }

  const oAuth2Client = new OAuth2Client(
    process.env.VITE_GOOGLE_CLIENT_ID!,
    process.env.VITE_GOOGLE_SERVER_SECRET!
  );
  oAuth2Client.setCredentials({
    refresh_token: service.refreshToken!,
  });
  const { token } = await oAuth2Client.getAccessToken();
  if (token)
    await srvc.updateServiceById(service._id.toString(), {
      accessToken: token,
    });
  return getGoogleUser(token!);
}

/*
export async function updateMicrosoftServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.microsoft) {
    throw new Error("Service is not Microsoft");
  }
  if (!service.refreshToken) {
    throw new Error("No refresh token available for Microsoft");
  }

  const clientId = process.env.VITE_MICROSOFT_CLIENT_ID!;
  const clientSecret = process.env.VITE_MICROSOFT_CLIENT_SECRET_VALUE!;
  const tokenUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/token`;

  const body = new URLSearchParams({
    client_id: clientId,
    //scope: [
    //  "openid",
    //  "profile",
    //  "email",
    //  "offline_access",
    //  "User.Read",
    //  "Mail.Read",
    //  "Mail.ReadWrite",
    //].join(" "),
    refresh_token: service.refreshToken,
    grant_type: "refresh_token",
    client_secret: clientSecret,
  });

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Microsoft token refresh failed:", errorData);
    throw new Error(
      `Failed to refresh Microsoft token: ${response.statusText}`
    );
  }

  const data = await response.json();
  console.log("New Microsoft token:", data);
  const { access_token, refresh_token, expires_in } = data;
  await srvc.updateServiceById(service._id.toString(), {
    accessToken: access_token,
    refreshToken: refresh_token ?? service.refreshToken,
    expiresIn: new Date(Date.now() + expires_in * 1000),
  });

  return getMicrosoftUser(access_token);
}*/

export async function updateDiscordServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.discord) {
    throw new Error("Service is not Discord");
  }
  if (!service.refreshToken) {
    throw new Error("No refresh token available for Discord");
  }

  const clientId = process.env.VITE_DISCORD_CLIENT_ID!;
  const clientSecret = process.env.VITE_DISCORD_CLIENT_SECRET!;
  const tokenUrl = "https://discord.com/api/oauth2/token";

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "refresh_token",
    refresh_token: service.refreshToken,
  });

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Discord token refresh failed:", errorData);
    throw new Error(`Failed to refresh Discord token: ${response.statusText}`);
  }

  const data = await response.json();
  console.log("New Discord token:", data);
  const { access_token, refresh_token, expires_in } = data;
  await srvc.updateServiceById(service._id.toString(), {
    accessToken: access_token,
    refreshToken: refresh_token ?? service.refreshToken,
    expiresIn: new Date(Date.now() + expires_in * 1000),
  });

  return getDiscordUser(access_token);
}

export async function updateXServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.x) {
    throw new Error("Service is not X");
  }
  if (!service.refreshToken) {
    throw new Error("No refresh token available for X");
  }

  const clientId = process.env.VITE_X_CLIENT_ID!;
  const clientSecret = process.env.VITE_X_CLIENT_SECRET!;
  const tokenUrl = "https://api.x.com/2/oauth2/token";

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: service.refreshToken,
  });

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basicAuth}`,
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("X token refresh failed:", errorData);
    throw new Error(`Failed to refresh X token: ${response.statusText}`);
  }

  const data = await response.json();
  console.log("New X token:", data);
  const { access_token, refresh_token, expires_in } = data;
  await srvc.updateServiceById(service._id.toString(), {
    accessToken: access_token,
    refreshToken: refresh_token ?? service.refreshToken,
    expiresIn: new Date(Date.now() + expires_in * 1000),
  });

  return getXUser(access_token);
}

export async function updateGitLabServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.gitlab) {
    throw new Error("Service is not GitLab");
  }
  if (!service.refreshToken) {
    throw new Error("No refresh token available for GitLab");
  }

  const clientId = process.env.VITE_GITLAB_CLIENT_ID!;
  const clientSecret = process.env.VITE_GITLAB_CLIENT_SECRET!;

  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: service.refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
  });

  const response = await fetch("https://gitlab.com/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("GitLab token refresh failed:", errorData);
    throw new Error(`Failed to refresh GitLab token: ${response.statusText}`);
  }

  const data = await response.json();
  console.log("New GitLab token:", data);
  const { access_token, refresh_token, expires_in } = data;
  await srvc.updateServiceById(service._id.toString(), {
    accessToken: access_token,
    refreshToken: refresh_token ?? service.refreshToken,
    expiresIn: new Date(Date.now() + expires_in * 1000),
  });

  return getGitLabUser(access_token);
}

export async function updateGithubServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.github) {
    throw new Error("Service is not GitHub");
  }
  // There aren't refresh tokens for GitHub
  return getGithubUser(service.accessToken!);
}

export async function updateLinkedinServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.linkedin) {
    throw new Error("Service is not LinkedIn");
  }
  // There aren't refresh tokens for LinkedIn
  return getLinkedinUser(service.accessToken!);
}

export async function updateSpotifyServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.spotify) {
    throw new Error("Service is not Spotify");
  }
  if (!service.refreshToken) {
    throw new Error("No refresh token available for Spotify");
  }

  const clientId = process.env.VITE_SPOTIFY_CLIENT_ID!;
  const clientSecret = process.env.VITE_SPOTIFY_CLIENT_SECRET!;

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString(
    "base64"
  );
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: service.refreshToken,
  });

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basicAuth}`,
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Spotify token refresh failed:", errorData);
    throw new Error(`Failed to refresh Spotify token: ${response.statusText}`);
  }

  const data = await response.json();
  console.log("New Spotify token:", data);
  const { access_token, expires_in } = data;
  await srvc.updateServiceById(service._id.toString(), {
    accessToken: access_token,
    expiresIn: new Date(Date.now() + expires_in * 1000),
  });

  return getSpotifyUser(access_token);
}

export async function updateSlackServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.slack) {
    throw new Error("Service is not Slack");
  }
  // There aren't refresh tokens for Slack
  return getLinkedinUser(service.accessToken!);
}

async function updateUserNewServiceToken(service: IAreaService) {
  const updateFunctions: Record<
    ServiceType,
    (service: IAreaService) => Promise<unknown>
  > = {
    [ServiceType.area]: async () => Promise.resolve(null),
    [ServiceType.google]: updateGoogleServiceToken,
    [ServiceType.spotify]: updateSpotifyServiceToken,
    //[ServiceType.microsoft]: updateMicrosoftServiceToken,
    [ServiceType.discord]: updateDiscordServiceToken,
    [ServiceType.x]: updateXServiceToken,
    [ServiceType.gitlab]: updateGitLabServiceToken,
    [ServiceType.github]: updateGithubServiceToken,
    [ServiceType.linkedin]: updateLinkedinServiceToken,
    [ServiceType.slack]: updateSlackServiceToken,
  };

  const updateFunction = updateFunctions[service.type];
  if (updateFunction) {
    return updateFunction(service);
  }
  throw new Error("Service type not supported for token refresh");
}

type ApiErrorResponse = {
  ok?: boolean;
  error?: string | { [key: string]: unknown };
  message?: string;
  errors?: unknown;
};

type ApiSuccessResponse = Record<string, unknown>;

type ApiResponse = ApiSuccessResponse | ApiErrorResponse;

export async function getServiceInformations(service: IAreaService) {
  const providerMap: Record<
    string,
    {
      type: ServiceType;
      getUser: (accessToken: string) => Promise<unknown>;
    }
  > = {
    //microsoft: { type: ServiceType.microsoft, getUser: getMicrosoftUser },
    discord: { type: ServiceType.discord, getUser: getDiscordUser },
    google: { type: ServiceType.google, getUser: getGoogleUser },
    spotify: { type: ServiceType.spotify, getUser: getSpotifyUser },
    x: { type: ServiceType.x, getUser: getXUser },
    gitlab: { type: ServiceType.gitlab, getUser: getGitLabUser },
    github: { type: ServiceType.github, getUser: getGithubUser },
    linkedin: { type: ServiceType.linkedin, getUser: getLinkedinUser },
    slack: { type: ServiceType.slack, getUser: getSlackUser },
  };

  const mapping = providerMap[service.type];
  if (!mapping) {
    throw new Error(`Provider ${service.type} not supported`);
  }

  if (!service.accessToken) {
    throw new Error("No access token available for this service.");
  }

  let userInfo = (await mapping.getUser(service.accessToken)) as ApiResponse;
  //console.log("userInfo:", userInfo);
  if (
    userInfo &&
    (userInfo.ok === false ||
      userInfo.error ||
      userInfo.message ||
      userInfo.errors)
  ) {
    userInfo = (await updateUserNewServiceToken(service)) as ApiResponse;
  }
  return userInfo;
}

export async function thirdServiceInformations(req: Request, res: Response) {
  const { provider } = req.params;

  if (!provider) {
    return res.status(400).json(errorF("No provider provided."));
  }
  if (!req.user) {
    return res.status(400).json(errorF("No user found."));
  }

  const services = await srvc.findServicesByUserId(req.user._id.toString());
  if (!services || services.length == 0) {
    return res.status(401).json(errorF("No services linked to the user."));
  }

  const service = services.find((s) => s.type === provider);
  if (!service) {
    return res
      .status(401)
      .json(errorF(`No ${provider} service linked to the user.`));
  }

  try {
    const userInfo = await getServiceInformations(service);
    return res.json({ userInfo });
  } catch (error) {
    console.error("Error fetching service information:", error);
    return res
      .status(500)
      .json(
        errorF(`Failed to fetch information for ${provider} service: ${error}`)
      );
  }
}
