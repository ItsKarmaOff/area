import { fetchJSON, Methods } from "../fetch";

export class spotifyServices {
  static async getSpotifyNode(nodeId: string) {
    return fetchJSON<{
      success: boolean;
      playlistId?: string;
      trackUri?: string;
    }>({
      path: `/services/spotify_api/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
  }

  static async updateSpotifyNode(
    nodeId: string,
    node: { playlistId?: string; trackUri?: string }
  ) {
    return fetchJSON({
      path: `/services/spotify_api/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: node,
    });
  }
}
