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

//: {FlowType: {specialSetting: string, specialSettingChoices: string[], webhookType: string}}[]
const nodeDetails = {
  eventGitlabDeployment: {
    specialSetting: "status",
    specialSettingChoices: [
      "all",
      "created",
      "running",
      "success",
      "failed",
      "canceled",
    ], //KO
    webhookType: "deployment",
  },
  eventGitlabIssue: {
    specialSetting: "action",
    specialSettingChoices: ["all", "open", "close", "reopen", "update"], //OK
    webhookType: "issue",
  },
  eventGitlabJob: {
    specialSetting: "status",
    specialSettingChoices: [
      "all",
      "running",
      "pending",
      "created",
      "success",
      "failed",
      "canceled",
    ], //KO
    webhookType: "job",
  },
  eventGitlabMergeRequest: {
    specialSetting: "action",
    specialSettingChoices: [
      "all",
      "open",
      "close",
      "reopen",
      "update",
      "approval",
      "approved",
      "unapproval",
      "unapproved",
      "merge",
    ], //OK
    webhookType: "merge_request",
  },
  eventGitlabMilestone: {
    specialSetting: "action",
    specialSettingChoices: ["all", "create", "close", "reopen"], //OK
    webhookType: "milestone",
  },
  eventGitlabNote: {
    specialSetting: "type",
    specialSettingChoices: [
      "all",
      "Commit",
      "MergeRequest",
      "Issue",
      "Snippet",
      "WikiPage::Meta",
    ], //OK
    webhookType: "note",
  },
  eventGitlabPipeline: {
    specialSetting: "status",
    specialSettingChoices: ["all", "running", "success", "failed", "canceled"], //KO
    webhookType: "pipeline",
  },
  newGitlabPush: {
    specialSetting: "",
    specialSettingChoices: [],
    webhookType: "push",
  },
  eventGitlabRelease: {
    specialSetting: "action",
    specialSettingChoices: ["all", "create", "update", "delete"], //OK
    webhookType: "release",
  },
  eventGitlabTag: {
    specialSetting: "",
    specialSettingChoices: [],
    webhookType: "tag",
  },
  eventGitlabWikiPage: {
    specialSetting: "action",
    specialSettingChoices: ["all", "create", "update", "delete"], //OK
    webhookType: "wiki_page",
  },
};

export type GitlabNodeType =
  | "eventGitlabDeployment"
  | "eventGitlabIssue"
  | "eventGitlabJob"
  | "eventGitlabMergeRequest"
  | "eventGitlabMilestone"
  | "eventGitlabNote"
  | "eventGitlabPipeline"
  | "newGitlabPush"
  | "eventGitlabRelease"
  | "eventGitlabTag"
  | "eventGitlabWikiPage";

export function GitlabAction({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    flowId?: string;
    nodeId: string;
    type: GitlabNodeType;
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
  const [specialSettingValue, setSpecialSettingValue] = useState("");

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
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      throw new Error("invalid repository format (Use: owner/repo).");
    }
    await gitlabServices.updateGitlabNode(props.data.nodeId!, {
      repository,
      [nodeDetails[props.data.type].specialSetting]: specialSettingValue,
      webhookType: nodeDetails[props.data.type].webhookType,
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
      if (res[nodeDetails[props.data.type!].specialSetting]) {
        setSpecialSettingValue(
          res[nodeDetails[props.data.type].specialSetting]
        );
      } else {
        setSpecialSettingValue("all");
      }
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
        borderColor="border-orange-500"
        hoverTextColor="hover:text-orange-500"
        subtitle={`Repository: ${repository || "not set"}${
          nodeDetails[props.data.type].specialSetting !== ""
            ? `\n${nodeDetails[props.data.type].specialSetting.charAt(0).toUpperCase() + nodeDetails[props.data.type].specialSetting.slice(1)}: ${specialSettingValue || "all"}`
            : ""
        }`}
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

        {nodeDetails[props.data.type!].specialSetting !== "" && (
          <div className="grid gap-2">
            <Label htmlFor="specialSetting" className="text-sm font-medium">
              {nodeDetails[props.data.type].specialSetting
                .charAt(0)
                .toUpperCase() +
                nodeDetails[props.data.type].specialSetting.slice(1)}
            </Label>
            <Select
              value={specialSettingValue}
              onValueChange={setSpecialSettingValue}
              disabled={isLoadingRepos || !isConnectedToGitlab}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="all" />
              </SelectTrigger>
              <SelectContent>
                {nodeDetails[props.data.type].specialSettingChoices.map(
                  (choice) => (
                    <SelectItem key={choice} value={choice}>
                      {choice}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              Select the {nodeDetails[props.data.type].specialSetting} to
              trigger on {nodeDetails[props.data.type].webhookType} events.
            </p>
          </div>
        )}
      </AreaNode>
    </>
  );
}

export default GitlabAction;
