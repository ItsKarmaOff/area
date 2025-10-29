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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useEffect, useState } from "react";
import { fetchJSON, Methods } from "@/services/fetch";
import toast from "react-hot-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { INodeExecutionError } from "@repo/types";
import { NodeErrorWrapper } from "./NodeErrorWrapper";

interface Channel {
  id: string;
  name: string;
  type: string;
}

export function SendDiscordMessage({
  ...props
}: React.ComponentProps<"div"> & {
  data: {
    nodeId: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [channelId, setChannelId] = useState("");
  const [message, setMessage] = useState("");

  const { data: channelsData, isLoading } = useQuery({
    queryKey: ["discordChannels"],
    queryFn: async () => {
      const response = await fetchJSON<{ channels: Channel[] }>({
        method: Methods.GET,
        path: "/services/discord_api/channels",
        token: "",
      });
      return response.channels;
    },
    enabled: isOpen,
  });

  const { data: nodeData } = useQuery({
    queryKey: ["discordNode", props.data.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/discord_api/node/${props.data.nodeId}`,
        token: "",
      });
    },
    enabled: !!props.data.nodeId && isOpen,
  });

  useEffect(() => {
    if (nodeData) {
      setChannelId(nodeData.channelId || "");
      setMessage(nodeData.message || "");
    }
  }, [nodeData]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/discord_api/node/${props.data.nodeId}`,
        token: "",
        body: { channelId, message },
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
    if (!channelId || !message) {
      toast.error("Please select a channel and enter a message");
      return;
    }
    saveMutation.mutate();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <NodeErrorWrapper
          nodeId={props.data.nodeId}
          error={props.data.lastExecutionError}
          onErrorClick={props.data.onErrorClick}
        >
          <div className="border border-purple-300 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
            <DialogTrigger className="text-sm font-medium">
              Send Discord Message
            </DialogTrigger>
            {channelId && (
              <div className="text-xs text-gray-500 mt-1 truncate">
                Channel:{" "}
                {channelsData?.find((c: Channel) => c.id === channelId)?.name ||
                  channelId}
              </div>
            )}
            <Handle
              type="target"
              position={Position.Left}
              className="w-3 h-3 bg-purple-500"
            />
            <Handle
              type="source"
              position={Position.Right}
              className="w-3 h-3 bg-purple-500"
            />
          </div>
        </NodeErrorWrapper>

        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Send Discord Message</DialogTitle>
            <DialogDescription>
              Configure the channel and message to send
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Sélection du channel */}
            <div className="grid gap-2">
              <Label htmlFor="channel">Discord Channel</Label>
              {isLoading ? (
                <div className="text-sm text-gray-500">Loading channels...</div>
              ) : (
                <Select value={channelId} onValueChange={setChannelId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a channel" />
                  </SelectTrigger>
                  <SelectContent>
                    {channelsData?.map((channel: Channel) => (
                      <SelectItem key={channel.id} value={channel.id}>
                        {channel.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Message */}
            <div className="grid gap-2">
              <Label htmlFor="message">Message</Label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="border rounded p-2 w-full min-h-[100px]"
                placeholder="Enter your message here..."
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
              className="bg-purple-600 hover:bg-purple-700"
            >
              {saveMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
