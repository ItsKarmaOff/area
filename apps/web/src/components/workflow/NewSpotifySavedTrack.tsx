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
import { useAuth } from "@/context/auth/auth";
import { areaServices } from "@/services/areaService";
import { useQuery } from "@tanstack/react-query";
import { ServiceType } from "@repo/types";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";

// eslint-disable-next-line no-empty-pattern
export function NewSpotifySavedTrack({}: React.ComponentProps<"div"> & {
  data: { nodeId: string };
}) {
  const { user, isAuthenticated } = useAuth();

  const { data } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  return (
    <div>
      <Dialog>
        <div className="border border-green-500 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
          <DialogTrigger className="text-sm font-medium text-gray-700 hover:text-green-600">
            Spotify track saved
          </DialogTrigger>
          <Handle
            type="source"
            position={Position.Right}
            className="w-3 h-3 bg-green-500"
          />
          <Handle
            type="target"
            position={Position.Bottom}
            className="w-3 h-3 bg-gray-400"
          />
        </div>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Spotify - New saved track</DialogTitle>
            <DialogDescription>
              Triggered when you save a new track to your Spotify library.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {data && data.some((s) => s.type === ServiceType.spotify) ? (
              <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-700">
                    Spotify Account Connected
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  This trigger will activate when you save a new track to your
                  library.
                </p>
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
                  To use this trigger, you need to connect your Spotify account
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
