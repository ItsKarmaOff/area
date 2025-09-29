import { IAreaService } from "@repo/types";
import {
  AreaService,
  IAreaServiceDocument,
} from "../schemas/areaServices.schema";
import nodemailer from "nodemailer";

export async function sendEmail(
  body: Partial<IAreaService>
): Promise<IAreaServiceDocument | null> {
  return await AreaService.create(body);
}
