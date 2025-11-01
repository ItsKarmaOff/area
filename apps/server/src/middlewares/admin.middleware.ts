import { UserRole } from "@repo/types";
import { NextFunction, Response } from "express";
import { errorF } from "../utils/send";
import { AuthenticatedRequest } from "../types/express";

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const user = req.user;

  if (!user) {
    return res.status(401).json(errorF("Not authenticated"));
  }

  if (user.role !== UserRole.admin) {
    return res.status(403).json(errorF("Access denied. Admin role required."));
  }

  next();
}
