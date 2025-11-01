import { useAuth } from "@/context/auth";
import { areaServices } from "@/services/areaService";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogHeader,
  DialogDescription,
} from "../ui/dialog";
import { Handle, Position } from "@xyflow/react";
import { Button } from "../ui/button";
import { ServiceType, INodeExecutionError, FlowType, IAction } from "@/types";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { slackServices } from "@/services/slack";
// import { NodeErrorWrapper } from "./NodeErrorWrapper";
import { actions } from "@/actions/actions";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { fetchJSON, Methods } from "@/services/fetch";
import { View, Text, TextInput } from "react-native";


export type SlackNodeType =
  | "eventSlackMessage"
  | "newSlackMessage";

interface ISlackNodeConfiguratorProps {
  type: SlackNodeType;
  nodeId?: string;
  lastExecutionError?: INodeExecutionError | null;
  onErrorClick?: (nodeId: string) => void;
}

function SlackActions(nodeDataProp: ISlackNodeConfiguratorProps) {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [channels, setChannels] = useState<{ id: string, name: string }[]>([]);
  const [isLoadingChannels, setIsLoadingChannels] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { data: servicesData } = useQuery({
    queryKey: ["services"],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const texts = {
    eventSlackMessage: {
      dialogTitle: actions.find((act: IAction) => act.id === FlowType.eventSlackMessage)?.title,
      dialogDescription: actions.find((act: IAction) => act.id === FlowType.eventSlackMessage)?.description,
      variables: actions.find((act: IAction) => act.id === FlowType.eventSlackMessage)?.variables,
      webhookType: "eventSlackMessage"
    },
    newSlackMessage: {
      dialogTitle: actions.find((act: IAction) => act.id === FlowType.newSlackMessage)?.title,
      dialogDescription: actions.find((act: IAction) => act.id === FlowType.newSlackMessage)?.description,
      variables: actions.find((act: IAction) => act.id === FlowType.newSlackMessage)?.variables,
      webhookType: "newSlackMessage"
    }
  };

  const { data: nodeData } = useQuery({
    queryKey: ["slackNode", nodeDataProp.nodeId],
    queryFn: () => slackServices.getSlackNode(nodeDataProp.nodeId!),
    enabled: !!nodeDataProp.nodeId && isOpen,
  });

  const slackService = servicesData?.find((service) => service.type === ServiceType.slack && !!service.accessToken);
  const isSlackConnected = !!slackService;

  useEffect(() => {
    if (nodeData) {
      setSelectedChannel((nodeData as any).channel || "");
      setMessage((nodeData as any).message || "");
    }
    if (!isSlackConnected) return;
    setIsLoadingChannels(true);
    slackServices.getChannels().then(setChannels).catch((err) => {
      toast.error("Failed to fetch Slack channels: " + err.message);
    }).finally(() => setIsLoadingChannels(false));
  }, [nodeData, isSlackConnected, slackService]);

  async function handleSave() {
    if (!isSlackConnected) return;
    if (!selectedChannel) {
      toast.error("Please select a channel");
      return;
    }
    if (nodeDataProp.type === "newSlackMessage" && !message) {
      toast.error("Please enter a message");
      return;
    }
    setIsSaving(true);
    try {
      await fetchJSON({
        method: Methods.PUT,
        path: `/services/slack_api/node/${nodeDataProp.nodeId}`,
        token: "",
        body: {
          channel: selectedChannel,
          webhookType: texts[nodeDataProp.type].webhookType,
          message: nodeDataProp.type === "newSlackMessage" ? message : undefined
        },
      });
      toast.success("Slack node updated successfully");
      setIsOpen(false);

    } catch (err) {
      toast.error("Failed to update Slack node: " + (err as Error).message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <View className="border border-gray-300 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
          <View className="flex items-center gap-2 mb-2">
            <DialogTrigger>{texts[nodeDataProp.type].dialogTitle}</DialogTrigger>
          </View>

          <Text className="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded">
            Channel: {selectedChannel || "not set"}
          </Text>
          <Handle
            type={nodeDataProp.type === "newSlackMessage" ? "target" : "source"}
            position={nodeDataProp.type === "newSlackMessage" ? Position.Left : Position.Right}
            className="w-3 h-3 bg-gray-700"
          />
        </View>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{texts[nodeDataProp.type].dialogTitle}</DialogTitle>
            <DialogDescription>
              {texts[nodeDataProp.type].dialogDescription}
            </DialogDescription>
          </DialogHeader>

          <View className="space-y-4">
            {isSlackConnected ? (
              <View className="p-4 border rounded-lg bg-green-50 border-green-200">
                <View className="flex items-center gap-2 mb-3">
                  <View className="w-2 h-2 bg-green-500 rounded-full"></View>
                  <Text className="text-sm font-medium text-green-700">
                    Slack Account Connected
                  </Text>
                </View>

                <View className="grid gap-4 py-4">
                  <View className="grid gap-2">
                    <Label htmlFor="channel" className="text-sm font-medium">
                      Channel
                    </Label>
                    <Select
                      value={{
                        value: selectedChannel,
                        label: selectedChannel
                      }}
                      onValueChange={(option) => option && setSelectedChannel(option.value)}
                      disabled={
                        !isSlackConnected ||
                        channels.length === 0
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue
                          placeholder={
                            isLoadingChannels
                              ? "Loading channels..."
                              : channels.length === 0
                                ? "No channels found"
                                : "Select a channel"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {channels.map((channel) => (
                          <SelectItem
                            key={channel.id}
                            value={channel.name}
                            label={channel.name}
                          >
                            {channel.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Text className="text-xs text-gray-500">
                      Select the channel to trigger on{" "}
                      {texts[nodeDataProp.type].webhookType} events.
                    </Text>
                  </View>

                  {/* Message input for newSlackMessage */}
                  {nodeDataProp.type === "newSlackMessage" && (
                    <View className="grid gap-2">
                      <Label htmlFor="message" className="text-sm font-medium">
                        Message
                      </Label>
                      <TextInput
                        id="message"
                        value={message}
                        onChangeText={setMessage}
                        className="border rounded p-2 w-full min-h-[100px] text-sm"
                        placeholder="Enter your message here. You can use variables like $channel, $content, $author..."
                        multiline
                        numberOfLines={4}
                      />
                      <Text className="text-xs text-gray-500">
                        Use variables from the trigger (e.g., $channel, $content, $author) in your message.
                      </Text>
                    </View>
                  )}

                  <View>
                    <Label className="text-sm font-medium">
                      Available Variables
                    </Label>
                    <Text className="text-xs text-gray-500">
                      These variables will be available for use in subsequent
                      reactions.
                    </Text>
                    {texts[nodeDataProp.type].variables?.map((varName: string) => (
                      <Text
                        key={varName}
                        className="inline-block bg-gray-200 text-gray-800 text-xs font-mono px-2 py-1 rounded mr-2 mt-2"
                      >
                        {varName}
                      </Text>
                    ))}
                  </View>
                </View>

                <View className="flex justify-end gap-2 mt-4">
                  <Button
                    variant="outline"
                    onPress={() => setIsOpen(false)}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button
                    onPress={handleSave}
                    disabled={isSaving || !selectedChannel || (nodeDataProp.type === "newSlackMessage" && !message)}
                    className="bg-gray-800 hover:bg-gray-900 text-white disabled:opacity-50"
                  >
                    {isSaving ? "Validating..." : "Save"}
                  </Button>
                </View>
              </View>


            ) : (
              <View className="p-4 border rounded-lg bg-yellow-50 border-yellow-200">
                <View className="flex items-center gap-2 mb-3">
                  <View className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></View>
                  <Text className="text-sm font-medium text-yellow-700">
                    Slack Account Not Connected
                  </Text>
                </View>
                <Text className="text-sm text-gray-600 mb-4">
                  Please connect your Slack account to use this trigger.
                </Text>
                <Button
                  variant="outline"
                  onPress={() => {
                    window.location.href = "/user/dashboard";
                  }}
                  className="w-full"
                >
                  Go to Dashboard
                </Button>
              </View>
            )}
          </View>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default SlackActions;

