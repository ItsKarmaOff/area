import { ServiceType } from "@repo/types";
import mongoose, { Document, InferSchemaType, Types } from "mongoose";

export const AreaServiceSchema = new mongoose.Schema({
  userId: { type: Types.ObjectId, ref: "User", required: true },

  type: {
    type: String,
    enum: Object.values(ServiceType),
    required: true,
  },

  accessToken: { type: String, required: true },
  refreshToken: { type: String, default: null },
  connectedAt: { type: Date, default: Date.now },
  expiresIn: { type: Date, required: true },

  subscriptionIds: [{ key: { type: String }, value: { type: String } }],
});

export const AreaService = mongoose.model("AreaService", AreaServiceSchema);

export type IAreaSchema = InferSchemaType<typeof AreaServiceSchema>;

export type IAreaServiceDocument = IAreaSchema & Document;
