import { INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { areaServices } from "@/services/areaService";

export function NewSpotifySavedTrack({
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
  const [spotifyInfo, setSpotifyInfo] = useState<{
    display_name: string;
  } | null>(null);
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);

  const handleSave = async () => {};

  useEffect(() => {
    setIsLoadingInfo(true);
    areaServices
      .getServiceInformations("spotify")
      .then((res) => {
        console.log("Spotify info:", res);
        setSpotifyInfo(res as { display_name: string });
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
        borderColor="border-green-500"
        hoverTextColor="hover:text-green-500"
        subtitle="New saved track in Spotify"
        savingFunction={handleSave}
      >
        <div className="gap-2 flex items-center justify-center">
          {!isLoadingInfo ? (
            <>
              <span className="text-sm text-gray-600">Name:</span>
              <span className="text-sm font-mono bg-white px-2 py-1 rounded border">
                {spotifyInfo?.display_name ?? "Not available"}
              </span>
            </>
          ) : (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full"></div>
              <span className="text-sm text-gray-600">
                Loading account information...
              </span>
            </>
          )}
        </div>
      </AreaNode>
    </>
  );
}

export default NewSpotifySavedTrack;
