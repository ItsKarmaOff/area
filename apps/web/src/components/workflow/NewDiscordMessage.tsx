import { useAuth } from "@/context/auth/auth";
import { areaServices } from "@/services/areaService";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogHeader,
  DialogDescription,
} from "../ui/dialog";
import { Handle, Position } from "@xyflow/react";
import { Button } from "../ui/button";
import { ServiceType, INodeExecutionError } from "@repo/types";
import { useState } from "react";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

function NewDiscordMessage({
  data: nodeData,
}: {
  data?: {
    nodeId?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const { user, isAuthenticated } = useAuth();
  const [discordInfo, setDiscordInfo] = useState<{ username: string } | null>(
    null
  ); // @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ...

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const handleDialogOpenChange = async (open: boolean) => {
    if (open && !discordInfo) {
      try {
        const res = await areaServices.getServiceInformations("discord");
        setDiscordInfo(res as { username: string }); // @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ...
      } catch (error) {
        toast.error("Failed to fetch Discord info");
      }
    }
  };

  const handleSubscribe = async () => {
    if (!servicesData) return;
    const srv = servicesData.find((serv) => serv.type === ServiceType.discord);
    if (!srv) return;

    try {
      await fetchJSON({
        method: Methods.GET,
        path: `/services/discord_api/${srv._id}/subscribe`,
        token: "",
      });
      toast.success("Subscribed to Discord events!");
    } catch (err) {
      toast.error("Failed to subscribe to Discord events");
    }
  };

  return (
    <div>
      <Dialog onOpenChange={handleDialogOpenChange}>
        <NodeErrorWrapper
          nodeId={nodeData?.nodeId}
          error={nodeData?.lastExecutionError}
          onErrorClick={nodeData?.onErrorClick}
        >
          <div className="border-2 border-purple-500 rounded-lg p-4 bg-purple-50 shadow-sm hover:shadow-md transition-shadow">
            <DialogTrigger className="text-sm font-medium">
              Discord message received
            </DialogTrigger>
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-purple-500"
            />
          </div>
        </NodeErrorWrapper>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Discord - Message received</DialogTitle>
            <DialogDescription>
              Triggered when a message is posted in a Discord channel.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {servicesData &&
            servicesData.some((s) => s.type === ServiceType.discord) ? (
              <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-700">
                    Discord Account Connected
                  </span>
                </div>
                {discordInfo ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Username:</span>
                      <span className="text-sm font-mono bg-white px-2 py-1 rounded border">
                        {discordInfo.username || "Not available"}{" "}
                        {/* @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ... */}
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
                <Button
                  size="sm"
                  className="mt-3 bg-purple-600 hover:bg-purple-700"
                  onClick={handleSubscribe}
                >
                  Subscribe to Events
                </Button>
              </div>
            ) : (
              <div className="p-4 border rounded-lg bg-amber-50 border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <span className="text-sm font-medium text-amber-700">
                    Discord Account Required
                  </span>
                </div>
                <p className="text-sm text-amber-600 mb-3">
                  To use this trigger, you need to connect your Discord account
                  first.
                </p>
                <Button
                  size="sm"
                  className="bg-purple-600 hover:bg-purple-700"
                  onClick={async () => {
                    try {
                      const resp = await fetchJSON({
                        method: Methods.POST,
                        path: "/services/discord/url",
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
                  Connect Discord Account
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default NewDiscordMessage;
