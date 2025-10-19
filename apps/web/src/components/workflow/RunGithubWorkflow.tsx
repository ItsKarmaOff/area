import { Handle, Position } from "@xyflow/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@radix-ui/react-label";
import { Button } from "../ui/button";
import { useState, useEffect, useRef } from "react";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth/auth";
import { areaServices } from "@/services/areaService";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INodeExecutionError } from "@repo/types";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

interface RunGithubWorkflowProps {
  data: {
    nodeId?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}

interface Workflow {
  id: number;
  name: string;
  path: string;
  state: string;
}

export default function RunGithubWorkflow({
  data: nodeDataProp,
}: RunGithubWorkflowProps) {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [repository, setRepository] = useState("");
  const [workflowId, setWorkflowId] = useState("");
  const [ref, setRef] = useState("main");
  const [inputsJson, setInputsJson] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Track if initial values have been loaded to prevent re-initialization
  const initialValuesLoadedRef = useRef(false);

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  // Fetch available workflows when repository is entered (in owner/repo format)
  const shouldFetchWorkflows =
    !!repository && /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/.test(repository);

  const { data: workflowsData, isLoading: isLoadingWorkflows } = useQuery({
    queryKey: ["githubWorkflows", repository],
    queryFn: async () => {
      const response = await fetchJSON({
        method: Methods.GET,
        path: `/services/github_api/workflows?repository=${encodeURIComponent(repository)}`,
        token: "",
      });
      return response;
    },
    enabled: shouldFetchWorkflows,
    retry: false,
  });

  // Preload node config on mount
  const { data: nodeData } = useQuery({
    queryKey: ["githubRunWorkflowNode", nodeDataProp.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/github_api/runWorkflow/node/${nodeDataProp.nodeId}`,
        token: "",
      });
    },
    enabled: !!nodeDataProp.nodeId,
  });

  const services = servicesData as unknown as Array<Record<string, unknown>>;
  const hasGithub = services?.some(
    (s) => (s as Record<string, unknown>)["type"] === "github"
  );

  // Debug logging to understand response structure
  console.log("workflowsData:", workflowsData);
  console.log("workflowsData.data:", workflowsData?.data);

  // Extract workflows from the correct path: data.workflows
  // Server returns: { success: true, data: { total_count: N, workflows: [...] } }
  const workflows = (workflowsData?.data?.workflows || []) as Workflow[];
  console.log("workflows array:", workflows);
  console.log("workflows.length:", workflows.length);

  // Load initial values from nodeData only once
  useEffect(() => {
    if (nodeData && !initialValuesLoadedRef.current) {
      setRepository(nodeData.repository || "");
      setWorkflowId(nodeData.workflowId || "");
      setRef(nodeData.ref || "main");
      if (nodeData.inputs) {
        setInputsJson(JSON.stringify(nodeData.inputs, null, 2));
      }
      initialValuesLoadedRef.current = true;
    }
  }, [nodeData]);

  // Handle backward compatibility: convert path to ID when workflows become available
  useEffect(() => {
    if (!workflows.length || !workflowId) return;

    // Only convert if the current workflowId is a path (contains .yml/.yaml)
    if (workflowId.includes(".yml") || workflowId.includes(".yaml")) {
      const matchingWorkflow = workflows.find((w) => w.path === workflowId);
      if (matchingWorkflow) {
        setWorkflowId(matchingWorkflow.id.toString());
      }
      // If no match found, keep the path value for backward compatibility
    }
  }, [workflows, workflowId]);

  const handleSave = async () => {
    if (!repository) {
      toast.error("Please enter a repository (format: owner/repo)");
      return;
    }
    if (!workflowId) {
      toast.error("Please select a workflow");
      return;
    }
    if (!ref) {
      toast.error("Please enter a branch/tag/commit ref");
      return;
    }

    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      toast.error("Invalid repository format. Use: owner/repo");
      return;
    }

    // Validate and parse inputs JSON if provided
    let inputs: Record<string, string | number | boolean> | undefined;
    if (inputsJson.trim()) {
      try {
        inputs = JSON.parse(inputsJson);
        if (typeof inputs !== "object" || Array.isArray(inputs)) {
          toast.error("Inputs must be a valid JSON object");
          return;
        }
      } catch (error) {
        toast.error("Invalid JSON format for inputs");
        return;
      }
    }

    setIsSaving(true);
    try {
      const response = await fetchJSON({
        method: Methods.PUT,
        path: `/services/github_api/runWorkflow/node/${nodeDataProp.nodeId}`,
        token: "",
        body: {
          repository,
          workflowId,
          ref,
          inputs: inputs || undefined,
        },
      });

      // Check if the response indicates success
      if (response.success !== false) {
        toast.success("Workflow configuration saved!");
        setIsOpen(false);
      } else {
        // Handle error response that didn't throw
        toast.error(
          response.message || response.error || "Failed to save configuration"
        );
        console.error("Error response:", response);
      }
    } catch (error: unknown) {
      // fetchJSON throws FetchError for HTTP errors
      const errorMessage =
        error instanceof Error ? error.message : "Failed to save configuration";

      toast.error(errorMessage);
      console.error("Error saving workflow configuration:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <NodeErrorWrapper
      nodeId={nodeDataProp.nodeId || ""}
      error={nodeDataProp.lastExecutionError}
      onErrorClick={nodeDataProp.onErrorClick}
    >
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <div className="border border-gray-300 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
          <DialogTrigger className="text-sm font-medium">
            Run GitHub Workflow
          </DialogTrigger>
          {repository && workflowId && (
            <div className="text-xs text-gray-500 mt-1">
              <div className="truncate">Repository: {repository}</div>
              <div className="truncate">
                {(() => {
                  const selectedWorkflow = workflows.find(
                    (w) => w.id.toString() === workflowId
                  );
                  return selectedWorkflow
                    ? `Workflow: ${selectedWorkflow.name} (${selectedWorkflow.path})`
                    : `Workflow: ID ${workflowId}`;
                })()}
              </div>
              <div className="truncate">Ref: {ref}</div>
            </div>
          )}
          <Handle
            type="target"
            position={Position.Left}
            className="w-3 h-3 bg-blue-500"
          />
        </div>

        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Run GitHub Workflow</DialogTitle>
            <DialogDescription>
              Trigger a workflow dispatch event on a GitHub repository when this
              workflow is triggered.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {hasGithub ? (
              <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-700">
                    GitHub Account Connected
                  </span>
                </div>

                <div className="grid gap-4 py-1">
                  <div className="grid gap-2">
                    <Label htmlFor="repository" className="text-sm font-medium">
                      Repository
                    </Label>
                    <Input
                      id="repository"
                      value={repository}
                      onChange={(e) => setRepository(e.target.value)}
                      placeholder="owner/repository (e.g., facebook/react)"
                      className="w-full"
                    />
                    <p className="text-xs text-gray-500">
                      Enter the repository in the format: owner/repo
                    </p>
                  </div>
                </div>

                <div className="grid gap-2 py-2">
                  <Label htmlFor="workflow" className="text-sm font-medium">
                    Workflow
                  </Label>

                  {isLoadingWorkflows ? (
                    <Select disabled>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Loading workflows..." />
                      </SelectTrigger>
                    </Select>
                  ) : workflows.length > 0 ? (
                    <Select value={workflowId} onValueChange={setWorkflowId}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a workflow" />
                      </SelectTrigger>
                      <SelectContent>
                        {workflows.map((workflow) => (
                          <SelectItem
                            key={workflow.id}
                            value={workflow.id.toString()}
                          >
                            {workflow.name} ({workflow.path})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Select disabled>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="No workflows found in this repository" />
                      </SelectTrigger>
                    </Select>
                  )}
                  <p className="text-xs text-gray-500">
                    {isLoadingWorkflows
                      ? "Fetching workflows from repository..."
                      : workflows.length > 0
                        ? "Select a workflow from your repository. Make sure it has a workflow_dispatch trigger."
                        : "No workflows found. Make sure the repository has GitHub Actions workflows with workflow_dispatch trigger."}
                  </p>
                </div>

                <div className="grid gap-2 py-2">
                  <Label htmlFor="ref" className="text-sm font-medium">
                    Branch / Tag / Commit
                  </Label>
                  <Input
                    id="ref"
                    value={ref}
                    onChange={(e) => setRef(e.target.value)}
                    className="border rounded p-2"
                    placeholder="main"
                  />
                  <p className="text-xs text-gray-500">
                    The branch, tag, or commit SHA to run the workflow on
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="inputs" className="text-sm font-medium">
                    Workflow Inputs (optional)
                  </Label>
                  <textarea
                    id="inputs"
                    value={inputsJson}
                    onChange={(e) => setInputsJson(e.target.value)}
                    className="border rounded p-2 font-mono text-sm min-h-[120px] resize-y"
                    placeholder='{\n  "environment": "production",\n  "debug": true\n}'
                  />
                  <p className="text-xs text-gray-500">
                    JSON object with workflow input parameters. Leave empty if
                    not needed.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 border rounded-lg bg-yellow-50 border-yellow-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-yellow-700">
                    GitHub Account Not Connected
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Please connect your GitHub account to use this action.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    window.location.href = "/user/settings";
                  }}
                  className="w-full"
                >
                  Go to Settings
                </Button>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSaving ? "Saving..." : "Save Configuration"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </NodeErrorWrapper>
  );
}
