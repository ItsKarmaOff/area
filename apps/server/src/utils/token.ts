import jwt, { JwtPayload } from "jsonwebtoken";
import { IUser } from "@repo/types";
import { cp } from "fs";

export function generateAccessToken(
  content: Omit<IUser, "_id" | "password">
): string | undefined {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) return;
  return jwt.sign(content, JWT_SECRET, {
    expiresIn: "45m",
  });
}

export function generateRefreshToken(content: string): string | undefined {
  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) return;
  return jwt.sign(content, JWT_SECRET, {
    expiresIn: "45m",
  });
}

export function decodeToken(token: string): string | null | JwtPayload {
  return jwt.decode(token);
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) return null;

    const decoded = jwt.verify(token, JWT_SECRET);

    if (typeof decoded === "string") return null;

    return decoded as JwtPayload;
  } catch (error) {
    return null;
  }
}
