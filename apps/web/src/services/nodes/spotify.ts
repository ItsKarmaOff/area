import { fetchJSON, Methods } from "../fetch";

export class spotifyServices {
  /**
   * Get stored node configuration for NewSpotifySavedTrack trigger
   */
  static async getSpotifySavedTrackNode(nodeId: string) {
    return fetchJSON<{ success: boolean }>({
      path: `/services/spotify_api/node/${nodeId}`,
      method: Methods.GET,
      token: "",
    });
  }

  /**
   * Update stored node configuration for NewSpotifySavedTrack trigger
   * (Currently no configuration needed for this trigger)
   */
  static async updateSpotifySavedTrackNode(nodeId: string, node: object) {
    return fetchJSON({
      path: `/services/spotify_api/node/${nodeId}`,
      method: Methods.PUT,
      token: "",
      body: node,
    });
  }

  /**
   * Get stored node configuration for AddSpotifyTrackToPlaylist action
   */
  static async getSpotifyPlaylistNode(nodeId: string) {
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

  /**
   * Update stored node configuration for AddSpotifyTrackToPlaylist action
   */
  static async updateSpotifyPlaylistNode(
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
