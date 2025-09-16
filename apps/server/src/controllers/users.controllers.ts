import { Request, Response } from "express";
import * as srvc from "../services/users.services";
import mongoose from "mongoose";
import { errorF } from "../utils/errors";
import { isEmailValid } from "../utils/isEmailValid";

export async function listUsers(req: Request, res: Response) {
  const users = await srvc.findAllUsers();
  res.send(users);
}

export async function usersById(req: Request, res: Response) {
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json(errorF("error", "Format ID error"));

  const user = await srvc.findUsersById(id);
  if (user == null)
    return res.status(404).json(errorF("error", "User not found"));
  res.send(user);
}

export async function usersByEmail(req: Request, res: Response) {
  const email = req.params.email;
  if (!isEmailValid(email))
    res.status(422).json(errorF("error", "Email is not valid"));

  const user = await srvc.findUsersByEmail(email);
  if (user == null) return res.status(404).json({ error: "User not found" });
  res.send(user);
}
