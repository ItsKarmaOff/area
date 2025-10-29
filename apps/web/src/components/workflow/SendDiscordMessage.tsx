import { INodeExecutionError } from "@repo/types";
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
import { gitlabServices } from "@/services/gitlab";
import { discordServices } from "@/services/discord";

interface Channel {
  id: string;
  name: string;
  type: string;
}

export function SendDiscordMessage({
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
  const [channelId, setChannelId] = useState("");
  const [message, setMessage] = useState("");
  const [channels, setChannels] = useState<Channel[]>([]);
  const [isLoadingChannels, setIsLoadingChannels] = useState(false);

  const handleSave = async () => {
    if (!channelId) {
      throw new Error("please enter a channel ID.");
    }
    await discordServices.updateDiscordNode(props.data.nodeId!, {
      channelId,
      message,
    });
  };

  useEffect(() => {
    setIsLoadingChannels(true);
    discordServices
      .getChannels()
      .then((channels) => setChannels(Array.isArray(channels) ? channels : []))
      .catch(() => setChannels([]))
      .finally(() => setIsLoadingChannels(false));
    discordServices.getDiscordNode(props.data.nodeId!).then((res) => {
      setChannelId(res.channelId || "");
      setMessage(res.message || "");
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
        borderColor="border-blue-500"
        hoverTextColor="hover:text-blue-500"
        subtitle={`Channel: ${
          channels.find((c) => c.id === channelId)?.name || "not set"
        }`}
        savingFunction={handleSave}
      >
        <div className="grid gap-2">
          {/* Channel */}
          <Label htmlFor="channel">Discord Channel</Label>
          {isLoadingChannels ? (
            <div className="text-sm text-gray-500">Loading channels...</div>
          ) : (
            <Select value={channelId} onValueChange={setChannelId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a channel" />
              </SelectTrigger>
              <SelectContent>
                {channels?.map((channel: Channel) => (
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
      </AreaNode>
    </>
  );
}

export default SendDiscordMessage;
