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

// eslint-disable-next-line no-empty-pattern
export function ReceiveGoogleEmail({}: React.ComponentProps<"div"> & {
  data: { nodeId: string };
}) {
  return (
    <>
      <Dialog>
        <div className="border-1 border-black p-2">
          <DialogTrigger>Receive a mail</DialogTrigger>
          <Handle type="source" position={Position.Right} />
          <Handle type="target" position={Position.Bottom} />
        </div>
        <form>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Receive a mail</DialogTitle>
            </DialogHeader>
            <Label htmlFor="to-email">To</Label>
            <Input
              id="to-email"
              name="to"
              type="email"
              placeholder="recipient@example.com"
              required
            />
          </DialogContent>
        </form>
      </Dialog>
    </>
  );
}
