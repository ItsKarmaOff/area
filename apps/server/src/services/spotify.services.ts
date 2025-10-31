import { FlowType, INodeSpotify } from "@repo/types";
import { Flow } from "../schemas/flows.schema";
import { AreaService } from "../schemas/areaServices.schema";
import { ServiceType } from "@repo/types";
import { executeFlowFromTrigger } from "./flows.services";
import { POLL_INTERVAL } from "@repo/actions";
import { Types } from "mongoose";
import { User } from "../schemas/users.schema";
import { Spotify } from "../schemas/triggers.schema";

const userLastTrackIds = new Map<string, Set<string>>();

export async function addTrackToPlaylist({
  playlistId,
  trackUri,
  accessToken,
}: {
  playlistId: string;
  trackUri: string;
  accessToken: string;
}) {
    const response = await fetch(
      `https://api.spotify.com/v1/playlists/${playlistId}/tracks`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          uris: [trackUri],
        }),
      }
    );

    if (!response.ok) {
        // Si la réponse est du json avec un message d'erreur, on peut le parser pour plus de détails
        let errorData = null;
        try {
            errorData = await response.json();
        } catch {
            throw new Error(`Failed to add track to playlist: ${response}`);
        }
        throw new Error(`Failed to add track to playlist: ${errorData?.error?.message}`);
    }

    return { success: true };
}

async function fetchSavedTracks(accessToken: string, limit = 20) {
  try {
    const response = await fetch(
      `https://api.spotify.com/v1/me/tracks?limit=${limit}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
        // Si la réponse est du json avec un message d'erreur, on peut le parser pour plus de détails
        let errorData = null;
        try {
            errorData = await response.json();
            console.log("Edata", errorData);
            console.log("EdataMess", errorData?.error?.message);
        } catch {
            throw new Error(`Failed to fetch saved tracks: ${response}`);
        }
        throw new Error(`Failed to fetch saved tracks: ${errorData?.error?.message}`);
    }

    const data = await response.json();
    return data.items || [];
  } catch (error) {
    console.log(error);
    return [];
  }
}

export async function pollSpotifySavedTracks() {
  try {
    const flows = await Flow.find({
      "nodes.type": FlowType.newSpotifySavedTrack,
      isActive: true,
    });

    if (flows.length === 0) return;

    for (const flow of flows) {
      const triggerNodes = flow.nodes.filter(
        (node) => node.type === FlowType.newSpotifySavedTrack
      );

      if (triggerNodes.length === 0) continue;

      const user = await User.findOne({ email: flow.email });
      if (!user) continue;

      const spotifyService = await AreaService.findOne({
        userId: user._id,
        type: ServiceType.spotify,
      });

      if (!spotifyService || !spotifyService.accessToken) continue;

      const savedTracks = await fetchSavedTracks(spotifyService.accessToken);
      const userKey = flow.email;

      if (!userLastTrackIds.has(userKey)) {
        userLastTrackIds.set(
          userKey,
          new Set(
            savedTracks.map((item: { track: { id: string } }) => item.track.id)
          )
        );
        continue;
      }

      const previousTrackIds = userLastTrackIds.get(userKey)!;
      const newTracks = savedTracks.filter(
        (item: { track: { id: string } }) =>
          !previousTrackIds.has(item.track.id)
      );
      if (newTracks.length > 0) {
        console.log(
          `Found ${newTracks.length} new saved track(s) for user ${flow.email}`
        );

        for (const newTrack of newTracks) {
          const track = newTrack.track;
          const variables = {
            triggered_at: new Date().toISOString(),
            track_name: track.name,
            track_artist: track.artists[0]?.name || "Unknown",
            track_uri: track.uri,
            track_id: track.id,
          };

          for (const triggerNode of triggerNodes) {
            const spotifyNodeConfig = await Spotify.findById(
              triggerNode.nodeId
            );

            const node: INodeSpotify = {
              _id: spotifyNodeConfig?._id || new Types.ObjectId(),
              flowId: spotifyNodeConfig?.flowId || new Types.ObjectId(),
              email: spotifyNodeConfig?.email || flow.email,
              playlistId: spotifyNodeConfig?.playlistId,
              trackUri: spotifyNodeConfig?.trackUri,
            };
            await executeFlowFromTrigger(
              FlowType.newSpotifySavedTrack,
              node,
              variables
            );
          }

          previousTrackIds.add(track.id);
        }
      }

      userLastTrackIds.set(userKey, previousTrackIds);
    }
  } catch (error) {
    console.error("Error in pollSpotifySavedTracks:", error);
  }
}

let spotifyPollingInterval: NodeJS.Timeout | undefined;

export function startSpotifyPolling() {
  console.log("Starting Spotify polling service...");

  pollSpotifySavedTracks();

  spotifyPollingInterval = setInterval(pollSpotifySavedTracks, POLL_INTERVAL);
}

export function stopSpotifyPolling() {
  if (spotifyPollingInterval) {
    clearInterval(spotifyPollingInterval);
    spotifyPollingInterval = undefined;
    console.log("Spotify polling service stopped");
  }
}
