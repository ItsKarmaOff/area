import { useFlowErrors, useClearNodeError } from "@/hooks/useFlowErrors";
import {
  AlertTriangle,
  X,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import React, { useState, useEffect, useRef } from "react";

interface ErrorPanelProps {
  flowId: string;
  highlightedNodeId?: string | null;
}

export function ErrorPanel({ flowId, highlightedNodeId }: ErrorPanelProps) {
  const { t } = useTranslation();
  const { data: errorData, isLoading } = useFlowErrors(flowId);
  const { mutate: clearError } = useClearNodeError();
  const [isCollapsed, setIsCollapsed] = useState(true); // Default to collapsed
  const [animatingNodeId, setAnimatingNodeId] = useState<string | null>(null);
  const errorRefsMap = useRef<Map<string, HTMLDivElement>>(new Map());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const hasErrorsAppearedRef = useRef(false);

  // Filter out skipped errors - only show actual errors
  const filteredErrorData = errorData
    ? (() => {
        const filteredNodes = errorData.nodes.filter(
          (node) => node.error.errorType !== "skipped"
        );
        return {
          ...errorData,
          nodes: filteredNodes,
          errorCount: filteredNodes.length,
        };
      })()
    : null;

  // When errors first appear, always default to collapsed (ignore localStorage)
  // After that, load from localStorage for user preference
  useEffect(() => {
    if (
      filteredErrorData &&
      filteredErrorData.errorCount > 0 &&
      !hasErrorsAppearedRef.current
    ) {
      // First time errors appeared - force collapsed state
      hasErrorsAppearedRef.current = true;
      setIsCollapsed(true);
      localStorage.setItem("errorPanelCollapsed", "true");
    }
  }, [filteredErrorData]);

  // Load collapse state from localStorage only after errors have appeared
  useEffect(() => {
    if (hasErrorsAppearedRef.current) {
      const savedState = localStorage.getItem("errorPanelCollapsed");
      if (savedState !== null) {
        setIsCollapsed(JSON.parse(savedState));
      }
    }
  }, []);

  // Save collapse state to localStorage when it changes (user interaction)
  useEffect(() => {
    if (hasErrorsAppearedRef.current) {
      localStorage.setItem("errorPanelCollapsed", JSON.stringify(isCollapsed));
    }
  }, [isCollapsed]);

  // Handle highlighted node - expand panel and scroll to error
  useEffect(() => {
    if (highlightedNodeId && filteredErrorData) {
      // Expand panel if collapsed
      if (isCollapsed) {
        setIsCollapsed(false);
      }

      // Wait for panel to expand before scrolling
      setTimeout(() => {
        const targetRef = errorRefsMap.current.get(highlightedNodeId);
        if (targetRef && scrollContainerRef.current) {
          // Scroll to the error
          targetRef.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });

          // Trigger animation
          setAnimatingNodeId(highlightedNodeId);

          // Clear animation after 2.5 seconds
          setTimeout(() => {
            setAnimatingNodeId(null);
          }, 2500);
        }
      }, 150); // Wait for collapse animation to complete
    }
  }, [highlightedNodeId, filteredErrorData, isCollapsed]);

  if (isLoading) return null;
  if (!filteredErrorData || filteredErrorData.errorCount === 0) return null;

  return (
    <div className="absolute top-4 right-40 w-96 bg-white dark:bg-gray-800 shadow-2xl rounded-lg border-2 border-red-300 dark:border-red-700 z-40 transition-all duration-200">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-950 border-b border-red-200 dark:border-red-800 rounded-t-lg">
        <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-red-900 dark:text-red-100 text-lg">
            {t("errors.panel.title")}
          </h3>
          <p className="text-sm text-red-700 dark:text-red-300">
            {t("errors.panel.nodesFailed", {
              count: filteredErrorData.errorCount,
            })}
          </p>
        </div>
        {/* Collapse/Expand button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hover:bg-red-100 dark:hover:bg-red-900 flex-shrink-0"
          title={
            isCollapsed ? t("errors.panel.expand") : t("errors.panel.collapse")
          }
        >
          {isCollapsed ? (
            <ChevronDown className="w-5 h-5 text-red-700 dark:text-red-300" />
          ) : (
            <ChevronUp className="w-5 h-5 text-red-700 dark:text-red-300" />
          )}
        </Button>
      </div>

      {/* Error list - only show when not collapsed */}
      {!isCollapsed && (
        <div
          ref={scrollContainerRef}
          className="max-h-[500px] overflow-y-auto p-4 space-y-3"
        >
          {filteredErrorData.nodes.map((nodeWithError) => (
            <ErrorCard
              key={nodeWithError.nodeId}
              node={nodeWithError}
              flowId={flowId}
              isAnimating={animatingNodeId === nodeWithError.nodeId}
              ref={(el) => {
                if (el) {
                  errorRefsMap.current.set(nodeWithError.nodeId, el);
                } else {
                  errorRefsMap.current.delete(nodeWithError.nodeId);
                }
              }}
              onClear={() =>
                clearError({ flowId, nodeId: nodeWithError.nodeId })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface NodeError {
  message: string;
  timestamp: string | Date;
  errorType: "network" | "validation" | "auth" | "api" | "unknown" | "skipped";
  httpStatus?: number;
  retryCount?: number;
}

interface ErrorCardProps {
  node: {
    nodeId: string;
    type: string;
    label: string;
    error: NodeError;
  };
  flowId: string;
  isAnimating: boolean;
  onClear: () => void;
}

const ErrorCard = React.forwardRef<HTMLDivElement, ErrorCardProps>(
  ({ node, isAnimating, onClear }, ref) => {
    const { t } = useTranslation();
    const error = node.error;

    // Error type colors with dark mode support
    const typeColors = {
      network:
        "bg-orange-100 dark:bg-orange-950 border-orange-300 dark:border-orange-700 text-orange-900 dark:text-orange-100",
      validation:
        "bg-yellow-100 dark:bg-yellow-950 border-yellow-300 dark:border-yellow-700 text-yellow-900 dark:text-yellow-100",
      auth: "bg-red-100 dark:bg-red-950 border-red-300 dark:border-red-700 text-red-900 dark:text-red-100",
      api: "bg-purple-100 dark:bg-purple-950 border-purple-300 dark:border-purple-700 text-purple-900 dark:text-purple-100",
      skipped:
        "bg-gray-100 dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100",
      unknown:
        "bg-gray-100 dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100",
    };

    // Convert timestamp to Date if it's a string
    const timestamp =
      typeof error.timestamp === "string"
        ? new Date(error.timestamp)
        : error.timestamp;

    return (
      <div
        ref={ref}
        className={cn(
          "p-4 rounded-lg border-2 transition-all duration-300",
          typeColors[error.errorType],
          isAnimating &&
            "animate-shake ring-4 ring-yellow-400 dark:ring-yellow-500 ring-offset-2 dark:ring-offset-gray-800"
        )}
      >
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1 space-y-2">
            {/* Node info */}
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <p className="font-semibold text-sm">{node.label}</p>
            </div>

            {/* Error type badge */}
            <div className="inline-block px-2 py-1 rounded text-xs font-bold uppercase bg-white/50 dark:bg-black/30">
              {error.errorType} Error
              {error.httpStatus && ` (HTTP ${error.httpStatus})`}
            </div>

            {/* Error message */}
            <p className="text-sm leading-relaxed">{error.message}</p>

            {/* Metadata */}
            <div className="flex items-center gap-4 text-xs opacity-75">
              <span>{timestamp.toLocaleString()}</span>
              {error.retryCount && error.retryCount > 0 && (
                <span className="font-semibold">
                  ↻ {t("errors.failureCount", { count: error.retryCount })}
                </span>
              )}
            </div>
          </div>

          {/* Clear button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="shrink-0 hover:bg-white/50 dark:hover:bg-black/30"
            title={t("errors.clearError")}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }
);

ErrorCard.displayName = "ErrorCard";
