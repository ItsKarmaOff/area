import { fetchJSON, Methods } from "./fetch";

export class microsoftServices {
  static async subscribeToOutlook(serviceId: string) {
    const res = await fetchJSON<any>({
      path: `/services/microsoft_api/${serviceId}/subscribe_to_outlook`,
      method: Methods.GET,
      token: "",
    });
    return res;
  }
}
