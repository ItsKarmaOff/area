import { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";
import { errorsF } from "../utils/send";

export function sendErrors(req: Request, res: Response, next: NextFunction) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) return res.status(400).json(errorsF(errors.array()));

  next();
}
