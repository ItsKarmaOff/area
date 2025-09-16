import { IUser } from "@repo/types";
import mongoose, { InferSchemaType, Model } from "mongoose";

interface IUserDocument extends IUser, Document {}

export const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["basic", "premium", "admin"], required: true },
});

export type IUserSchema = InferSchemaType<typeof UserSchema>;
