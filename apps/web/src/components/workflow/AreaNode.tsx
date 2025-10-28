import {
  ActionType,
  IAction,
  INodeExecutionError,
  ServiceType,
} from "@repo/types";
import { NodeErrorWrapper } from "@/components/workflow/NodeErrorWrapper";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Handle, Position } from "@xyflow/react";
import { ReactNode, useState } from "react";
import { deleteNode } from "@/services/flows/flows";
import { Lock, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { areaServices } from "@/services/areaService";
import { useAuth } from "@/context/auth/auth";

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
  const [isDeleted, setIsDeleted] = useState<boolean>(false);

  if (isDeleted) {
    return null;
  }

  const { user, isAuthenticated } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const { t } = useTranslation();
  const Icon = action.icon;

  const handleDelete = () => {
    deleteNode({ flowId: node.flowId!, nodeId: node.nodeId! });
    setIsDeleted(true);
  };

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });
  const service = servicesData?.find?.(
    (s) => s.type === action.service && !!s.accessToken
  );
  const isConnectedToService = !!service || action.service === ServiceType.area;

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

            {/* Action type text */}
            <div className="flex items-center gap-2 text-xs">
              {action.type == ActionType.reaction && (
                <>
                  <Zap className="h-3 w-3 text-green-500" />
                  <span className="text-green-600">
                    {t("dashboard.card.service.actionType.reaction")}
                  </span>
                </>
              )}
              {action.type == ActionType.action && (
                <>
                  <Zap className="h-3 w-3 text-blue-500" />
                  <span className="text-blue-600">
                    {t("dashboard.card.service.actionType.action")}
                  </span>
                </>
              )}
              {action.type == ActionType.both && (
                <>
                  <Lock className="h-3 w-3 text-pink-500" />
                  <span className="text-pink-500">
                    {t("dashboard.card.service.actionType.both")}
                  </span>
                </>
              )}
            </div>
          </div>
        </NodeErrorWrapper>

        <DialogContent className="max-w-2xl">
          {/* Header of the Dialog */}
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Icon className="w-4 h-4" />
              <span>{action.title}</span>
            </DialogTitle>
            <DialogDescription>{action.description}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {isConnectedToService ? <>Ici</> : <>Not connected</>}
          </div>

          {children}
        </DialogContent>
      </Dialog>
    </>
  );
}