import mongoose, { UpdateQuery } from "mongoose";
import {
  IUserDocument,
  IUserSchema,
  UserSchema,
} from "../schemas/users.schema";
import { IRegister, IUser } from "@repo/types";
import { User } from "../schemas/users.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { deleteServicesByUserId } from "./areaServices.services";

// const User = mongoose.model<IUserSchema>("users", UserSchema);

export async function findAllUsers(): Promise<IUser[] | null> {
  return User.find();
}

export async function findUsersById(id: string): Promise<IUser | null> {
  return User.findById(id);
}

export async function findUsersByEmail(email: string): Promise<IUser | null> {
  return User.findOne({ email });
}

export async function createUser(body: IRegister): Promise<IUserSchema> {
  return User.create(body);
}
export async function updateUserByEmail(
  email: string,
  update: Partial<IRegister> | UpdateQuery<IRegister>
): Promise<IUser | null> {
  return User.findOneAndUpdate({ email: email }, update, { new: true });
}

export async function deleteUserByEmail(email: string): Promise<IUser | null> {
  const user = await User.findOne({ email: email });
  if (!user) return null;

  await deleteServicesByUserId(String(user._id));

  return await User.findOneAndDelete({ email: email });
}
