import { ActionType, INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";

export function TestAction({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    label: string;
    nodeId?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const action = actions.find(
    (act) => act.id === props.data.label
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
        isAction={action?.type === ActionType.action}
      >
      </AreaNode>
    </>
  );
};

export default TestAction;
