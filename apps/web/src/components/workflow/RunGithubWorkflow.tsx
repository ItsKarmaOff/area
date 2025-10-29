import { INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { Label } from "@radix-ui/react-label";
import { githubServices } from "@/services/github";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function RunGithubWorkflow({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    flowId?: string;
    nodeId?: string;
    type?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const action = actions.find((act) => act.id === props.data.type);
  const [repository, setRepository] = useState("");
  const [workflowId, setWorkflowId] = useState("");
  const [ref, setRef] = useState("main");
  const [inputsJson, setInputsJson] = useState("");
  const [isLoadingWorkflows, setIsLoadingWorkflows] = useState(false);
  const [workflows, setWorkflows] = useState<
    { id: number; name: string; path: string }[]
  >([]);

  const handleSave = async () => {
    if (!repository) {
      throw new Error("please enter a GitLab repository (format: owner/repo).");
    }
    if (!workflowId) {
      throw new Error("please enter a workflow ID.");
    }
    if (!ref) {
      throw new Error("please enter a branch/tag/commit ref.");
    }
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      throw new Error("invalid repository format (Use: owner/repo).");
    }
    let inputs: Record<string, string | number | boolean> | undefined;
    if (inputsJson.trim()) {
      try {
        inputs = JSON.parse(inputsJson);
      } catch (error) {
        throw new Error("invalid JSON format for inputs.");
      }
      if (typeof inputs !== "object" || Array.isArray(inputs)) {
        throw new Error("inputs must be a valid JSON object.");
      }
    }
    await githubServices.updateGithubRunWorkflowNode(props.data.nodeId!, {
      repository,
      workflowId,
      ref,
      inputs: inputs || undefined,
    });
  };

  useEffect(() => {
    console.log("ici");
    githubServices.getGithubRunWorkflowNode(props.data.nodeId!).then((res) => {
      setRepository(res.repository || "");
      setWorkflowId(res.workflowId || "");
      setRef(res.ref || "");
      if (res.inputs) {
        setInputsJson(JSON.stringify(res.inputs, null, 2));
      }
      if (res.repository) {
        setIsLoadingWorkflows(true);
        githubServices
          .listWorkflows(res.repository)
          .then((workflows) =>
            setWorkflows(
              Array.isArray(workflows.workflows) ? workflows.workflows : []
            )
          )
          .catch(() => setWorkflows([]))
          .finally(() => setIsLoadingWorkflows(false));
      }
    });
  }, [githubServices]);

  if (!action) {
    return <></>;
  }

  return (
    <>
      <AreaNode
        action={action}
        node={props.data}
        borderColor="border-gray-500"
        hoverTextColor="hover:text-gray-500"
        subtitle={`Repository: ${repository || "not set"}
        Workflow ID: ${workflowId || "not set"}
        Ref: ${ref || "not set"}
        `}
        savingFunction={handleSave}
      >
        <div className="grid gap-2">
          <Label htmlFor="repository" className="text-sm font-medium">
            Repository
          </Label>
          <Input
            id="repository"
            value={repository}
            onChange={(e) => {
              setRepository(e.target.value);
              setIsLoadingWorkflows(true);
              githubServices
                .listWorkflows(e.target.value)
                .then((workflows) =>
                  setWorkflows(
                    Array.isArray(workflows.workflows)
                      ? workflows.workflows
                      : []
                  )
                )
                .catch(() => setWorkflows([]))
                .finally(() => setIsLoadingWorkflows(false));
            }}
            placeholder="owner/repository (e.g., facebook/react)"
            className="w-full"
          />
          <p className="text-xs text-gray-500">
            Enter the repository in the format: owner/repo
          </p>
        </div>

        <div className="grid gap-2">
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
                  <SelectItem key={workflow.id} value={workflow.id.toString()}>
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

        <div className="grid gap-2">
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
        </div>

        <div className="grid gap-2">
          <Label htmlFor="inputs" className="text-sm font-medium">
            Workflow Inputs (optional)
          </Label>
          <textarea
            id="inputs"
            value={inputsJson}
            onChange={(e) => setInputsJson(e.target.value)}
            className="border rounded p-2 w-full min-h-[120px] font-mono text-sm resize-y"
            placeholder={`{
  "environment": "production",
  "debug": true
}`}
          />
          <p className="text-xs text-gray-500">
            JSON object with workflow input parameters. Leave empty if not
            needed.
          </p>
        </div>
      </AreaNode>
    </>
  );
}

export default RunGithubWorkflow;
