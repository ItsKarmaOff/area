import { Handle, Position } from "@xyflow/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@radix-ui/react-label";
import { Input } from "../ui/input";
import { INodeExecutionError } from "@repo/types";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

// eslint-disable-next-line no-empty-pattern
export function SendEmail({
  data,
}: React.ComponentProps<"div"> & {
  data: {
    nodeId: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  return (
    <>
      <Dialog>
        <NodeErrorWrapper
          nodeId={data.nodeId}
          error={data.lastExecutionError}
          onErrorClick={data.onErrorClick}
        >
          <div className="border-1 border-black p-2">
            <DialogTrigger>Send a mail</DialogTrigger>
            <Handle type="source" position={Position.Right} />
            <Handle type="target" position={Position.Bottom} />
          </div>
        </NodeErrorWrapper>
        <form>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Send a mail</DialogTitle>
            </DialogHeader>
            <Label htmlFor="to-email">To</Label>
            <Input
              id="to-email"
              name="to"
              type="email"
              placeholder="recipient@example.com"
              required
            />
            <div className="grid gap-3">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                name="subject"
                type="text"
                placeholder="Enter subject"
                required
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="body">Body</Label>
              <textarea
                id="body"
                name="body"
                className="border rounded p-2 w-full min-h-[100px]"
                placeholder="Type your message here..."
                required
              />
            </div>
          </DialogContent>
        </form>
      </Dialog>
    </>
  );
}
