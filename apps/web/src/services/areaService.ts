import { IAreaService } from "@repo/types";
import { fetchJSON, Methods } from "./fetch";

export class areaServices {
  static async getServicesByUserId(id: string): Promise<IAreaService[]> {
    const res = await fetchJSON<IAreaService[]>({
      method: Methods.GET,
      path: `/services/${id}/user`,
      token: "",
    });
    return res;
  }

  static async deleteServiceById(id: string): Promise<IAreaService[]> {
    const res = await fetchJSON<IAreaService[]>({
      method: Methods.DELETE,
      path: `/services/${id}`,
      token: "",
    });
    return res;
  }

  static async getServiceInformations(provider: string): Promise<any> {
    const res = await fetchJSON<any>({
      method: Methods.GET,
      path: `/services/${provider}/info`,
      token: "",
    });
    return res;
  }
}
