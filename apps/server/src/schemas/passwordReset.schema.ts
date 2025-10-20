import mongoose, { InferSchemaType, model, Types } from "mongoose";

export const PasswordResetSchema = new mongoose.Schema({
  userId: { type: Types.ObjectId, ref: "User", required: true },
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  used: { type: Boolean, default: false },
});

PasswordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 86400 });

export const PasswordReset = model("PasswordReset", PasswordResetSchema);

export type IPasswordResetSchema = InferSchemaType<typeof PasswordResetSchema>;

export type IPasswordResetDocument = IPasswordResetSchema & Document;
