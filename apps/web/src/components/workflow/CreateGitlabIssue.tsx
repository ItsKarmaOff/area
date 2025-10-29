import { INodeExecutionError, ServiceType } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { Label } from "@radix-ui/react-label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { gitlabServices } from "@/services/nodes/gitlab";
import { useQuery } from "@tanstack/react-query";
import { areaServices } from "@/services/areaService";
import { useAuth } from "@/context/auth/auth";

export function CreateGitlabIssue({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    flowId?: string;
    nodeId: string;
    type: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const { user, isAuthenticated } = useAuth();
  const action = actions.find((act) => act.id === props.data.type);
  const [repos, setRepos] = useState<
    { id: number; name: string; path_with_namespace: string }[]
  >([]);
  const [isLoadingRepos, setIsLoadingRepos] = useState(false);
  const [repository, setRepository] = useState("");
  const [issueTitle, setTitle] = useState("");
  const [issueDescription, setDescription] = useState("");

  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });
  const gitlabService = servicesData?.find?.(
    (s) => s.type === ServiceType.gitlab && !!s.accessToken
  );
  const isConnectedToGitlab = !!gitlabService;

  const handleSave = async () => {
    if (!repository) {
      throw new Error("please enter a GitLab repository (format: owner/repo).");
    }
    if (!issueTitle) {
      throw new Error("please enter an issue title.");
    }
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      throw new Error("invalid repository format (Use: owner/repo).");
    }
    await gitlabServices.updateGitlabNode(props.data.nodeId!, {
      repository,
      issueTitle,
      issueDescription,
    });
  };

  useEffect(() => {
    if (isConnectedToGitlab) {
      setIsLoadingRepos(true);
      gitlabServices
        .getRepositories()
        .then((repos) => setRepos(Array.isArray(repos) ? repos : []))
        .catch(() => setRepos([]))
        .finally(() => setIsLoadingRepos(false));
    }
    gitlabServices.getGitlabNode(props.data.nodeId!).then((res) => {
      setRepository(res.repository || "");
      setTitle(res.issueTitle || "");
      setDescription(res.issueDescription || "");
    });
  }, [gitlabServices]);

  if (!action) {
    return <></>;
  }

  return (
    <>
      <AreaNode
        action={action}
        node={props.data}
        //backgroundColor="bg-orange-50"
        borderColor="border-orange-500"
        hoverTextColor="hover:text-orange-500"
        subtitle={`Repository: ${repository || "not set"}
        Issue Title: ${issueTitle || "not set"}
        `}
        savingFunction={handleSave}
      >
        <div className="grid gap-2">
          <Label htmlFor="repository" className="text-sm font-medium">
            Repository
          </Label>
          <Select
            value={repository}
            onValueChange={setRepository}
            disabled={isLoadingRepos || repos.length === 0}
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
                <SelectItem key={repo.id} value={repo.path_with_namespace}>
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
          <Label htmlFor="issueDescription" className="text-sm font-medium">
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
      </AreaNode>
    </>
  );
}

export default CreateGitlabIssue;
