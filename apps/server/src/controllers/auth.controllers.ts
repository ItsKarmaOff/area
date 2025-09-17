import { Request, Response } from "express";
import * as u_srvc from "../services/users.services";
import { errorF, errorsF, returnFToken } from "../utils/send";
import { IRegister, ILogin } from "@repo/types";
import { validationResult } from "express-validator";
import bcrypt from "bcrypt";
import { generateAccessToken } from "../utils/token";

export async function login(req: Request, res: Response) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) return res.status(400).json(errorsF(errors.array()));

  const body: ILogin = req.body;

  const user = await u_srvc.findUsersByEmail(body.email);
  if (!user) return res.status(404).json(errorF("Email not found"));
  if (!(await bcrypt.compare(body.password, user.password)))
    return res.status(401).json(errorF("Wrong password"));
  const token = generateAccessToken({
    email: user.email,
    name: user.name,
    role: user.role,
  });
  if (!token) return res.status(422).json(errorF("An error occurred"));
  res.send(returnFToken("User connected", token));
}

export async function register(req: Request, res: Response) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) return res.status(400).json(errorsF(errors.array()));

  const body: IRegister = req.body;

  const user = await u_srvc.findUsersByEmail(body.email);
  if (user) return res.status(409).json(errorF("User already exist"));

  const saltRounds = 10;
  body.password = await new Promise<string>((resolve, reject) => {
    bcrypt.hash(body.password, saltRounds, (err, hash) => {
      if (err) return res.status(500).json(errorF("Internal server error"));
      resolve(hash);
    });
  });
  const newUser = await u_srvc.createUser(body);
  res.status(201).send(newUser);
}
