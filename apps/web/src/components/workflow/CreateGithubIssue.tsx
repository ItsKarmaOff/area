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
import { useState, useEffect } from "react";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/auth/auth";
import { areaServices } from "@/services/areaService";
import { Input } from "../ui/input";
import { INodeExecutionError } from "@repo/types";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

interface CreateGithubIssueProps {
  data: {
    nodeId?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}

export default function CreateGithubIssue({
  data: nodeDataProp,
}: CreateGithubIssueProps) {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [repository, setRepository] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  // Preload node config on mount
  const { data: nodeData } = useQuery({
    queryKey: ["githubCreateIssueNode", nodeDataProp.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/github_api/createIssue/node/${nodeDataProp.nodeId}`,
        token: "",
      });
    },
    enabled: !!nodeDataProp.nodeId,
  });

  useEffect(() => {
    if (nodeData) {
      setRepository(nodeData.repository || "");
      setTitle(nodeData.title || "");
      setBody(nodeData.body || "");
    }
  }, [nodeData]);

  const services = servicesData as unknown as Array<Record<string, unknown>>;
  const hasGithub = services?.some(
    (s) => (s as Record<string, unknown>)["type"] === "github"
  );

  const handleSave = async () => {
    if (!repository) {
      toast.error("Please enter a repository (format: owner/repo)");
      return;
    }
    if (!title) {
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
      // Save configuration to the node (will be executed when flow is triggered)
      await fetchJSON({
        method: Methods.PUT,
        path: `/services/github_api/createIssue/node/${nodeDataProp.nodeId}`,
        token: "",
        body: {
          repository,
          title: title || undefined,
          body: body || undefined,
        },
      });

      toast.success("Issue configuration saved!");
      setIsOpen(false);
    } catch (error: unknown) {
      if (error && typeof error === "object" && "message" in error) {
        // @TEMP -> Comme push, rajouter une gestion fine des vérifs.
        toast.error(
          (error as { message: string }).message ||
            "Failed to save configuration"
        );
      } else {
        toast.error("Failed to save configuration");
      }
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <NodeErrorWrapper
          nodeId={nodeDataProp.nodeId}
          error={nodeDataProp.lastExecutionError}
          onErrorClick={nodeDataProp.onErrorClick}
        >
          <div className="border border-slate-700 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
            <DialogTrigger className="text-sm font-medium">
              Create GitHub Issue
            </DialogTrigger>
            {repository && (
              <div className="text-xs text-gray-500 mt-1">
                <div className="truncate">Repository: {repository}</div>
              </div>
            )}
            <Handle
              type="target"
              position={Position.Left}
              className="w-3 h-3 bg-slate-700"
            />
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-slate-700"
            />
          </div>
        </NodeErrorWrapper>

        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create GitHub Issue</DialogTitle>
            <DialogDescription>
              Create an issue in the given repository when this workflow is
              triggered.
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
                  <Label htmlFor="title">Issue Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="border rounded p-2"
                    placeholder="Issue title"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="body">Issue Body (optional)</Label>
                  <Input
                    id="body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    className="border rounded p-2"
                    placeholder="Issue body"
                  />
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
                    window.location.href = "/user/dashboard";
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
              {isSaving ? "Creating..." : "Create Issue"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
