import { ActionType, INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";

export function TestAction({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    flowId?: string;
    nodeId?: string;
    type?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const action = actions.find(
    (act) => act.id === props.data.type
  );

  if (!action) {
    return <></>;
  }


  return (
    <>
      <AreaNode
        action={action}
        node={props.data}
        borderColor="border-orange-500"
        hoverTextColor="hover:text-orange-500"
        subtitle="New Issue"
      >
      </AreaNode>
    </>
  );
};

export default TestAction;
