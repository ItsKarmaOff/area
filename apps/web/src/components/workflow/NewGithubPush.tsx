import { useAuth } from "@/context/auth/auth";
import { areaServices } from "@/services/areaService";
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
import { Input } from "../ui/input";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

interface NewGithubPushProps {
  data: {
    nodeId?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}

function NewGithubPush({ data: nodeDataProp }: NewGithubPushProps) {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [repository, setRepository] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const { data: nodeData } = useQuery({
    queryKey: ["githubNode", nodeDataProp.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/github_api/newPush/node/${nodeDataProp.nodeId}`,
        token: "",
      });
    },
    enabled: !!nodeDataProp.nodeId,
  });

  useEffect(() => {
    if (nodeData) {
      setRepository(nodeData.repository || "");
    }
  }, [nodeData]);

  const handleSave = async () => {
    if (!repository) {
      toast.error("Please enter a repository (format: owner/repo)");
      return;
    }

    // Validation du format owner/repo
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      toast.error("Invalid repository format. Use: owner/repo");
      return;
    }

    setIsSaving(true);
    try {
      await fetchJSON({
        method: Methods.PUT,
        path: `/services/github_api/newPush/node/${nodeDataProp.nodeId}`,
        token: "",
        body: { repository },
      });
      toast.success("Repository validated and saved!");
      setIsOpen(false);
    } catch (error: unknown) {
      // Gestion des erreurs de validation
      if (error && typeof error === "object" && "message" in error) {
        const errorMessage = (error as { message: string }).message;

        if (
          errorMessage.includes("not found") ||
          errorMessage.includes("404")
        ) {
          toast.error(`Repository '${repository}' not found or not accessible`);
        } else if (
          errorMessage.includes("forbidden") ||
          errorMessage.includes("403")
        ) {
          toast.error(`Access forbidden to repository '${repository}'`);
        } else if (
          errorMessage.includes("not connected") ||
          errorMessage.includes("Please connect")
        ) {
          toast.error(
            "GitHub account not connected. Please connect in settings."
          );
        } else if (
          errorMessage.includes("invalid") ||
          errorMessage.includes("expired") ||
          errorMessage.includes("401")
        ) {
          toast.error("GitHub token expired. Please reconnect your account.");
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
          <div className="border-2 border-slate-700 rounded-lg p-4 bg-slate-50 shadow-sm hover:shadow-md transition-shadow">
            <DialogTrigger className="text-sm font-medium">
              New GitHub Push
            </DialogTrigger>
            {repository && (
              <div className="text-xs text-gray-500 mt-1 truncate">
                Repository: {repository}
              </div>
            )}
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-slate-700"
            />
          </div>
        </NodeErrorWrapper>

        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>GitHub - New Push</DialogTitle>
            <DialogDescription>
              Triggered when a push event occurs on a GitHub repository.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {servicesData &&
            servicesData.some((s) => s.type === ServiceType.github) ? (
              <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-700">
                    GitHub Account Connected
                  </span>
                </div>

                <div className="grid gap-4 py-4">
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
                    disabled={isSaving}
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
                    GitHub Account Not Connected
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Please connect your GitHub account to use this trigger.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    window.location.href = "/user/dashboard";
                  }}
                  className="w-full"
                >
                  Go to Settings
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default NewGithubPush;
