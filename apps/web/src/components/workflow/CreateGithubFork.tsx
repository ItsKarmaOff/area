import { INodeExecutionError } from "@repo/types";
import { actions } from "@repo/actions";
import { AreaNode } from "@/components/workflow/AreaNode";
import { useEffect, useState } from "react";
import { Label } from "@radix-ui/react-label";
import { githubServices } from "@/services/nodes/github";
import { Input } from "../ui/input";

export function CreateGithubFork({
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
  const [organization, setOrganization] = useState("");
  const [name, setName] = useState("");

  const handleSave = async () => {
    if (!repository) {
      throw new Error("please enter a GitLab repository (format: owner/repo).");
    }
    /*if (!organization) {
      throw new Error("please enter an organization.");
    }
    if (!name) {
      throw new Error("please enter a name.");
    }*/
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      throw new Error("invalid repository format (Use: owner/repo).");
    }
    await githubServices.updateGithubForkNode(props.data.nodeId!, {
      repository,
      organization,
      name,
      default_branch_only: true,
    });
  };

  useEffect(() => {
    githubServices.getGithubForkNode(props.data.nodeId!).then((res) => {
      setRepository(res.repository || "");
      setName(res.name || "");
      setOrganization(res.organization || "");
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
        //backgroundColor="bg-neutral-50"
        borderColor="border-neutral-500"
        hoverTextColor="hover:text-neutral-500"
        subtitle={`Repository: ${repository || "not set"}
        Target Organisation: ${organization || "not set"}
        Target Repository Name: ${name || "not set"}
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
          <Label htmlFor="organization" className="text-sm font-medium">
            Target Organization (optional)
          </Label>
          <Input
            id="organization"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className="border rounded"
            placeholder="organization (leave empty for user account)"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="name" className="text-sm font-medium">
            Target Repository Name (optional)
          </Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border rounded"
            placeholder="target repo name (default: repo-fork)"
          />
        </div>
      </AreaNode>
    </>
  );
}

export default CreateGithubFork;
