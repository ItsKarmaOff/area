import { Request, Response } from "express";
import { errorF } from "../utils/send";
import { Spotify } from "../schemas/triggers.schema";

export async function getSpotifyNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;

    const spotifyNode = await Spotify.findById(nodeId);

    if (!spotifyNode) {
      return res.status(404).json(errorF("Spotify node not found"));
    }

    return res.status(200).json({
      success: true,
      playlistId: spotifyNode.playlistId,
      trackUri: spotifyNode.trackUri,
    });
  } catch (error) {
    console.error("Error fetching Spotify node:", error);
    return res.status(500).json(errorF("Failed to fetch Spotify node"));
  }
}

export async function updateSpotifyNode(req: Request, res: Response) {
  try {
    const { nodeId } = req.params;
    const { playlistId, trackUri } = req.body;

    const spotifyNode = await Spotify.findById(nodeId);
    if (!spotifyNode) {
      return res.status(404).json(errorF("Spotify node not found"));
    }

    const updatedNode = await Spotify.findByIdAndUpdate(
      nodeId,
      {
        playlistId: playlistId || undefined,
        trackUri: trackUri || undefined,
      },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      node: updatedNode,
    });
  } catch (error) {
    console.error("Error updating Spotify node:", error);
    return res.status(500).json(errorF("Failed to update Spotify node"));
  }
}
