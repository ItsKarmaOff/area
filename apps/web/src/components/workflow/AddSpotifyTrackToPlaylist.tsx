import { INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { Label } from "@radix-ui/react-label";
import { spotifyServices } from "@/services/nodes/spotify";
import { Input } from "@/components/ui/input";

export function AddSpotifyTrackToPlaylist({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    flowId?: string;
    nodeId: string;
    type: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const action = actions.find((act) => act.id === props.data.type);
  const [playlistId, setPlaylistId] = useState("");
  const [trackUri, setTrackUri] = useState("");

  const handleSave = async () => {
    if (!playlistId) {
      throw new Error("please enter a Spotify playlist ID.");
    }
    await spotifyServices.updateSpotifyNode(props.data.nodeId!, {
      playlistId,
      trackUri,
    });
  };

  useEffect(() => {
    spotifyServices.getSpotifyNode(props.data.nodeId!).then((res) => {
      setPlaylistId(res.playlistId || "");
      setTrackUri(res.trackUri || "");
    });
  }, [spotifyServices]);

  if (!action) {
    return <></>;
  }

  return (
    <>
      <AreaNode
        action={action}
        node={props.data}
        //backgroundColor="bg-orange-50"
        borderColor="border-green-500"
        hoverTextColor="hover:text-green-500"
        subtitle={`Playlist ID: ${playlistId || "Not set"}
        Track URI: ${trackUri || "Not set"}
        `}
        savingFunction={handleSave}
      >
        <div className="grid gap-2">
          <Label htmlFor="playlistId" className="text-sm font-medium">
            Playlist ID
          </Label>
          <Input
            id="playlistId"
            placeholder="37i9dQZF1DXcBWIGoYBM5M"
            value={playlistId}
            onChange={(e) => setPlaylistId(e.target.value)}
          />
          <p className="text-xs text-gray-500">
            Find the playlist ID in the Spotify URL.
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="trackUri" className="text-sm font-medium">
            Track URI (optional)
          </Label>
          <Input
            id="trackUri"
            placeholder="spotify:track:... or use {'{track_uri}'}"
            value={trackUri}
            onChange={(e) => setTrackUri(e.target.value)}
          />
          <p className="text-xs text-gray-500">
            Leave empty to use the track from the trigger.
          </p>
        </div>
      </AreaNode>
    </>
  );
}

export default AddSpotifyTrackToPlaylist;
