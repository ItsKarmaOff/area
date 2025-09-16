import mongoose from "mongoose";
import { IUserSchema, UserSchema } from "../schemas/users.schema";
import { IRegister } from "@repo/types";

const User = mongoose.model<IUserSchema>("users", UserSchema);

export async function findAllUsers() {
  return User.find();
}

export async function findUsersById(id: string) {
  return User.findById(id);
}

export async function findUsersByEmail(email: string) {
  return User.findOne({ email });
}

export async function createUser(body: IRegister) {
  return User.create(body);
}
