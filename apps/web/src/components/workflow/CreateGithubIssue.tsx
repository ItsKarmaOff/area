import { INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { Label } from "@radix-ui/react-label";
import { githubServices } from "@/services/nodes/github";
import { Input } from "../ui/input";

export function CreateGithubIssue({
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
  const action = actions.find((act) => act.id === props.data.type);
  const [repository, setRepository] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const handleSave = async () => {
    if (!repository) {
      throw new Error("please enter a GitLab repository (format: owner/repo).");
    }
    if (!title) {
      throw new Error("please enter an issue title.");
    }
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      throw new Error("invalid repository format (Use: owner/repo).");
    }
    await githubServices.updateGithubCreateIssueNode(props.data.nodeId!, {
      repository,
      title,
      body,
    });
  };

  useEffect(() => {
    githubServices.getGithubCreateIssueNode(props.data.nodeId!).then((res) => {
      setRepository(res.repository || "");
      setTitle(res.title || "");
      setBody(res.body || "");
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
        borderColor="border-neutral-500"
        hoverTextColor="hover:text-neutral-500"
        subtitle={`Repository: ${repository || "not set"}
        Issue Title: ${title || "not set"}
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
            onChange={(e) => setRepository(e.target.value)}
            placeholder="owner/repository (e.g., facebook/react)"
            className="w-full"
          />
          <p className="text-xs text-gray-500">
            Enter the repository in the format: owner/repo
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="title" className="text-sm font-medium">
            Issue Title
          </Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border rounded p-2"
            placeholder="Issue title"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="body" className="text-sm font-medium">
            Issue Body (optional)
          </Label>
          <Input
            id="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="border rounded p-2"
            placeholder="Issue body"
          />
        </div>
      </AreaNode>
    </>
  );
}

export default CreateGithubIssue;
