import { Handle, Position } from "@xyflow/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@radix-ui/react-label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { useMutation, useQuery } from "@tanstack/react-query";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { INodeExecutionError } from "@repo/types";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

export function SendGoogleEmail({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    nodeId: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const { data: nodeData } = useQuery({
    queryKey: ["googleNode", props.data.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/google_api/node/${props.data.nodeId}`,
        token: "",
      });
    },
    enabled: !!props.data.nodeId && isOpen,
  });

  useEffect(() => {
    if (nodeData) {
      setTo(nodeData.to || "");
      setSubject(nodeData.subject || "");
      setMessage(nodeData.message || "");
    }
  }, [nodeData]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/google_api/node/${props.data.nodeId}`,
        token: "",
        body: { to, subject, message },
      });
    },
    onSuccess: () => {
      toast.success("Configuration saved!");
      setIsOpen(false);
    },
    onError: (error: Error) => {
      toast.error("Failed to save: " + error.message);
    },
  });

  const handleSave = () => {
    if (!to || !subject || !message) {
      toast.error("Please fill all fields");
      return;
    }
    saveMutation.mutate();
  };

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <NodeErrorWrapper
          nodeId={props.data.nodeId}
          error={props.data.lastExecutionError}
          onErrorClick={props.data.onErrorClick}
        >
          <div className="border border-red-300 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
            <DialogTrigger className="text-sm font-medium text-gray-700 hover:text-red-600">
              Send Gmail
            </DialogTrigger>
            {to && (
              <div className="text-xs text-gray-500 mt-1 truncate">
                To: {to}
              </div>
            )}
            <Handle
              type="target"
              position={Position.Left}
              className="w-3 h-3 bg-red-500"
            />
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-red-500"
            />
          </div>
        </NodeErrorWrapper>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Gmail - Send Email</DialogTitle>
            <DialogDescription>
              Compose and send an email via Gmail.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-3">
              <Label htmlFor="to-email" className="text-sm font-medium">
                To
              </Label>
              <Input
                id="to-email"
                name="to"
                type="email"
                placeholder="recipient@example.com"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="subject" className="text-sm font-medium">
                Subject
              </Label>
              <Input
                id="subject"
                name="subject"
                type="text"
                placeholder="Enter subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="message" className="text-sm font-medium">
                Message
              </Label>
              <Textarea
                id="message"
                name="message"
                className="min-h-[120px]"
                placeholder="Type your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {saveMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
