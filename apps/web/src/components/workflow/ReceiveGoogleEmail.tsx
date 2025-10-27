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
import { ServiceType, INodeExecutionError } from "@repo/types";
import { useState } from "react";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

// eslint-disable-next-line no-empty-pattern
export function ReceiveGoogleEmail({
  data: nodeData,
}: React.ComponentProps<"div"> & {
  data: {
    nodeId: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const { user, isAuthenticated } = useAuth();
  const [googleInfo, setGoogleInfo] = useState<{ email: string } | null>(null);

  const { data } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const handleDialogOpenChange = async (open: boolean) => {
    if (open && !googleInfo) {
      try {
        const res = await areaServices.getServiceInformations("google");
        console.log("Google info:", res);
        setGoogleInfo(res as { email: string });
      } catch (error) {
        toast.error("Failed to fetch Google info");
      }
    }
  };

  return (
    <div>
      <Dialog onOpenChange={handleDialogOpenChange}>
        <NodeErrorWrapper
          nodeId={nodeData.nodeId}
          error={nodeData.lastExecutionError}
          onErrorClick={nodeData.onErrorClick}
        >
          <div className="border border-red-300 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
            <DialogTrigger className="text-sm font-medium text-gray-700 hover:text-red-600">
              Gmail received
            </DialogTrigger>
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-red-500"
            />
            <Handle
              type="target"
              position={Position.Bottom}
              className="w-3 h-3 bg-gray-400"
            />
          </div>
        </NodeErrorWrapper>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Gmail - Email received</DialogTitle>
            <DialogDescription>
              Triggered when an email is received in your Gmail inbox.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {data && data.some((s) => s.type === ServiceType.google) ? (
              <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-700">
                    Google Account Connected
                  </span>
                </div>
                {googleInfo ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Email:</span>
                      <span className="text-sm font-mono bg-white px-2 py-1 rounded border">
                        {googleInfo.email || "Not available"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full"></div>
                    <span className="text-sm text-gray-600">
                      Loading account information...
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 border rounded-lg bg-amber-50 border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span className="text-sm font-medium text-amber-700">
                    Google Account Required
                  </span>
                </div>
                <p className="text-sm text-amber-600 mb-3">
                  To use this trigger, you need to connect your Google account
                  first.
                </p>
                <Button
                  size="sm"
                  className="bg-red-600 hover:bg-red-700"
                  onClick={async () => {
                    try {
                      const resp = await fetchJSON({
                        method: Methods.POST,
                        path: "/services/google/url",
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
                  Connect Google Account
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
