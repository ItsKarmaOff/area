import mongoose from "mongoose";
import { IUserModel, UserSchema } from "../schemas/users.schema";

const User = mongoose.model<IUserModel>("users", UserSchema);

export async function findAllUsers() {
  return User.find();
}

export async function findUsersById(id: string) {
  return User.findById(id);
}

export async function findUsersByEmail(email: string) {
  return User.findOne({ email });
}
