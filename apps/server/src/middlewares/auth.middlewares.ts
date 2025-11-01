import { IUser } from "@repo/types";
import { NextFunction, Request, Response } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { errorF } from "../utils/send";

const client = new OAuth2Client(process.env.VITE_OAUTH_CLIENTID);

export async function verifyGoogleToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { credential } = req.body;

  // console.log("middleware body:", req.body);
  if (!credential) {
    return res.status(400).json(errorF("No credential provided"));
  }

  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload || !payload.email || !payload.name) {
    return res.status(401).json(errorF("Invalid Google token"));
  }
  req.body.email = payload.email;
  req.body.name = payload.name;
  req.body.sub = payload.sub; // unique google user id
  next();
}

export function getUserFromCookies(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.cookies?.auth; // cookie auth is required bb
  if (!token) {
    return res.status(401).json(errorF("Not authenticated"));
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as IUser;
    req.user = decoded;
    next();
  } catch (err) {
    console.error("JWT verification failed:", err);
    return res.status(401).json(errorF("Invalid token"));
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = req.user as IUser;

  if (!user) {
    return res.status(401).json(errorF("Not authenticated"));
  }

  if (user.role !== "admin") {
    return res.status(403).json(errorF("Access denied. Admin role required."));
  }

  next();
}
