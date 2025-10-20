import { AlertOctagon } from "lucide-react";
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

  console.log("🎯 [NodeErrorWrapper] Rendering", {
    nodeId,
    hasError,
    errorRetryCount: error?.retryCount,
    errorMessage: error?.message,
    errorType: error?.errorType,
    timestamp: error?.timestamp
  });

  // Convert timestamp to Date if it's a string
  const timestamp =
    error && typeof error.timestamp === "string"
      ? new Date(error.timestamp)
      : error?.timestamp;

  const handleErrorClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeId && onErrorClick) {
      onErrorClick(nodeId);
    }
  };

  return (
    <div className={cn("relative", className)}>
      {/* Clickable Error Badge */}
      {hasError && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={handleErrorClick}
              className="absolute -top-3 -right-3 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-full p-2 z-10 cursor-pointer shadow-lg border-2 border-white dark:border-gray-800 transition-all duration-200 hover:scale-110 animate-pulse hover:animate-none group"
              aria-label={t("errors.panel.clickToView")}
            >
              <AlertOctagon className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-200" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs bg-white dark:bg-gray-800 border-2 border-red-200 dark:border-red-700">
            <div className="space-y-2">
              <p className="font-semibold text-red-500 dark:text-red-400 uppercase text-sm">
                {error.errorType} Error
              </p>
              <p className="text-sm text-gray-900 dark:text-gray-100">
                {error.message}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {timestamp?.toLocaleString()}
              </p>
              {error.retryCount && error.retryCount > 0 && (
                <p className="text-xs text-orange-500 dark:text-orange-400 font-semibold">
                  {t("errors.failureCount", { count: error.retryCount })}
                </p>
              )}
              {error.httpStatus && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  HTTP {error.httpStatus}
                </p>
              )}
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold pt-2 border-t border-gray-200 dark:border-gray-700">
                {t("errors.panel.clickToView")}
              </p>
            </div>
          </TooltipContent>
        </Tooltip>
      )}

      {/* Original node content with error styling */}
      <div
        className={cn(
          hasError &&
            "ring-2 ring-red-500 dark:ring-red-600 ring-offset-2 dark:ring-offset-gray-900 rounded-lg"
        )}
      >
        {children}
      </div>
    </div>
  );
}
