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
import { OAuth2Client } from "google-auth-library";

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
    console.log("Microsoft redirect URI:", redirect_uri);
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
    const redirect_uri = `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/services/linkedin/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });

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
    const redirect_uri = `http://localhost:${process.env.PORT}/services/google/callback`;
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.VITE_GOOGLE_CLIENT_ID,
      process.env.VITE_GOOGLE_SERVER_SECRET,
      redirect_uri
    );

    const state = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });

    const scopes = ["https://www.googleapis.com/auth/gmail.send"];

    const url = oauth2Client.generateAuthUrl({
      access_type: "offline",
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
    const redirect_uri = `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/services/github/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });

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
    const redirect_uri = `http://localhost:${process.env.PORT}/services/x/callback`;

    if (!process.env.JWT_SECRET || !process.env.VITE_X_CLIENT_ID) {
      console.error(
        "Missing JWT_SECRET or VITE_X_CLIENT_ID in environment variables"
      );
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });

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
    const redirect_uri = `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/services/discord/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });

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
    const redirect_uri = `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/services/gitlab/callback`;

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json(errorF("Server configuration error"));
    }

    const state = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });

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
  console.log(
    "Microsoft OAuth callback for user:",
    user_id,
    "with type:",
    type
  );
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
    return res.redirect("mobile2://dashboard?connected=microsoft");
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
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const tokenParams = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: process.env.VITE_LINKEDIN_CLIENT_ID!,
    client_secret: process.env.VITE_LINKEDIN_CLIENT_SECRET!,
    redirect_uri: `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/services/linkedin/callback`,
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
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_GITHUB_CLIENT_ID!,
    client_secret: process.env.VITE_GITHUB_CLIENT_SECRET!,
    code,
    redirect_uri: `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/services/github/callback`,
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
  console.log("GitHub tokens:", tokens);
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
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json("User in payload doesn't exist.");
  }

  const redirect_uri = `http://localhost:${process.env.PORT}/services/google/callback`;

  const oAuth2Client = new OAuth2Client(
    process.env.VITE_GOOGLE_CLIENT_ID!,
    process.env.VITE_GOOGLE_SERVER_SECRET!,
    redirect_uri
  );
  const { tokens } = await oAuth2Client.getToken(code);
  if (!tokens.access_token) {
    return res.status(400).json("A token error occurred");
  }
  try {
    await srvc.createService({
      userId: user_id,
      type: ServiceType.google,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
    });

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
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json("User in payload doesn't exist.");
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_X_CLIENT_ID!,
    client_secret: process.env.VITE_X_CLIENT_SECRET!,
    code,
    redirect_uri: `http://localhost:${process.env.PORT}/services/x/callback`,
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
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json(errorF("User in payload doesn't exist."));
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_DISCORD_CLIENT_ID!,
    client_secret: process.env.VITE_DISCORD_CLIENT_SECRET!,
    grant_type: "authorization_code",
    code,
    redirect_uri: `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/services/discord/callback`,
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
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json("User in payload doesn't exist.");
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_GITLAB_CLIENT_ID!,
    client_secret: process.env.VITE_GITLAB_CLIENT_SECRET!,
    grant_type: "authorization_code",
    code,
    redirect_uri: `${process.env.SERVER_URL}:${process.env.SERVER_PORT}/services/gitlab/callback`,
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

    return res.redirect(`${process.env.WEB_URL}/user/dashboard`);
  } catch (error) {
    console.error("GitLab OAuth error:", error);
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
  } else {
    return res
      .status(500)
      .json("This provider is not yet supported on back-end.");
  }
}

// ---------------- MOBILE -----------------

async function linkMicrosoftServiceMobile(req: Request, res: Response) {
  const { code, state, redirect_uri } = req.body;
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
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json("User in payload doesn't exist.");
  }

  const params = new URLSearchParams({
    client_id: process.env.VITE_MICROSOFT_CLIENT_ID!,
    client_secret: process.env.VITE_MICROSOFT_CLIENT_SECRET_VALUE!,
    grant_type: "authorization_code",
    code,
    redirect_uri,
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

  return res.json({ success: true });
}

async function linkLinkedInServiceMobile(req: Request, res: Response) {
  const { code, state, redirect_uri } = req.body;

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
  if (!(await u_srvc.findUsersById(user_id))) {
    return res.status(400).json("User in payload doesn't exist.");
  }

  const tokenParams = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: process.env.VITE_LINKEDIN_CLIENT_ID!,
    client_secret: process.env.VITE_LINKEDIN_CLIENT_SECRET!,
    redirect_uri,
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

    return res.json({ success: true });
  } catch (error) {
    console.error("LinkedIn OAuth error:", error);
    return res.status(500).json(errorF("Failed to exchange code for tokens"));
  }
}

export async function thirdServicesCallbackMobile(req: Request, res: Response) {
  const { provider } = req.params;
  if (!provider) {
    return res.status(400).json(errorF("No provider provided."));
  }

  if (provider == "microsoft") {
    return linkMicrosoftServiceMobile(req, res);
  } else if (provider == "linkedin") {
    return linkLinkedInServiceMobile(req, res); // même adaptation
  } else {
    return res
      .status(500)
      .json("This provider is not yet supported on back-end.");
  }
}

async function getMicrosoftUser(accessToken: string) {
  const response = await fetch("https://graph.microsoft.com/v1.0/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Token invalide ou expiré");
  }
  return response.json();
}

export async function thirdServiceInformations(req: Request, res: Response) {
  const { provider } = req.params;
  console.log(`Getting service information for provider: ${provider}`);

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

  return res.status(400).json(errorF(`Provider ${provider} not supported`));
}

async function getDiscordUser(accessToken: string) {
  const response = await fetch("https://discord.com/api/users/@me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Token invalide ou expiré");
  }
  return response.json();
}
