import jwt from "jsonwebtoken";
import { IUser } from "@repo/types";

export function generateAccessToken(
  content: Omit<IUser, "_id" | "password">
): string | undefined {
  const JWT_SECRET = process.env.JWT_SECRET;
  console.log("JWT_SECRET: ", JWT_SECRET);
  if (!JWT_SECRET) return;
  console.log("process.env.JWT_SECRET: ", JWT_SECRET);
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
