import { fetchJSON, Methods } from './fetch';

export class slackServices {
  static async subscribe(serviceId: string) {
    const res = await fetchJSON<unknown>({
      // @TEMP -> Type IsubscribeResponse
      path: `/services/slack/${serviceId}/subscribe`,
      method: Methods.GET,
      token: '',
    });
    return res;
  }
}
