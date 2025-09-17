import { IAreaService } from "@repo/types";
import { AreaService, IAreaSchema, IAreaServiceDocument } from "../schemas/areaServices.schema";

export async function findAllServices(): Promise<IAreaService[] | null> {
  return AreaService.find();
}

export async function findServiceById(
  id: string
): Promise<IAreaService | null> {
  return AreaService.findById(id);
}

export async function findServicesByUserId(
  id: string
): Promise<IAreaService[] | null> {
  return AreaService.find({ userId: id });
}

export async function createService(
  body: Partial<IAreaService>
): Promise<IAreaServiceDocument | null> {
  return await AreaService.create(body);
}

export async function updateServiceById(
  id: string,
  params: Partial<IAreaService>
): Promise<IAreaService | null> {
  return AreaService.findByIdAndUpdate(id, params, { new: true });
}

export async function deleteServiceById(
  id: string
): Promise<IAreaService | null> {
  return AreaService.findByIdAndDelete(id);
}

export async function deleteServicesByUserId(id: string): Promise<{ deletedCount?: number }> {
  return AreaService.deleteMany({userId: id});
}
