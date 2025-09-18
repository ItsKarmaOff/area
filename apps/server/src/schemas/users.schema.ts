import mongoose, { InferSchemaType } from "mongoose";

export const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: false },
  role: { type: String, enum: ["basic", "premium", "admin"], required: true },
  providers: {
    google: { type: String },
  },
});

export type IUserSchema = InferSchemaType<typeof UserSchema>;
