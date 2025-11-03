import { useAuth } from '@/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery } from '@tanstack/react-query';
import { DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { ServiceType } from '@/types';
import { useEffect, useState } from 'react';
import { toast } from '@backpackapp-io/react-native-toast';
import { slackServices } from '@/services/slack';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { fetchJSON, Methods } from '@/services/fetch';
import { View, Text, ScrollView, Linking } from 'react-native';
import { FocusInput } from '../ui/focus-input';
import { ScrollIndicator, useScrollIndicator } from '../ui/scroll-indicator';

export type SlackNodeType = 'eventSlackMessage' | 'newSlackMessage';

interface ISlackNodeConfiguratorProps {
  type: SlackNodeType;
  data: {
    nodeId?: string;
  };
}

function SlackActions({ type, data: nodeDataProp }: ISlackNodeConfiguratorProps) {
  const { user, isAuthenticated } = useAuth();
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [channels, setChannels] = useState<{ id: string; name: string }[]>([]);
  const [isLoadingChannels, setIsLoadingChannels] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();
  const { data: servicesData } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const texts = {
    eventSlackMessage: {
      dialogDescription: 'Triggered when a new message is posted in a Slack channel',
      webhookType: 'eventSlackMessage' as const,
    },
    newSlackMessage: {
      dialogDescription: 'Send a message to a Slack channel',
      webhookType: 'newSlackMessage' as const,
    },
  };

  // Safely get the current text configuration
  const currentText = texts[type] || texts.eventSlackMessage;

  const { data: nodeData } = useQuery({
    queryKey: ['slackNode', nodeDataProp.nodeId],
    queryFn: () => slackServices.getSlackNode(nodeDataProp.nodeId!),
    enabled: !!nodeDataProp.nodeId,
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
    if (type === 'newSlackMessage' && !message) {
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
          message: type === 'newSlackMessage' ? message : undefined,
        },
      });
      toast.success('Configuration saved!');
    } catch (err) {
      toast.error('Failed to save: ' + (err as Error).message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        onContentSizeChange={onContentSizeChange}
        onLayout={onLayout}>
        <View>
          <DialogDescription>{currentText.dialogDescription}</DialogDescription>

          <View className="mt-4 space-y-4">
            {isSlackConnected ? (
              <View className="rounded-lg border border-green-200 bg-green-50 p-4">
                <View className="mb-4 flex-row items-center">
                  <View className="mr-2 h-3 w-3 rounded-full bg-green-500"></View>
                  <Text className="text-base font-semibold text-green-700">
                    Slack Account Connected
                  </Text>
                </View>

                <View className="grid gap-4 py-4">
                  <View className="grid gap-2">
                    <Label htmlFor="channel">Slack Channel</Label>
                    {isLoadingChannels ? (
                      <Text className="text-sm text-gray-500">Loading channels...</Text>
                    ) : (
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
                              channels.length === 0 ? 'No channels found' : 'Select a channel'
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {channels.map((channel) => (
                            <SelectItem key={channel.id} value={channel.id} label={channel.name}>
                              {channel.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </View>

                  {/* Message input for newSlackMessage */}
                  {type === 'newSlackMessage' && (
                    <View className="grid gap-2">
                      <Label htmlFor="message">Message</Label>
                      <FocusInput
                        label="Message"
                        value={message}
                        onChange={setMessage}
                        placeholder="Enter your message here..."
                        multiline
                        helperText="Enter the message to send to the Slack channel. You can use variables from previous actions."
                      />
                    </View>
                  )}
                </View>

                <View style={{ marginTop: 64 }} className="flex justify-end gap-2">
                  <Button
                    onPress={handleSave}
                    disabled={
                      isSaving || !selectedChannelId || (type === 'newSlackMessage' && !message)
                    }
                    className="bg-gray-800">
                    {isSaving ? 'Saving...' : 'Save'}
                  </Button>
                </View>
              </View>
            ) : (
              <View className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <View className="mb-3 flex-row items-center">
                  <View className="mr-2 h-3 w-3 rounded-full bg-amber-500"></View>
                  <Text className="text-base font-semibold text-amber-700">
                    Slack Account Required
                  </Text>
                </View>
                <Text className="mb-4 text-sm text-amber-600">
                  To use this action, you need to connect your Slack account first.
                </Text>
                <Button
                  className="rounded-lg bg-gray-800 px-4 py-2"
                  onPress={async () => {
                    try {
                      const resp = (await fetchJSON({
                        method: Methods.POST,
                        path: '/services/slack/url',
                        token: '',
                      })) as { url: string };
                      const { url } = resp;
                      Linking.openURL(url);
                    } catch (error) {
                      toast.error('Failed to connect service: ' + (error as Error).message);
                    }
                  }}>
                  <Text className="font-medium text-white">Connect Slack Account</Text>
                </Button>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
      <ScrollIndicator isScrollable={isScrollable} />
    </>
  );
}

export default SlackActions;
