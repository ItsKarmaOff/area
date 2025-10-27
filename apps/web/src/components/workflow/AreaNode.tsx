import { ActionType, IAction, INodeExecutionError } from "@repo/types";
import { NodeErrorWrapper } from "@/components/workflow/NodeErrorWrapper";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Handle, Position } from "@xyflow/react";
import { ReactNode, useState } from "react";
import { deleteNode } from "@/services/flows/flows";

type FlowNodeData = {
  flowId?: string;
  nodeId?: string;
  type?: string;
  lastExecutionError?: INodeExecutionError | null;
  onErrorClick?: (nodeId: string) => void;
};

type AreaNodeProps = {
  action: IAction;
  node: FlowNodeData;
  borderColor?: string;
  hoverTextColor?: string;
  subtitle?: string;
  children?: ReactNode;
};

export function AreaNode({
  action,
  node,
  borderColor = "border-gray-300",
  hoverTextColor = "",
  subtitle,
  children,
}: AreaNodeProps) {
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isDeleted, setIsDeleted] = useState<boolean>(false);
  const Icon = action.icon;

  const handleDelete = () => {
    deleteNode({ flowId: node.flowId!, nodeId: node.nodeId! });
    setIsDeleted(true);
  }

  if (isDeleted) {
    return null;
  }

  return (
    <>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <NodeErrorWrapper
          nodeId={node.nodeId}
          error={node.lastExecutionError}
          onErrorClick={node.onErrorClick}
        >
          {/* Moveable Box */}
          <div
            className={`relative group border ${borderColor} rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow`}
          >
            {/* Delete Button - only render when onDelete provided */}
            <button
              type="button"
              aria-label="Delete node"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                handleDelete();
              }}
              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-red-50 hover:bg-red-100 text-red-600 rounded-full w-4 h-4 flex items-center justify-center text-xs border border-transparent pointer-events-auto z-20"
            >
              ×
            </button>

            {/* Title */}
            <DialogTrigger
              className={`flex items-center gap-2 text-sm font-medium ${hoverTextColor} transition-colors duration-300`}
            >
              <Icon className="w-4 h-4" />
              <span>{action.title}</span>
            </DialogTrigger>

            {/* Subtitle */}
            {subtitle && (
              <div className="text-xs text-gray-500 font-mono px-2 py-1 rounded">
                {subtitle}
              </div>
            )}

            {/* Links points */}
            {action.type === ActionType.action ? (
              <Handle type="source" position={Position.Right} />
            ) : (
              <>
                <Handle type="target" position={Position.Left} />
                <Handle type="source" position={Position.Right} />
              </>
            )}
          </div>

          {children}
        </NodeErrorWrapper>
      </Dialog>
    </>
  );
}