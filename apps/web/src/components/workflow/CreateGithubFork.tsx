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

interface CreateGithubForkProps {
  data: {
    nodeId?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}

export default function CreateGithubFork({
  data: nodeDataProp,
}: CreateGithubForkProps) {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [repository, setRepository] = useState("");
  const [organization, setOrganization] = useState("");
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  // Preload node config on mount
  const { data: nodeData } = useQuery({
    queryKey: ["githubForkNode", nodeDataProp.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/github_api/fork/node/${nodeDataProp.nodeId}`,
        token: "",
      });
    },
    enabled: !!nodeDataProp.nodeId,
  });

  useEffect(() => {
    if (nodeData) {
      setRepository(nodeData.repository || "");
      setOrganization(nodeData.organization || "");
      setName(nodeData.name || "");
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
        path: `/services/github_api/fork/node/${nodeDataProp.nodeId}`,
        token: "",
        body: {
          repository,
          organization: organization || undefined,
          name: name || undefined,
          default_branch_only: true,
        },
      });

      toast.success("Fork configuration saved!");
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
              Create GitHub Fork
            </DialogTrigger>
            {repository && (
              <div className="text-xs text-gray-500 mt-1">
                <div className="truncate">From: {repository}</div>
                <div className="truncate">
                  To:{" "}
                  {organization
                    ? `${organization}/${name || repository.split("/")[1]}`
                    : `@me/${name || repository.split("/")[1]}`}
                </div>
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
            <DialogTitle>Create GitHub Fork</DialogTitle>
            <DialogDescription>
              Create a fork of the given repository into your account or an
              organization you belong to.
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
                  <Label htmlFor="organization">
                    Target Organization (optional)
                  </Label>
                  <Input
                    id="organization"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="border rounded p-2"
                    placeholder="organization (leave empty for user account)"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="name">Target Repo Name (optional)</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="border rounded p-2"
                    placeholder="target repo name (default: repo-fork)"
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
              {isSaving ? "Creating..." : "Create Fork"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
