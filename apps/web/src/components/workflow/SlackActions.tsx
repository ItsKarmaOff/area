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
import { slackServices } from "@/services/nodes/slack";

export type SlackNodeType = "eventSlackMessage" | "newSlackMessage";

interface ISlackNodeConfiguratorProps {
  type: SlackNodeType;
  data: {
    flowId?: string;
    nodeId?: string;
    type?: string;
    lastExecutionError?: INodeExecutionError | null;
    onErrorClick?: (nodeId: string) => void;
  };
}

function SlackActions({
  type,
  data: nodeDataProp,
}: ISlackNodeConfiguratorProps) {
  const action = actions.find((act) => act.id === type);
  const [selectedChannelId, setSelectedChannelId] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [channels, setChannels] = useState<{ id: string; name: string }[]>([]);
  const [isLoadingChannels, setIsLoadingChannels] = useState(false);

  const handleSave = async () => {
    if (!selectedChannelId) {
      throw new Error("Please select a channel");
    }
    if (type === "newSlackMessage" && !message) {
      throw new Error("Please enter a message");
    }
    await slackServices.updateSlackNode(nodeDataProp.nodeId!, {
      channel: selectedChannelId,
      webhookType: type,
      message: type === "newSlackMessage" ? message : undefined,
    });
  };

  useEffect(() => {
    setIsLoadingChannels(true);
    slackServices
      .getChannels()
      .then((channels) =>
        setChannels(Array.isArray(channels) ? channels : [])
      )
      .catch(() => setChannels([]))
      .finally(() => setIsLoadingChannels(false));
    slackServices.getSlackNode(nodeDataProp.nodeId!).then((res) => {
      setSelectedChannelId(res.channel || "");
      setMessage(res.message || "");
    });
  }, [nodeDataProp.nodeId]);

  if (!action) {
    return <></>;
  }

  const getChannelName = (channelId: string) => {
    return channels.find((ch) => ch.id === channelId)?.name || channelId;
  };

  const getSubtitle = () => {
    if (type === "newSlackMessage") {
      return `Channel: ${getChannelName(selectedChannelId) || "not set"}
Message: ${message ? (message.length > 40 ? message.substring(0, 40) + "..." : message) : "not set"}`;
    }
    return `Channel: ${getChannelName(selectedChannelId) || "not set"}`;
  };

  return (
    <>
      <AreaNode
        action={action}
        node={nodeDataProp}
        borderColor="border-purple-500"
        hoverTextColor="hover:text-purple-500"
        subtitle={getSubtitle()}
        savingFunction={handleSave}
      >
        <div className="grid gap-2">
          {/* Channel */}
          <Label htmlFor="channel">Slack Channel</Label>
          <Select
            value={selectedChannelId}
            onValueChange={setSelectedChannelId}
            disabled={isLoadingChannels || channels.length === 0}
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {selectedChannelId
                  ? getChannelName(selectedChannelId)
                  : isLoadingChannels
                    ? "Loading channels..."
                    : channels.length === 0
                      ? "No channels found"
                      : "Select a channel"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {channels.map((channel) => (
                <SelectItem key={channel.id} value={channel.id}>
                  {channel.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-gray-500">
            {type === "newSlackMessage"
              ? "Select the channel to send messages."
              : "Select the channel to trigger on new messages."}
          </p>
        </div>

        {/* Message input for newSlackMessage */}
        {type === "newSlackMessage" && (
          <div className="grid gap-2">
            <Label htmlFor="message">Message</Label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="border rounded p-2 w-full min-h-[100px] text-sm"
              placeholder="Enter your message here. You can use variables like $channel, $content, $author..."
            />
            <p className="text-xs text-gray-500">
              Use variables from the trigger (e.g., $channel, $content, $author)
              in your message.
            </p>
          </div>
        )}
      </AreaNode>
    </>
  );
}

export default SlackActions;
