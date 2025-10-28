import { useAuth } from "@/context/auth/auth";
import { areaServices } from "@/services/areaService";
import { gitlabServices } from "@/services/gitlab";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Handle, Position } from "@xyflow/react";
import { Button } from "../ui/button";
import {
  FlowType,
  INodeExecutionError,
  ServiceType,
  IAction,
} from "@repo/types";
import { useEffect, useState } from "react";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";
import { Label } from "@radix-ui/react-label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { NodeErrorWrapper } from "./NodeErrorWrapper";
import { actions } from "@repo/actions";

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

interface GitlabNodeConfiguratorProps {
  type: GitlabNodeType;
  data: {
    label?: string;
    nodeId?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}

const GitlabAction: React.FC<GitlabNodeConfiguratorProps> = ({
  type,
  data: nodeDataProp,
}) => {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [repository, setRepository] = useState("");
  const [specialSettingValue, setSpecialSettingValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [repos, setRepos] = useState<
    { id: number; name: string; path_with_namespace: string }[]
  >([]);
  const [isLoadingRepos, setIsLoadingRepos] = useState(false);
  const texts = {
    eventGitlabDeployment: {
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabDeployment
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabDeployment
      )?.description,
      variables: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabDeployment
      )?.variables,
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
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabIssue
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabIssue
      )?.description,
      variables: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabIssue
      )?.variables,
      specialSetting: "action",
      specialSettingChoices: ["all", "open", "close", "reopen", "update"], //OK
      webhookType: "issue",
    },
    eventGitlabJob: {
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabJob
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabJob
      )?.description,
      variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabJob)
        ?.variables,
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
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabMergeRequest
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabMergeRequest
      )?.description,
      variables: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabMergeRequest
      )?.variables,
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
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabMilestone
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabMilestone
      )?.description,
      variables: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabMilestone
      )?.variables,
      specialSetting: "action",
      specialSettingChoices: ["all", "create", "close", "reopen"], //OK
      webhookType: "milestone",
    },
    eventGitlabNote: {
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabNote
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabNote
      )?.description,
      variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabNote)
        ?.variables,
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
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabPipeline
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabPipeline
      )?.description,
      variables: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabPipeline
      )?.variables,
      specialSetting: "status",
      specialSettingChoices: [
        "all",
        "running",
        "success",
        "failed",
        "canceled",
      ], //KO
      webhookType: "pipeline",
    },
    newGitlabPush: {
      dialogTitle: actions.find((a: IAction) => a.id === FlowType.newGitlabPush)
        ?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.newGitlabPush
      )?.description,
      variables: actions.find((a: IAction) => a.id === FlowType.newGitlabPush)
        ?.variables,
      specialSetting: "",
      specialSettingChoices: [],
      webhookType: "push",
    },
    eventGitlabRelease: {
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabRelease
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabRelease
      )?.description,
      variables: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabRelease
      )?.variables,
      specialSetting: "action",
      specialSettingChoices: ["all", "create", "update", "delete"], //OK
      webhookType: "release",
    },
    eventGitlabTag: {
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabTag
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabTag
      )?.description,
      variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabTag)
        ?.variables,
      specialSetting: "",
      specialSettingChoices: [],
      webhookType: "tag",
    },
    eventGitlabWikiPage: {
      dialogTitle: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabWikiPage
      )?.title,
      dialogDescription: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabWikiPage
      )?.description,
      variables: actions.find(
        (a: IAction) => a.id === FlowType.eventGitlabWikiPage
      )?.variables,
      specialSetting: "action",
      specialSettingChoices: ["all", "create", "update", "delete"], //OK
      webhookType: "wiki_page",
    },
  };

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

  const gitlabService = servicesData?.find?.(
    (s) => s.type === ServiceType.gitlab && !!s.accessToken
  );
  const isGitlabConnected = !!gitlabService;

  useEffect(() => {
    if (nodeData) {
      setRepository(nodeData.repository || "");
      if (nodeData[texts[type].specialSetting]) {
        setSpecialSettingValue(nodeData[texts[type].specialSetting]);
      } else {
        setSpecialSettingValue("all");
      }
    }

    if (!isGitlabConnected) return;
    setIsLoadingRepos(true);
    gitlabServices
      .getRepositories()
      .then((repos) => setRepos(Array.isArray(repos) ? repos : []))
      .catch(() => setRepos([]))
      .finally(() => setIsLoadingRepos(false));
  }, [nodeData, isGitlabConnected, gitlabService]);

  const handleSave = async () => {
    if (!repository) {
      toast.error("Please enter a GitLab repository (format: owner/repo)");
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
        body: {
          webhookType: texts[type].webhookType,
          repository,
          [texts[type].specialSetting]: specialSettingValue,
        },
      });
      toast.success("GitLab action configuration saved!");
      setIsOpen(false);
    } catch (e) {
      toast.error("Failed to save configuration");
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
          <div className="border-2 border-orange-500 rounded-lg p-4 bg-orange-50 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 mb-2">
              <DialogTrigger className="text-sm font-medium">
                {texts[type].dialogTitle}
              </DialogTrigger>
            </div>

            <div className="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded">
              Repository: {repository || "not set"}
              {texts[type].specialSetting !== "" && (
                <>
                  , {texts[type].specialSetting}: {specialSettingValue || "all"}
                </>
              )}
            </div>
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-orange-500"
            />
          </div>
        </NodeErrorWrapper>

        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{texts[type].dialogTitle}</DialogTitle>
            <DialogDescription>
              {texts[type].dialogDescription}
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
                      Select the repository to trigger on{" "}
                      {texts[type].webhookType} events.
                    </p>
                  </div>
                  {texts[type].specialSetting !== "" && (
                    <div className="grid gap-2">
                      <Label
                        htmlFor="specialSetting"
                        className="text-sm font-medium"
                      >
                        {texts[type].specialSetting.charAt(0).toUpperCase() +
                          texts[type].specialSetting.slice(1)}
                      </Label>
                      <Select
                        value={specialSettingValue}
                        onValueChange={setSpecialSettingValue}
                        disabled={isLoadingRepos || !isGitlabConnected}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="all" />
                        </SelectTrigger>
                        <SelectContent>
                          {texts[type].specialSettingChoices.map((choice) => (
                            <SelectItem key={choice} value={choice}>
                              {choice}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-gray-500">
                        Select the {texts[type].specialSetting} to trigger on{" "}
                        {texts[type].webhookType} events.
                      </p>
                    </div>
                  )}
                  <div>
                    <Label className="text-sm font-medium">
                      Available Variables
                    </Label>
                    <p className="text-xs text-gray-500">
                      These variables will be available for use in subsequent
                      reactions.
                    </p>
                    {texts[type].variables?.map((varName: string) => (
                      <div
                        key={varName}
                        className="inline-block bg-gray-200 text-gray-800 text-xs font-mono px-2 py-1 rounded mr-2 mt-2"
                      >
                        {varName}
                      </div>
                    ))}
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
    </>
  );
};

export default GitlabAction;
