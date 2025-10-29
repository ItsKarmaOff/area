import {
  ActionType,
  IAction,
  INodeExecutionError,
  ServiceNames,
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
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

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
  backgroundColor?: string;
  borderColor?: string;
  hoverTextColor?: string;
  subtitle?: string;
  savingFunction: () => Promise<void>;
  children?: ReactNode;
};

export function AreaNode({
  action,
  node,
  backgroundColor = "bg-white",
  borderColor = "border-gray-300",
  hoverTextColor = "",
  subtitle,
  savingFunction,
  children,
}: AreaNodeProps) {
  const { user, isAuthenticated } = useAuth();
  const [isDeleted, setIsDeleted] = useState<boolean>(false);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState(false);
  const { t } = useTranslation();
  const Icon = action.icon;

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });
  const service = servicesData?.find?.(
    (s) => s.type === action.service && !!s.accessToken
  );
  const isConnectedToService = !!service || action.service === ServiceType.area;

  const handleDelete = () => {
    deleteNode({ flowId: node.flowId!, nodeId: node.nodeId! });
    setIsDeleted(true);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await savingFunction();
      toast.success(
        `${ServiceNames[action.service]} action configuration saved!`
      );
      setIsDialogOpen(false);
      setIsSaving(false);
    } catch (e) {
      toast.error(`Failed to save configuration :\n${(e as Error).message}`);
      setIsSaving(false);
    }
  };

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
            className={`relative group border ${borderColor} rounded-lg p-4 ${backgroundColor} shadow-sm hover:shadow-md transition-shadow`}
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
              <div className="text-xs text-gray-500 font-mono py-1 rounded whitespace-pre-line">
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

          <div className="">
            {isConnectedToService ? (
              /* Connected to service */
              <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                {/* Header */}
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-700">
                    {ServiceNames[action.service]} Account Connected
                  </span>
                </div>

                {/* Content */}
                <div className="grid gap-4 py-4">{children}</div>

                {/* Variables */}
                {action.type !== ActionType.reaction && (
                  <div className="mb-4">
                    <span className="text-sm font-medium">
                      Available Variables
                    </span>
                    <p className="text-xs text-gray-500">
                      These variables will be available for use in subsequent
                      reactions.
                    </p>
                    {action.variables?.map((varName: string) => (
                      <div
                        key={varName}
                        className="inline-block bg-gray-200 text-gray-800 text-xs font-mono px-2 py-1 rounded mr-2 mt-2"
                      >
                        {varName}
                      </div>
                    ))}
                  </div>
                )}

                {/* Save & Cancel Buttons */}
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-gray-800 hover:bg-gray-900 text-white disabled:opacity-50"
                  >
                    {isSaving ? "Validating..." : "Save"}
                  </Button>
                </div>
              </div>
            ) : (
              /* Not connected to service */
              <div className="p-4 border rounded-lg bg-yellow-50 border-yellow-200">
                {/* Header */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-yellow-700">
                    {ServiceNames[action.service]} Account Not Connected
                  </span>
                </div>

                {/* Informations */}
                <p className="text-sm text-gray-600 mb-4">
                  Please connect your {ServiceNames[action.service]} account to
                  use this trigger.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    window.location.href = "/user/dashboard";
                  }}
                  className="w-full"
                >
                  Go to Dashboard
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
