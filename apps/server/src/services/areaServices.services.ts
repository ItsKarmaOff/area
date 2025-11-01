import { IAreaService } from "@repo/types";
import {
  AreaService,
  IAreaServiceDocument,
} from "../schemas/areaServices.schema";
import { User } from "../schemas/users.schema";
import { getServiceInformations } from "../controllers/areaServices.controllers";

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
  const service = await AreaService.findById(id);

  if (service) {
    await User.findByIdAndUpdate(service.userId, {
      $pull: { services: service._id },
    });
  }
  return AreaService.findByIdAndDelete(id);
}

export async function deleteServicesByUserId(
  id: string
): Promise<{ deletedCount?: number }> {
  return AreaService.deleteMany({ userId: id });
}

let refreshTokenLoopInterval: NodeJS.Timeout | undefined;

export async function refreshAllServicesTokens() {
  const services = await findAllServices();
  if (!services) return;
  for (const service of services) {
    //console.log(`Refreshing token for service ID: ${service._id}`);
    try {
      await getServiceInformations(service);
    } catch (err) {
      console.error(
        `Error refreshing token for service ${service.type} with ID ${service._id}:`,
        err
      );
    }
  }
}

export function refreshTokenLoop() {
  console.log("Starting token refresh loop...");

  refreshAllServicesTokens();

  refreshTokenLoopInterval = setInterval(refreshAllServicesTokens, 3600000);
}

export function stopRefreshTokenLoop() {
  if (refreshTokenLoopInterval) {
    clearInterval(refreshTokenLoopInterval);
    console.log("Stopped token refresh loop.");
  }
}
