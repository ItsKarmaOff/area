import { INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { Label } from "@radix-ui/react-label";
import { Input } from "../ui/input";
import { spotifyServices } from "@/services/nodes/spotify";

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
      throw new Error("Please provide a playlist ID");
    }
    await spotifyServices.updateSpotifyPlaylistNode(props.data.nodeId!, {
      playlistId,
      trackUri,
    });
  };

  useEffect(() => {
    spotifyServices.getSpotifyPlaylistNode(props.data.nodeId!).then((res) => {
      setPlaylistId(res.playlistId || "");
      setTrackUri(res.trackUri || "");
    });
  }, [props.data.nodeId]);

  if (!action) {
    return <></>;
  }

  return (
    <>
      <AreaNode
        action={action}
        node={props.data}
        borderColor="border-green-500"
        hoverTextColor="hover:text-green-500"
        subtitle={`Playlist: ${playlistId || "not set"}`}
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
            Find the playlist ID in the Spotify URL
          </p>
        </div>
      </AreaNode>
    </>
  );
}

export default AddSpotifyTrackToPlaylist;
