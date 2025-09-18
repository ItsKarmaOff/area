import { Request, Response } from "express";
import * as u_srvc from "../services/users.services";
import { errorF, errorsF, returnFToken } from "../utils/send";
import { IRegister, ILogin, IProviders, UserRole } from "@repo/types";
import bcrypt from "bcrypt";
import { generateAccessToken } from "../utils/token";
import { verifyEmail } from "../utils/isEmailValid";
import mongoose from "mongoose";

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
    _id: (user as any)._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    services: Array.isArray(user.services)
        ? user.services.map((s: any) =>
            s instanceof mongoose.Types.ObjectId ? s.toString() : s._id?.toString() || ''
          )
        : [],
  });
  if (!token) return res.status(422).json(errorF("An error occurred"));
  res.send(returnFToken("User connected", token));
}

export async function register(req: Request, res: Response) {
  const body: IRegister = req.body;

  const user = await u_srvc.findUsersByEmail(body.email);
  if (user) return res.status(409).json(errorF("User already exist"));
  if (!body.password) return res.status(400).json(errorF("No password"));

  const saltRounds = 10;
  body.password = await new Promise<string>((resolve, reject) => {
    bcrypt.hash(body.password!, saltRounds, (err, hash) => {
      if (err) return res.status(500).json(errorF("Internal server error"));
      resolve(hash);
    });
  });
  const newUser = await u_srvc.createUser(body);
  res.status(201).send(newUser);
}

export async function loginGoogle(req: Request, res: Response) {
  const email = req.params.email;
  await verifyEmail(email, res);

  const body: IProviders = req.body;

  const user = await u_srvc.findUsersByEmail(email);
  if (!user) {
    const newUserBody: IRegister = {
      name: body.name,
      email: email,
      role: "basic",
    };
    const newUser = await u_srvc.createUser(newUserBody);
    const token = generateAccessToken({
      _id: (newUser as any)._id ? (newUser as any)._id.toString() : '',
      email: newUser.email as string,
      name: newUser.name as string,
      role: (newUser.role as UserRole) ?? UserRole.basic,
      services: Array.isArray(newUser.services)
        ? newUser.services.map((s: any) =>
            s instanceof mongoose.Types.ObjectId ? s.toString() : s._id?.toString() || ''
          )
        : [],
    });
    if (!token) return res.status(422).json(errorF("An error occurred"));
    await u_srvc.updateUserByEmail(email, {
      providers: { google: body.credential },
    });
    return res
      .status(201)
      .send(returnFToken("User connected with google", token));
  }

  await u_srvc.updateUserByEmail(email, {
    providers: { google: body.credential },
  });
  const token = generateAccessToken({
    _id: (user as any)._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    services: Array.isArray(user.services)
        ? user.services.map((s: any) =>
            s instanceof mongoose.Types.ObjectId ? s.toString() : s._id?.toString() || ''
          )
        : [],
  });
  if (!token) return res.status(422).json(errorF("An error occurred"));
  res.send(returnFToken("User connected with google", token));
}
