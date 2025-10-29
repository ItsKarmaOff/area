import { useAuth } from "@/context/auth/auth";
import { areaServices } from "@/services/areaService";
import { gitlabServices } from "@/services/gitlab";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogHeader,
  DialogDescription,
} from "../ui/dialog";
import { Handle, Position } from "@xyflow/react";
import { Button } from "../ui/button";
import { ServiceType, INodeExecutionError } from "@repo/types";
import { useState, useEffect } from "react";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";
import { Label } from "@radix-ui/react-label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../ui/select";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

interface CreateGitlabIssueProps {
  data: {
    nodeId?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}

function CreateGitlabIssue({ data: nodeDataProp }: CreateGitlabIssueProps) {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [repository, setRepository] = useState("");
  const [issueTitle, setTitle] = useState("");
  const [issueDescription, setDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [repos, setRepos] = useState<
    { id: number; name: string; path_with_namespace: string }[]
  >([]);
  const [isLoadingRepos, setIsLoadingRepos] = useState(false);

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const { data: nodeData } = useQuery({
    queryKey: ["gitlabNode", nodeDataProp.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/gitlab_api/node/${nodeDataProp.nodeId}`,
        token: "",
      });
    },
    enabled: !!nodeDataProp.nodeId && isOpen,
  });

  useEffect(() => {
    if (nodeData) {
      setRepository(nodeData.repository || "");
      setTitle(nodeData.title || "");
      setDescription(nodeData.description || "");
    }
  }, [nodeData]);

  const gitlabService = servicesData?.find?.(
    (s) => s.type === ServiceType.gitlab && !!s.accessToken
  );
  const isGitlabConnected = !!gitlabService;

  useEffect(() => {
    if (!isGitlabConnected) return;
    setIsLoadingRepos(true);
    gitlabServices
      .getRepositories()
      .then((repos) => setRepos(Array.isArray(repos) ? repos : []))
      .catch(() => setRepos([]))
      .finally(() => setIsLoadingRepos(false));
  }, [isGitlabConnected, gitlabService]);

  const handleSave = async () => {
    if (!repository) {
      toast.error("Please enter a GitLab repository (format: owner/repo)");
      return;
    }
    if (!issueTitle) {
      toast.error("Please enter an issue title");
      return;
    }
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      toast.error("Invalid repository format. Use: owner/repo");
      return;
    }
    setIsSaving(true);
    try {
      await fetchJSON({
        method: Methods.PUT,
        path: `/services/gitlab_api/node/${nodeDataProp.nodeId}`,
        token: "",
        body: { repository, issueTitle, issueDescription },
      });
      toast.success("Issue configuration saved!");
      setIsOpen(false);
    } catch (error: unknown) {
      if (error && typeof error === "object" && "message" in error) {
        const errorMessage = (error as { message: string }).message;
        if (
          errorMessage.includes("not found") ||
          errorMessage.includes("404")
        ) {
          toast.error(
            `Repository '${repository}' not found or not accessible on GitLab`
          );
        } else if (
          errorMessage.includes("forbidden") ||
          errorMessage.includes("403")
        ) {
          toast.error(
            `Access forbidden to repository '${repository}' on GitLab`
          );
        } else if (
          errorMessage.includes("not connected") ||
          errorMessage.includes("Please connect")
        ) {
          toast.error(
            "GitLab account not connected. Please connect in settings."
          );
        } else if (
          errorMessage.includes("invalid") ||
          errorMessage.includes("expired") ||
          errorMessage.includes("401")
        ) {
          toast.error("GitLab token expired. Please reconnect your account.");
        } else {
          toast.error(errorMessage || "Failed to save configuration");
        }
      } else {
        toast.error("Failed to save configuration");
      }
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <NodeErrorWrapper
          nodeId={nodeDataProp.nodeId}
          error={nodeDataProp.lastExecutionError}
          onErrorClick={nodeDataProp.onErrorClick}
        >
          <div className="border border-orange-500 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
            <DialogTrigger className="text-sm font-medium">
              Create GitLab Issue
            </DialogTrigger>
            {repository && (
              <div className="text-xs text-gray-500 mt-1 truncate">
                Repository: {repository}
              </div>
            )}
            <Handle
              type="target"
              position={Position.Left}
              className="w-3 h-3 bg-orange-500"
            />
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-orange-500"
            />
          </div>
        </NodeErrorWrapper>

        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>GitLab - Create Issue</DialogTitle>
            <DialogDescription>
              Create an issue on a GitLab repository
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {isGitlabConnected ? (
              <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-700">
                    GitLab Account Connected
                  </span>
                </div>

                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="repository" className="text-sm font-medium">
                      Repository
                    </Label>
                    <Select
                      value={repository}
                      onValueChange={setRepository}
                      disabled={
                        isLoadingRepos ||
                        !isGitlabConnected ||
                        repos.length === 0
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue
                          placeholder={
                            isLoadingRepos
                              ? "Loading repositories..."
                              : repos.length === 0
                                ? "No repositories found"
                                : "Select a repository"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {repos.map((repo) => (
                          <SelectItem
                            key={repo.id}
                            value={repo.path_with_namespace}
                          >
                            {repo.path_with_namespace}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500">
                      Select the repository to trigger on push events.
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="issueTitle" className="text-sm font-medium">
                      Issue Title
                    </Label>
                    <input
                      type="text"
                      id="issueTitle"
                      value={issueTitle}
                      onChange={(e) => setTitle(e.target.value)}
                      className="border rounded p-2 w-full"
                      placeholder="Enter issue title"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="issueDescription"
                      className="text-sm font-medium"
                    >
                      Issue Description
                    </Label>
                    <textarea
                      id="issueDescription"
                      value={issueDescription}
                      onChange={(e) => setDescription(e.target.value)}
                      className="border rounded p-2 w-full min-h-[100px]"
                      placeholder="Enter issue description (optional)"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 mt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsOpen(false)}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={isSaving || !repository}
                    className="bg-gray-800 hover:bg-gray-900 text-white disabled:opacity-50"
                  >
                    {isSaving ? "Validating..." : "Save"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-4 border rounded-lg bg-yellow-50 border-yellow-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-yellow-700">
                    GitLab Account Not Connected
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Please connect your GitLab account to use this trigger.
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
    </div>
  );
}

export default CreateGitlabIssue;
