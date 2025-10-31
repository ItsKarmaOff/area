import { INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";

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

  const handleSave = async () => {
    // No configuration needed for this trigger
  };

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
        subtitle="Triggered on new saved track"
        savingFunction={handleSave}
      >
        <p className="text-sm text-gray-600">
          This trigger will activate when you save a new track to your Spotify
          library.
        </p>
      </AreaNode>
    </>
  );
}

export default NewSpotifySavedTrack;
