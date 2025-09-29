import type { RequestHandler, Request, Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../types/express";

export function withAuth(
  handler: (
    req: AuthenticatedRequest,
    res: Response,
    next?: NextFunction
  ) => Promise<unknown> | unknown
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = handler(req as AuthenticatedRequest, res, next);
      // support async handlers
      if (result && typeof (result as Promise<unknown>).then === "function") {
        (result as Promise<unknown>).catch(next);
      }
    } catch (err) {
      next(err);
    }
  };
}

export {};
