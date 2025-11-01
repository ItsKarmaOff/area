import { Request, Response } from "express";
import * as u_srvc from "../services/users.services";
import * as u_google from "../services/google.services";
import { AreaService } from "../schemas/areaServices.schema";
import { errorF } from "../utils/send";
import { IRegister, ILogin, UserRole, ServiceType } from "@repo/types";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { generateAccessToken } from "../utils/token";
import process from "process";
import { AuthenticatedRequest } from "../types/express";
import { getServiceInformations } from "./areaServices.controllers";
import * as srvc from "../services/areaServices.services";

export async function login(req: Request, res: Response) {
  const body: ILogin = req.body;

  const user = await u_srvc.findUsersByEmail(body.email);
  if (!user) return res.status(404).json(errorF("Email not found"));
  if (!user.password)
    return res
      .status(401)
      .json(
        errorF(
          "This account does not have a password. Please log in with your provider."
        )
      );
  if (!(await bcrypt.compare(body.password, user.password)))
    return res.status(401).json(errorF("Wrong password"));
  const token = generateAccessToken({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    services: user.services,
  });
  if (!token) return res.status(422).json(errorF("An error occurred"));

  try {
    await checkAllServicesTokens(user.email);
  } catch (err) {
    console.error("Error checking services tokens:", err);
    return res
      .status(500)
      .json(
        errorF(
          `Error checking services tokens: ${err instanceof Error ? err.message : "Unknown error"}`
        )
      );
  }

  res.cookie("auth", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // only https in prod
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
  res.json({ message: "User connected" });
}

export async function checkAllServicesTokens(email: string) {
  const user = await u_srvc.findUsersByEmail(email);
  if (!user) throw new Error(`User with email ${email} not found`);

  const services = await srvc.findServicesByUserId(user._id.toString());
  if (services && services.length != 0) {
    for (const service of services)
      await getServiceInformations(services, service.type);
  }
}

export async function register(req: Request, res: Response) {
  const body: IRegister = req.body;

  const user = await u_srvc.findUsersByEmail(body.email);
  if (user) return res.status(409).json(errorF("User already exist"));
  if (!body.password) return res.status(400).json(errorF("No password"));

  const saltRounds = 10;
  body.password = await new Promise<string>((resolve) => {
    bcrypt.hash(body.password!, saltRounds, (err, hash) => {
      if (err) return res.status(500).json(errorF("Internal server error"));
      resolve(hash);
    });
  });
  const newUser = await u_srvc.createUser(body);
  if (!newUser) return res.status(500).json(errorF("Internal server error"));
  const token = generateAccessToken({
    _id: newUser._id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    services: newUser.services,
  });
  if (!token) return res.status(422).json(errorF("An error occurred"));

  res.cookie("auth", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // only https in prod
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
  return res.status(201).json({ message: "User created" });
}

// ----- GOOGLE -----

export async function loginGoogle(req: Request, res: Response) {
  const UserBody: IRegister = {
    name: req.body.name,
    email: req.body.email,
    role: "basic",
  };
  const user = await u_srvc.findUsersByEmail(UserBody.email);
  if (!user) {
    try {
      const newUser = await u_srvc.createUser(UserBody);
      await u_srvc.updateUserByEmail(UserBody.email, {
        providers: { google: req.body.sub },
      });
      const token = generateAccessToken({
        _id: newUser._id,
        email: newUser.email as string,
        name: newUser.name as string,
        role: (newUser.role as UserRole) ?? UserRole.basic,
        services: newUser.services,
      });
      if (!token) return res.status(422).json(errorF("An error occurred"));
      res.cookie("auth", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // only https in prod
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });
      return res
        .status(newUser ? 200 : 201)
        .json({ message: "User connected with Google" });
    } catch (err) {
      res
        .status(500)
        .json(
          errorF(
            `Internal Server Error:${err instanceof Error ? err.message : "Unknown error"}`
          )
        );
    }
  } else {
    await u_srvc.updateUserByEmail(UserBody.email, {
      $set: { "providers.google": req.body.sub },
    });
    const token = generateAccessToken({
      _id: user._id,
      email: user.email as string,
      name: user.name as string,
      role: (user.role as UserRole) ?? UserRole.basic,
      services: user.services,
    });
    if (!token) return res.status(422).json(errorF("An error occurred"));

    res.cookie("auth", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // only https in prod
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return res
      .status(user ? 200 : 201)
      .json({ message: "User connected with Google" });
  }
}

export async function forgotPassword(req: Request, res: Response) {
  const { email } = req.body;

  const user = await u_srvc.findUsersByEmail(email);

  if (!user) return res.status(404).json(errorF("Email not found"));

  const googleService = await AreaService.findOne({
    userId: user._id,
    type: ServiceType.google,
  });
  if (
    !googleService ||
    !googleService.refreshToken ||
    !googleService.accessToken
  ) {
    return res
      .status(400)
      .json(
        errorF(
          "No Google service linked to this account. Cannot send reset email."
        )
      );
  }
  await u_google.sendGoogleEmail({
    to: email,
    subject: "Password Reset Request",
    body: `Hello ${user.name},\n\nTo reset your password, please click the following link: http://localhost:8081/forgotPassword?email=${encodeURIComponent(
      email
    )}\n\nIf you did not request a password reset, please ignore this email.\n\nBest regards,\nYour App Team`,
    accessToken: googleService.accessToken,
    refreshToken: googleService.refreshToken,
  });
  return res
    .status(200)
    .json({ message: "Password reset instructions sent to your email" });
}

export async function getMe(req: AuthenticatedRequest, res: Response) {
  try {
    const user = await u_srvc.findUsersByEmail(req.user.email);
    if (!user) return res.status(404).json(errorF("User not found"));
    // const { password, ...safeUser } = user;
    res.json({ user: user });
  } catch (err) {
    res.status(500).json(errorF("Server error"));
  }
}

export async function tokenToSession(req: Request, res: Response) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json(errorF("No token provided"));
  }

  const token = authHeader.substring(7);

  try {
    jwt.verify(token, process.env.JWT_SECRET!);

    res.cookie("auth", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({ message: "Token exchanged for session cookie" });
  } catch (err) {
    return res.status(401).json(errorF("Invalid token"));
  }
}

export async function getSessionToken(req: Request, res: Response) {
  const token = req.cookies?.auth;
  if (!token) {
    return res.status(401).json(errorF("No session found"));
  }
  res.json({ token });
}

export async function logout(req: Request, res: Response) {
  res.clearCookie("auth", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  return res.status(200).json({ message: "Logged out successfully" });
}

export async function deleteAccount(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || !req.user.email) {
      return res.status(401).json(errorF("Not authenticated"));
    }

    const deletedUser = await u_srvc.deleteUserByEmail(req.user.email);
    if (!deletedUser) {
      return res.status(404).json(errorF("User not found"));
    }

    res.clearCookie("auth", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({ message: "Account deleted successfully" });
  } catch (err) {
    console.error("Error deleting account:", err);
    return res.status(500).json(errorF("Internal server error"));
  }
}
