import { Handle, Position } from "@xyflow/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useAuth } from "@/context/auth/auth";
import { areaServices } from "@/services/areaService";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ServiceType } from "@repo/types";
import { useState, useEffect } from "react";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";

export function AddSpotifyTrackToPlaylist({
  data,
}: React.ComponentProps<"div"> & {
  data: { nodeId: string };
}) {
  const { user, isAuthenticated } = useAuth();
  const [playlistId, setPlaylistId] = useState("");
  const [trackUri, setTrackUri] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  console.log("nodeid: ", data.nodeId);
  const { data: services } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!data.nodeId) return;

    fetch(
      `${import.meta.env.VITE_SERVER_URL}/services/spotify_api/node/${data.nodeId}`,
      {
        credentials: "include",
      }
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setPlaylistId(data.playlistId || "");
          setTrackUri(data.trackUri || "");
        }
      })
      .catch((err) => console.error("Error loading node:", err));
  }, [data.nodeId]);

  const { data: nodeData } = useQuery({
    queryKey: ["spotifyNode", data.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/spotify_api/node/${data.nodeId}`,
        token: "",
      });
    },
    enabled: !!data.nodeId && isOpen,
  });
  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/spotify_api/node/${data.nodeId}`,
        token: "",
        body: { playlistId, trackUri },
      });
    },
    onSuccess: () => {
      toast.success("Configuration saved!");
      setIsOpen(false);
    },
    onError: (error: Error) => {
      toast.error("Failed to save: " + error.message);
    },
  });

  const handleSave = async () => {
    if (!playlistId) {
      toast.error("Please provide a playlist ID");
      return;
    }
    saveMutation.mutate();
  };
  console.log("nodeData: ", nodeData);
  useEffect(() => {
    if (nodeData) {
      setPlaylistId(nodeData.playlistId || "");
      setTrackUri(nodeData.trackUri || "");
    }
  }, [nodeData]);

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <div className="border border-green-500 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
          <DialogTrigger className="text-sm font-medium text-gray-700 hover:text-green-600">
            Add to Spotify playlist
          </DialogTrigger>
          <Handle
            type="target"
            position={Position.Left}
            className="w-3 h-3 bg-green-500"
          />
        </div>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Spotify - Add track to playlist</DialogTitle>
            <DialogDescription>
              Add a track to a specified Spotify playlist.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {services &&
            services.some((s) => s.type === ServiceType.spotify) ? (
              <div className="space-y-4">
                <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-green-700">
                      Spotify Account Connected
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="playlistId">Playlist ID</Label>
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

                <div className="space-y-2">
                  <Label htmlFor="trackUri">Track URI (optional)</Label>
                  <Input
                    id="trackUri"
                    placeholder="spotify:track:... or use {'{track_uri}'}"
                    value={trackUri}
                    onChange={(e) => setTrackUri(e.target.value)}
                  />
                  <p className="text-xs text-gray-500">
                    Leave empty to use the track from the trigger
                  </p>
                </div>

                <Button onClick={handleSave} className="w-full">
                  Save Configuration
                </Button>
              </div>
            ) : (
              <div className="p-4 border rounded-lg bg-amber-50 border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span className="text-sm font-medium text-amber-700">
                    Spotify Account Required
                  </span>
                </div>
                <p className="text-sm text-amber-600 mb-3">
                  To use this action, you need to connect your Spotify account
                  first.
                </p>
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-700"
                  onClick={async () => {
                    try {
                      const resp = await fetchJSON({
                        method: Methods.POST,
                        path: "/services/spotify/url",
                        token: "",
                      });
                      const { url } = resp;
                      window.open(url);
                    } catch (error) {
                      toast.error(
                        "Failed to connect service: " + (error as Error).message
                      );
                    }
                  }}
                >
                  Connect Spotify Account
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
