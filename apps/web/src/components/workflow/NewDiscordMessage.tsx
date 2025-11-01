import { INodeExecutionError, ServiceType } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { areaServices } from "@/services/areaService";
import { discordServices } from "@/services/nodes/discord";
import { useAuth } from "@/context/auth/auth";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";

export function NewDiscordMessage({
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
  const { user, isAuthenticated } = useAuth();
  const action = actions.find((act) => act.id === props.data.type);
  const [discordInfo, setDiscordInfo] = useState<{ username: string } | null>(
    null
  );
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });
  const discordService = servicesData?.find?.(
    (s) => s.type === ServiceType.discord && !!s.accessToken
  );

  const handleSave = async () => {};

  const checkBotStatus = async () => {
    setIsCheckingStatus(true);
    await discordServices
      .subscribe(String(discordService?._id))
      .then(() => toast.success("The bot is ready to receive messages!"))
      .catch((err) => {
        toast.error("Failed to enable bot: " + err.message);
      })
      .finally(() => {
        setIsCheckingStatus(false);
      });
  };

  useEffect(() => {
    setIsLoadingInfo(true);
    areaServices
      .getServiceInformations("discord")
      .then((res) => {
        setDiscordInfo(res as { username: string });
      })
      .finally(() => {
        setIsLoadingInfo(false);
      });
  }, []);

  if (!action) {
    return <></>;
  }

  return (
    <>
      <AreaNode
        action={action}
        node={props.data}
        borderColor="border-indigo-500"
        hoverTextColor="hover:text-indigo-500"
        subtitle="Read all channels"
        savingFunction={handleSave}
      >
        <div className="gap-2 flex items-center justify-center">
          {!isLoadingInfo ? (
            <>
              <span className="text-sm text-gray-600">Username:</span>
              <span className="text-sm font-mono bg-white px-2 py-1 rounded border">
                {discordInfo?.username ?? "Not available"}
              </span>
            </>
          ) : (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full"></div>
              <span className="text-sm text-gray-600">
                Loading account information...
              </span>
            </>
          )}
        </div>

        <div className="grid gap-2">
          <Button
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={checkBotStatus}
            disabled={isCheckingStatus || !discordService}
          >
            {isCheckingStatus ? "Checking..." : "Check Discord Bot Status"}
          </Button>
        </div>
      </AreaNode>
    </>
  );
}

export default NewDiscordMessage;
