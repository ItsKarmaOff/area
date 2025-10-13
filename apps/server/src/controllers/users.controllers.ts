import { Request, Response } from "express";
import * as srvc from "../services/users.services";
import mongoose from "mongoose";
import { errorF } from "../utils/send";
import { isEmailValid } from "../utils/isEmailValid";
import { IUser } from "@repo/types";
import bcrypt from "bcrypt";

export async function listUsers(req: Request, res: Response) {
  const users = await srvc.findAllUsers();
  res.send(users);
}

export async function usersById(req: Request, res: Response) {
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("Format ID error"));

  const user = await srvc.findUsersById(id);
  if (user == null) return res.status(404).json(errorF("User not found"));
  res.send(user);
}

export async function usersByEmail(req: Request, res: Response) {
  try {
    const email = req.params.email;

    if (!isEmailValid(email))
      return res.status(400).json(errorF("Email is not valid"));

    const user = await srvc.findUsersByEmail(email);
    if (user == null)
      return res.status(404).json(errorF("User not found"));
    return res.json(user);
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function updateUsersByEmail(req: Request, res: Response) {
  try {
    const email = req.params.email;
    const body: Partial<IUser> = req.body;

    if (!isEmailValid(email))
      return res.status(400).json(errorF("Email is not valid"));

    const user = await srvc.findUsersByEmail(email);
    if (user == null) return res.status(404).json(errorF("User not found"));

    if (body.password && body.password.length > 0) {
      if (body.password.length < 6)
        return res.status(400).json(errorF("Minimum password length 6"));
      const saltRounds = 10;
      body.password = await new Promise<string>((resolve) => {
        bcrypt.hash(body.password!, saltRounds, (err, hash) => {
          if (err) return res.status(500).json(errorF("Internal server error"));
          resolve(hash);
        });
      });
    }

    await srvc.updateUserByEmail(user.email, body);
    const userUpdated = await srvc.findUsersByEmail(email);

    res.send(userUpdated);
  } catch (err) {
    return res.status(500).json(errorF("Server error: " + err));
  }
}

export async function deleteUsersByEmail(req: Request, res: Response) {
  const email = req.params.email;

  if (!isEmailValid(email))
    return res.status(400).json(errorF("Email is not valid"));

  const user = await srvc.findUsersByEmail(email);
  if (user == null) return res.status(404).json(errorF("User not found"));

  await srvc.deleteUserByEmail(user.email);

  res.status(204).send({ status: "ok", message: "User deleted" });
}
