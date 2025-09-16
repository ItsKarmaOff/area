import { Request, Response } from "express";
import * as srvc from "../services/users.services";
import mongoose from "mongoose";

export async function listUsers(req: Request, res: Response) {
  const users = await srvc.findAllUsers();
  res.send(users);
}

export async function usersById(req: Request, res: Response) {
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id))
    return res.status(400).json({ error: "Invalid ID format" });

  const user = await srvc.findUsersById(id);
  if (user == null) return res.status(404).json({ error: "User not found" });
  res.send(user);
}
