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
import { useEffect, useState } from "react";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";
import { microsoftServices } from "@/services/microsoft";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

function NewOutlookMailReceived({
  data: nodeData,
}: {
  data?: {
    nodeId?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const { user, isAuthenticated } = useAuth();
  const { data } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });
  const [msUser, setMsUser] = useState<{
    mail: string;
    userPrincipalName: string;
    displayName: string;
  } | null>(null); // @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ...

  useEffect(() => {
    async function subscribe() {
      if (!data) return;
      const srv = data.find((serv) => serv.type === ServiceType.microsoft);
      if (!srv) return;
      console.log("Going to subscribe to outlook");
      try {
        await microsoftServices.subscribeToOutlook(String(srv._id));
        toast.success("CEST OK LA SUBSCRIPTION");
      } catch (err) {
        toast.error("Failed to subscribe to outlook");
      }
    }
    subscribe();
  }, [data]);

  const handleDialogOpenChange = async (open: boolean) => {
    if (open && !msUser) {
      try {
        console.log("Fetching Microsoft user info...");
        const res = await areaServices.getServiceInformations("microsoft");
        console.log("Microsoft user info received:", res);
        setMsUser(
          res as {
            mail: string;
            userPrincipalName: string;
            displayName: string;
          }
        ); // @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ...
      } catch (error) {
        console.error("Error fetching Microsoft info:", error);
      }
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
          <div className="border-2 border-blue-500 rounded-lg p-4 bg-blue-50 shadow-sm hover:shadow-md transition-shadow">
            <DialogTrigger className="text-sm font-medium">
              Outlook mail received
            </DialogTrigger>
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-blue-500"
            />
          </div>
        </NodeErrorWrapper>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Outlook - mail received</DialogTitle>
            <DialogDescription>
              Triggered when a mail is received on your outlook mail.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {data && data.some((s) => s.type == ServiceType.microsoft) ? (
              <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-700">
                    Microsoft Account Connected
                  </span>
                </div>
                {msUser ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Email:</span>
                      <span className="text-sm font-mono bg-white px-2 py-1 rounded border">
                        {msUser.mail ||
                          msUser.userPrincipalName ||
                          "Not available"}
                      </span>
                    </div>
                    {msUser.displayName && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Name:</span>
                        <span className="text-sm font-medium">
                          {msUser.displayName}
                        </span>
                      </div>
                    )}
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
                    Microsoft Account Required
                  </span>
                </div>
                <p className="text-sm text-amber-600 mb-3">
                  To use this trigger, you need to connect your Microsoft
                  Outlook account first.
                </p>
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={async () => {
                    try {
                      const resp = await fetchJSON({
                        method: Methods.POST,
                        path: "/services/" + "microsoft" + "/url",
                        token: "",
                      });
                      const { url } = resp;
                      window.open(url);
                    } catch (error) {
                      toast.error(
                        "Failed to connect service:" + (error as Error).message
                      );
                    }
                  }}
                >
                  Connect Microsoft Account
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default NewOutlookMailReceived;
