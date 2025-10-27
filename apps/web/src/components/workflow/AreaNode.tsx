import { IAction } from "@repo/types";
import { NodeErrorWrapper } from "@/components/workflow/NodeErrorWrapper";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Handle, Position } from "@xyflow/react";
import { ReactNode, useState } from "react";
import { INodeExecutionError } from "@repo/types";

type FlowNodeData = {
  label: string;
  nodeId?: string;
  lastExecutionError?: INodeExecutionError | null;
  onErrorClick?: (nodeId: string) => void;
};

type AreaNodeProps = {
  action: IAction;
  node: FlowNodeData;
  color?: string;
  subtitle?: string;
  isAction: boolean;
  children?: ReactNode;
};

export function AreaNode({
  action,
  node,
  color = "gray-300",
  subtitle,
  isAction = false,
  children,
}: AreaNodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const Icon = action.icon;
  const hoverTextColor = "hover:text-" + color;
  const borderColor = "border-" + color;

  return (
    <>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <NodeErrorWrapper
          nodeId={node.nodeId}
          error={node.lastExecutionError}
          onErrorClick={node.onErrorClick}
        >

          {/* Moveable Box */}
          <div className={`border ${borderColor} rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow`}>
            <DialogTrigger className={`flex items-center gap-2 text-sm font-medium ${hoverTextColor} transition-colors duration-300`}>
              <Icon className="w-4 h-4"/>
              <span>{action.title}</span>
            </DialogTrigger>

            {subtitle && (
              <div className="text-xs text-gray-500 font-mono px-2 py-1 rounded">
                {subtitle}
              </div>
            )}

            {isAction ? (
              <Handle
                type="source"
                position={Position.Right}
              />
            ) : (
              <>
                <Handle
                  type="target"
                  position={Position.Left}
                />
                <Handle
                  type="source"
                  position={Position.Right}
                />
              </>
            )}
          </div>

          {children}

        </NodeErrorWrapper>
      </Dialog>
    </>);
}