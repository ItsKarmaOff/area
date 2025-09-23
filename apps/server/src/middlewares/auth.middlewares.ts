import { IUser } from "@repo/types";
import { NextFunction, Request, Response } from "express";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";

const client = new OAuth2Client(process.env.VITE_OAUTH_CLIENTID);

export async function verifyGoogleToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { credential } = req.body;

  // console.log("middleware body:", req.body);
  if (!credential) {
    return res.status(400).json({ error: "Missing Google credential" });
  }

  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload || !payload.email || !payload.name) {
    return res.status(401).json({ error: "Invalid Google token" });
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
    return res.status(401).json({ error: "Not authenticated" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as IUser;
    (req as any).user = decoded;
    next();
  } catch (err) {
    console.error("JWT verification failed:", err);
    return res.status(401).json({ error: "Invalid token" });
  }
}
