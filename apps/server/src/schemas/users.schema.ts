import { UserRole } from "@repo/types";
import mongoose, { InferSchemaType, Model, Types } from "mongoose";

export const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: false },
  role: {
    type: String,
    enum: Object.values(UserRole),
    required: true,
    default: Object.values(UserRole)[0],
  },
  services: [{ type: Types.ObjectId, ref: "AreaService" }],
  providers: {
    google: { type: String },
  },
});

export const User = mongoose.model("User", UserSchema);

export type IUserSchema = InferSchemaType<typeof UserSchema>;

export type IUserDocument = IUserSchema & Document;

