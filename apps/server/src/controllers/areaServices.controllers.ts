import { Request, Response } from "express";
import type { AuthenticatedRequest } from "../types/express";
import * as srvc from "../services/areaServices.services";
import * as u_srvc from "../services/users.services";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import { AreaService } from "../schemas/areaServices.schema";
import { IAreaService, IUser, ServiceType, ITokenResponse } from "@repo/types";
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

async function consentToMicrosoft(req: AuthenticatedRequest, res: Response) {
  try {
    const user = req.user;
    const redirect_uri = `${process.env.SERVER_PUBLIC_URL}/services/microsoft/callback`;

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
      client_id: process.env.VITE_MICROSOFT_CLIENT_ID!,
      redirect_uri: redirect_uri,
      response_type: "code",
      response_mode: "query",
      scope:
        "openid profile email offline_access User.Read Calendars.ReadWrite",
      state,
    });
    const url = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params.toString()}`;
    return res.json({ url: url });
  } catch (error) {
    console.error("Error in consentToMicrosoft:", error);
    return res
      .status(500)
      .json(errorF("Failed to generate Microsoft consent URL"));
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
  if (provider == "microsoft") {
    return consentToMicrosoft(req, res);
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

async function linkMicrosoftService(req: Request, res: Response) {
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
    client_id: process.env.VITE_MICROSOFT_CLIENT_ID!,
    client_secret: process.env.VITE_MICROSOFT_CLIENT_SECRET_VALUE!,
    grant_type: "authorization_code",
    code,
    redirect_uri: `${process.env.SERVER_PUBLIC_URL}/services/microsoft/callback`,
    scope: [
      "openid",
      "profile",
      "email",
      "offline_access",
      "User.Read",
      "Calendars.ReadWrite",
    ].join(" "),
  });

  const response = await fetch(
    `https://login.microsoftonline.com/common/oauth2/v2.0/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    }
  );
  const tokens: ITokenResponse = await response.json();
  if ("error" in tokens) {
    console.error("Microsoft token error:", tokens);
    return res.status(400).json(errorF(tokens.error_description));
  }

  await srvc.createService({
    userId: user_id,
    type: ServiceType.microsoft,
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token || null,
    expiresIn: new Date(Date.now() + tokens.expires_in! * 1000),
  });

  if (type === "mobile") {
    return res.redirect("area://dashboard?connected=microsoft");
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
    return res.status(400).json("User in payload doesn't exist.");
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

  if (provider == "microsoft") {
    return linkMicrosoftService(req, res);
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

export async function updateSpotifyServiceToken(service: IAreaService) {
  if (service.type !== ServiceType.spotify) {
    throw new Error("Service is not Spotify");
  }
  if (!service.refreshToken) {
    throw new Error("No refresh token available");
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
  const { access_token, expires_in } = data;
  await srvc.updateServiceById(service._id.toString(), {
    accessToken: access_token,
    expiresIn: new Date(Date.now() + expires_in * 1000),
  });

  return access_token;
}

async function updateUserNewServiceToken(service: IAreaService) {
  if (service.type === ServiceType.google) {
    return updateGoogleServiceToken(service);
  }
  if (service.type === ServiceType.spotify) {
    return updateSpotifyServiceToken(service);
  }
  throw new Error("Service type not supported for token refresh");
}

async function getMicrosoftUser(accessToken: string) {
  const response = await fetch("https://graph.microsoft.com/v1.0/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Invalid or expired token");
  }
  return response.json();
}

async function getDiscordUser(accessToken: string) {
  const response = await fetch("https://discord.com/api/users/@me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Invalid or expired token");
  }
  return response.json();
}

async function getGoogleUser(accessToken: string) {
  const response = await fetch(
    "https://www.googleapis.com/oauth2/v1/userinfo?alt=json",
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  return response.json();
}

async function getSpotifyUser(accessToken: string) {
  const response = await fetch("https://api.spotify.com/v1/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return response.json();
}

async function getXUser(accessToken: string) {
  const response = await fetch("https://api.x.com/2/users/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.ok) {
    throw new Error("Invalid or expired token");
  }
  return response.json();
}

async function getGitLabUser(accessToken: string) {
  const response = await fetch("https://gitlab.com/api/v4/user", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.ok) {
    throw new Error("Invalid or expired token");
  }
  return response.json();
}

async function getGithubUser(accessToken: string) {
  const response = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
    },
  });
  if (!response.ok) {
    throw new Error("Invalid or expired token");
  }
  return response.json();
}

async function getLinkedinUser(accessToken: string) {
  const response = await fetch("https://api.linkedin.com/v2/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });
  if (!response.ok) {
    throw new Error("Invalid or expired token");
  }
  return response.json();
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

  if (provider == "microsoft") {
    const microsoft_service = services.filter(
      (ser) => ser.type == ServiceType.microsoft
    );
    if (microsoft_service.length == 0) {
      return res
        .status(401)
        .json(errorF("No microsoft services linked to the user."));
    }

    try {
      const userInfo = await getMicrosoftUser(microsoft_service[0].accessToken);
      return res.status(200).json(userInfo);
    } catch (error) {
      console.error("Error fetching Microsoft user info:", error);
      return res
        .status(500)
        .json(errorF("Failed to fetch Microsoft user information"));
    }
  }

  if (provider == "discord") {
    const discord_service = services.filter(
      (ser) => ser.type == ServiceType.discord
    );
    if (discord_service.length == 0) {
      return res
        .status(401)
        .json(errorF("No discord services linked to the user."));
    }

    try {
      const userInfo = await getDiscordUser(discord_service[0].accessToken);
      return res.status(200).json(userInfo);
    } catch (error) {
      console.error("Error fetching Discord user info:", error);
      return res
        .status(500)
        .json(errorF("Failed to fetch Discord user information"));
    }
  }

  if (provider == "google") {
    const google_service = services.filter(
      (ser) => ser.type == ServiceType.google
    );
    if (google_service.length == 0) {
      return res
        .status(401)
        .json(errorF("No google services linked to the user."));
    }
    try {
      const findUserInfo = await getGoogleUser(google_service[0].accessToken);
      if (findUserInfo.error) {
        const userInfo = await updateUserNewServiceToken(google_service[0]);
        return res.status(200).json(userInfo);
      }
      return res.status(200).json(findUserInfo);
    } catch (error) {
      console.error("Error fetching Google user info:", error);
      return res
        .status(500)
        .json(errorF("Failed to fetch Google user information"));
    }
  }

  if (provider == "spotify") {
    const spotify_service = services.filter(
      (ser) => ser.type == ServiceType.spotify
    );
    if (spotify_service.length == 0) {
      return res
        .status(401)
        .json(errorF("No spotify services linked to the user."));
    }

    try {
      const userInfo = await getSpotifyUser(spotify_service[0].accessToken);
      if (userInfo.error) {
        const newAccessToken = await updateSpotifyServiceToken(
          spotify_service[0]
        );
        const updatedUserInfo = await getSpotifyUser(newAccessToken);
        return res.status(200).json(updatedUserInfo);
      }
      return res.status(200).json(userInfo);
    } catch (error) {
      console.error("Error fetching Spotify user info:", error);
      return res
        .status(500)
        .json(errorF("Failed to fetch Spotify user information"));
    }
  }

  if (provider == "x") {
    const x_service = services.filter((ser) => ser.type == ServiceType.x);
    if (x_service.length == 0) {
      return res.status(401).json(errorF("No x services linked to the user."));
    }
    try {
      const userInfo = await getXUser(x_service[0].accessToken);
      return res.status(200).json(userInfo);
    } catch (error) {
      console.error("Error fetching X user info:", error);
      return res.status(500).json(errorF("Failed to fetch X user information"));
    }
  }

  if (provider == "gitlab") {
    const gitlab_service = services.filter(
      (ser) => ser.type == ServiceType.gitlab
    );
    if (gitlab_service.length == 0) {
      return res
        .status(401)
        .json(errorF("No gitlab services linked to the user."));
    }
    try {
      const userInfo = await getGitLabUser(gitlab_service[0].accessToken);
      return res.status(200).json(userInfo);
    } catch (error) {
      console.error("Error fetching GitLab user info:", error);
      return res
        .status(500)
        .json(errorF("Failed to fetch GitLab user information"));
    }
  }

  if (provider == "github") {
    const github_service = services.filter(
      (ser) => ser.type == ServiceType.github
    );
    if (github_service.length == 0) {
      return res
        .status(401)
        .json(errorF("No github services linked to the user."));
    }
    try {
      const userInfo = await getGithubUser(github_service[0].accessToken);
      return res.status(200).json(userInfo);
    } catch (error) {
      console.error("Error fetching GitHub user info:", error);
      return res
        .status(500)
        .json(errorF("Failed to fetch GitHub user information"));
    }
  }

  if (provider == "linkedin") {
    const linkedin_service = services.filter(
      (ser) => ser.type == ServiceType.linkedin
    );
    if (linkedin_service.length == 0) {
      return res
        .status(401)
        .json(errorF("No linkedin services linked to the user."));
    }
    try {
      const userInfo = await getLinkedinUser(linkedin_service[0].accessToken);
      return res.status(200).json(userInfo);
    } catch (error) {
      console.error("Error fetching LinkedIn user info:", error);
      return res
        .status(500)
        .json(errorF("Failed to fetch LinkedIn user information"));
    }
  }

  return res.status(400).json(errorF(`Provider ${provider} not supported`));
}
