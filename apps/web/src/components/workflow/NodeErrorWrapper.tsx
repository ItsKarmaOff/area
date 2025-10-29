import { AlertOctagon, ChevronsRight } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { INodeExecutionError } from "@repo/types";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

interface NodeErrorWrapperProps {
  children: ReactNode;
  nodeId?: string;
  error?: INodeExecutionError | null;
  className?: string;
  onErrorClick?: (nodeId: string) => void;
}

/**
 * Wrapper component that adds error visualization to any node component
 */
export function NodeErrorWrapper({
  children,
  nodeId,
  error,
  className,
  onErrorClick,
}: NodeErrorWrapperProps) {
  const { t } = useTranslation();
  const hasError = error != null;
  const isSkipped = error?.errorType === "skipped";

  // Convert timestamp to Date if it's a string
  const timestamp =
    error && typeof error.timestamp === "string"
      ? new Date(error.timestamp)
      : error?.timestamp;

  const handleErrorClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Don't trigger click for skipped errors
    if (isSkipped) return;
    if (nodeId && onErrorClick) {
      onErrorClick(nodeId);
    }
  };

  // Conditional styles based on error type
  const badgeStyles = isSkipped
    ? "bg-gradient-to-br from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600"
    : "bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700";

  const ringStyles = isSkipped
    ? "ring-2 ring-gray-300 dark:ring-gray-500 ring-offset-2 dark:ring-offset-gray-900 rounded-lg"
    : "ring-2 ring-red-500 dark:ring-red-600 ring-offset-2 dark:ring-offset-gray-900 rounded-lg";

  const tooltipBorderStyles = isSkipped
    ? "border-2 border-gray-200 dark:border-gray-600"
    : "border-2 border-red-200 dark:border-red-700";

  const titleStyles = isSkipped
    ? "font-semibold text-gray-500 dark:text-gray-400 uppercase text-sm"
    : "font-semibold text-red-500 dark:text-red-400 uppercase text-sm";

  return (
    <div className={cn("relative", className)}>
      {/* Error Badge (clickable for errors, non-clickable for skipped) */}
      {hasError && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleErrorClick}
              className={cn(
                "absolute -top-3 -right-3 rounded-full p-2 z-10 shadow-lg border-2 border-white dark:border-gray-800 transition-all duration-200 hover:scale-110 group",
                badgeStyles,
                isSkipped
                  ? "cursor-default"
                  : "cursor-pointer animate-pulse hover:animate-none"
              )}
              aria-label={
                isSkipped ? "Node skipped" : t("errors.panel.clickToView")
              }
            >
              {isSkipped ? (
                <ChevronsRight className="w-5 h-5 text-white" />
              ) : (
                <AlertOctagon className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-200" />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent
            className={cn(
              "max-w-xs bg-white dark:bg-gray-800",
              tooltipBorderStyles
            )}
          >
            <div className="space-y-2">
              <p className={titleStyles}>
                {error.errorType} {isSkipped ? "" : "Error"}
              </p>
              <p className="text-sm text-gray-900 dark:text-gray-100">
                {error.message}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {timestamp?.toLocaleString()}
              </p>
              {error.retryCount && error.retryCount > 0 && !isSkipped && (
                <p className="text-xs text-orange-500 dark:text-orange-400 font-semibold">
                  {t("errors.failureCount", { count: error.retryCount })}
                </p>
              )}
              {error.httpStatus && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  HTTP {error.httpStatus}
                </p>
              )}
              {!isSkipped && (
                <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold pt-2 border-t border-gray-200 dark:border-gray-700">
                  {t("errors.panel.clickToView")}
                </p>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      )}

      {/* Original node content with error styling */}
      <div className={cn(hasError && ringStyles)}>{children}</div>
    </div>
  );
}
