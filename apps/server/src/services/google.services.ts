import { IAreaService } from "@repo/types";
import {
  AreaService,
  IAreaServiceDocument,
} from "../schemas/areaServices.schema";

export async function sendEmail(
  body: Partial<IAreaService>
): Promise<IAreaServiceDocument | null> {
  return await AreaService.create(body);
}
