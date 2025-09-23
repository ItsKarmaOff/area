import { UpdateQuery } from "mongoose";
import { IRegister, IUser } from "@repo/types";
import { User } from "../schemas/users.schema";
import { deleteServicesByUserId } from "./areaServices.services";

export async function findAllUsers(): Promise<IUser[] | null> {
  return User.find();
}

export async function findUsersById(id: string): Promise<IUser | null> {
  return User.findById(id);
}

export async function findUsersByEmail(email: string): Promise<IUser | null> {
  return User.findOne({ email });
}

export async function createUser(body: IRegister): Promise<IUser> {
  const result = await User.create(body);
  return result.toObject();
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
