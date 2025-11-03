import { useAuth } from '@/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogHeader,
  DialogDescription,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { ServiceType, INodeExecutionError, FlowType, IAction } from '@/types';
import { useEffect, useState } from 'react';
import { toast } from '@backpackapp-io/react-native-toast';
import { slackServices } from '@/services/slack';
// import { NodeErrorWrapper } from "./NodeErrorWrapper";
import { actions } from '@/actions/actions';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { fetchJSON, Methods } from '@/services/fetch';
import { View, Text, TextInput } from 'react-native';

export type SlackNodeType = 'eventSlackMessage' | 'newSlackMessage';

interface ISlackNodeConfiguratorProps {
  type: SlackNodeType;
  nodeId?: string;
  lastExecutionError?: INodeExecutionError | null;
  onErrorClick?: (nodeId: string) => void;
}

function SlackActions(nodeDataProp: ISlackNodeConfiguratorProps) {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [channels, setChannels] = useState<{ id: string; name: string }[]>([]);
  const [isLoadingChannels, setIsLoadingChannels] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { data: servicesData } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const texts = {
    eventSlackMessage: {
      dialogTitle:
        actions.find((act: IAction) => act.id === FlowType.eventSlackMessage)?.title ||
        'SLACK - Event message received',
      dialogDescription:
        actions.find((act: IAction) => act.id === FlowType.eventSlackMessage)?.description ||
        'Triggered when a new message is posted in a channel',
      variables:
        actions.find((act: IAction) => act.id === FlowType.eventSlackMessage)?.variables || [],
      webhookType: 'eventSlackMessage' as const,
    },
    newSlackMessage: {
      dialogTitle:
        actions.find((act: IAction) => act.id === FlowType.newSlackMessage)?.title ||
        'SLACK - New message',
      dialogDescription:
        actions.find((act: IAction) => act.id === FlowType.newSlackMessage)?.description ||
        'Send a message to a Slack channel',
      variables:
        actions.find((act: IAction) => act.id === FlowType.newSlackMessage)?.variables || [],
      webhookType: 'newSlackMessage' as const,
    },
  };

  // Safely get the current text configuration
  const currentText = texts[nodeDataProp.type] || texts.eventSlackMessage;

  const { data: nodeData } = useQuery({
    queryKey: ['slackNode', nodeDataProp.nodeId],
    queryFn: () => slackServices.getSlackNode(nodeDataProp.nodeId!),
    enabled: !!nodeDataProp.nodeId && isOpen,
  });

  const slackService = servicesData?.find(
    (service) => service.type === ServiceType.slack && !!service.accessToken
  );
  const isSlackConnected = !!slackService;

  useEffect(() => {
    if (nodeData) {
      setSelectedChannelId((nodeData as any).channel || '');
      setMessage((nodeData as any).message || '');
    }
    if (!isSlackConnected) return;
    setIsLoadingChannels(true);
    slackServices
      .getChannels()
      .then(setChannels)
      .catch((err) => {
        toast.error('Failed to fetch Slack channels: ' + err.message);
      })
      .finally(() => setIsLoadingChannels(false));
  }, [nodeData, isSlackConnected, slackService]);

  async function handleSave() {
    if (!isSlackConnected) return;
    if (!selectedChannelId) {
      toast.error('Please select a channel');
      return;
    }
    if (nodeDataProp.type === 'newSlackMessage' && !message) {
      toast.error('Please enter a message');
      return;
    }
    setIsSaving(true);
    try {
      await fetchJSON({
        method: Methods.PUT,
        path: `/services/slack_api/node/${nodeDataProp.nodeId}`,
        token: '',
        body: {
          channel: selectedChannelId,
          webhookType: currentText.webhookType,
          message: nodeDataProp.type === 'newSlackMessage' ? message : undefined,
        },
      });
      toast.success('Slack node updated successfully');
      setIsOpen(false);
    } catch (err) {
      toast.error('Failed to update Slack node: ' + (err as Error).message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <View className="rounded-lg border border-gray-300 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
          <View className="mb-2 flex items-center gap-2">
            <DialogTrigger>
              <Text>{currentText.dialogTitle}</Text>
            </DialogTrigger>
          </View>

          <Text className="rounded bg-gray-50 px-2 py-1 font-mono text-xs text-gray-500">
            Channel:{' '}
            {channels.find((ch) => ch.id === selectedChannelId)?.name ||
              selectedChannelId ||
              'not set'}
          </Text>
        </View>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              <Text>{currentText.dialogTitle}</Text>
            </DialogTitle>
            <DialogDescription>
              <Text>{currentText.dialogDescription}</Text>
            </DialogDescription>
          </DialogHeader>

          <View className="space-y-4">
            {isSlackConnected ? (
              <View className="rounded-lg border border-green-200 bg-green-50 p-4">
                <View className="mb-3 flex items-center gap-2">
                  <View className="h-2 w-2 rounded-full bg-green-500"></View>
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
                        value: selectedChannelId,
                        label:
                          channels.find((ch) => ch.id === selectedChannelId)?.name ||
                          selectedChannelId,
                      }}
                      onValueChange={(option) => option && setSelectedChannelId(option.value)}
                      disabled={!isSlackConnected || channels.length === 0}>
                      <SelectTrigger className="w-full">
                        <SelectValue
                          placeholder={
                            isLoadingChannels
                              ? 'Loading channels...'
                              : channels.length === 0
                                ? 'No channels found'
                                : 'Select a channel'
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {channels.map((channel) => (
                          <SelectItem key={channel.id} value={channel.id} label={channel.name}>
                            <Text>{channel.name}</Text>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Text className="text-xs text-gray-500">
                      Select the channel to trigger on {currentText.webhookType} events.
                    </Text>
                  </View>

                  {/* Message input for newSlackMessage */}
                  {nodeDataProp.type === 'newSlackMessage' && (
                    <View className="grid gap-2">
                      <Label htmlFor="message" className="text-sm font-medium">
                        Message
                      </Label>
                      <TextInput
                        id="message"
                        value={message}
                        onChangeText={setMessage}
                        className="min-h-[100px] w-full rounded border p-2 text-sm"
                        placeholder="Enter your message here. You can use variables like $channel, $content, $author..."
                        multiline
                        numberOfLines={4}
                      />
                      <Text className="text-xs text-gray-500">
                        Use variables from the trigger (e.g., $channel, $content, $author) in your
                        message.
                      </Text>
                    </View>
                  )}

                  <View>
                    <Label className="text-sm font-medium">Available Variables</Label>
                    <Text className="text-xs text-gray-500">
                      These variables will be available for use in subsequent reactions.
                    </Text>
                    {currentText.variables?.map((varName: string) => (
                      <Text
                        key={varName}
                        className="mr-2 mt-2 inline-block rounded bg-gray-200 px-2 py-1 font-mono text-xs text-gray-800">
                        {varName}
                      </Text>
                    ))}
                  </View>
                </View>

                <View className="mt-4 flex justify-end gap-2">
                  <Button variant="outline" onPress={() => setIsOpen(false)} disabled={isSaving}>
                    Cancel
                  </Button>
                  <Button
                    onPress={handleSave}
                    disabled={
                      isSaving ||
                      !selectedChannelId ||
                      (nodeDataProp.type === 'newSlackMessage' && !message)
                    }
                    className="bg-gray-800 text-white hover:bg-gray-900 disabled:opacity-50">
                    {isSaving ? 'Validating...' : 'Save'}
                  </Button>
                </View>
              </View>
            ) : (
              <View className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                <View className="mb-3 flex items-center gap-2">
                  <View className="h-2 w-2 animate-pulse rounded-full bg-yellow-500"></View>
                  <Text className="text-sm font-medium text-yellow-700">
                    Slack Account Not Connected
                  </Text>
                </View>
                <Text className="mb-4 text-sm text-gray-600">
                  Please connect your Slack account to use this trigger.
                </Text>
                <Button
                  variant="outline"
                  onPress={() => {
                    window.location.href = '/user/dashboard';
                  }}
                  className="w-full">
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
