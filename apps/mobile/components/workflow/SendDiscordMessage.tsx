import { DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FocusInput } from '~/components/ui/focus-input';
import { View, Text, ScrollView } from 'react-native';
import { ScrollIndicator, useScrollIndicator } from '../ui/scroll-indicator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';

interface Channel {
  id: string;
  name: string;
  type: string;
}

export function SendDiscordMessage({
  ...props
}: React.ComponentProps<'div'> & { data: { nodeId: string } }) {
  const [channelId, setChannelId] = useState('');
  const [message, setMessage] = useState('');
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();

  const { data: channelsData, isLoading } = useQuery({
    queryKey: ['discordChannels'],
    queryFn: async () => {
      const response = await fetchJSON<{ channels: Channel[] }>({
        method: Methods.GET,
        path: '/services/discord_api/channels',
        token: '',
      });
      return response.channels;
    },
    enabled: true,
  });

  const { data: nodeData } = useQuery({
    queryKey: ['discordNode', props.data.nodeId],
    queryFn: async () => {
      return (await fetchJSON({
        method: Methods.GET,
        path: `/services/discord_api/node/${props.data.nodeId}`,
        token: '',
      })) as any;
    },
    enabled: !!props.data.nodeId,
  });

  useEffect(() => {
    if (nodeData) {
      setChannelId(nodeData.channelId || '');
      setMessage(nodeData.message || '');
    }
  }, [nodeData]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/discord_api/node/${props.data.nodeId}`,
        token: '',
        body: { channelId, message },
      });
    },
    onSuccess: () => {
      toast.success('Configuration saved!');
    },
    onError: (error: Error) => {
      toast.error('Failed to save: ' + error.message);
    },
  });

  const handleSave = () => {
    if (!channelId || !message) {
      toast.error('Please select a channel and enter a message');
      return;
    }
    saveMutation.mutate();
  };

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        onContentSizeChange={onContentSizeChange}
        onLayout={onLayout}>
        <View>
          <DialogDescription>Configure the channel and message to send</DialogDescription>

          <View className="grid gap-4 py-4">
            {/* Sélection du channel */}
            <View className="grid gap-2">
              <Label htmlFor="channel">Discord Channel</Label>
              {isLoading ? (
                <Text className="text-sm text-gray-500">Loading channels...</Text>
              ) : (
                <Select
                  value={{
                    value: channelId,
                    label: channelsData?.find((c: Channel) => c.id === channelId)?.name || '',
                  }}
                  onValueChange={(option) => option && setChannelId(option.value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a channel" />
                  </SelectTrigger>
                  <SelectContent>
                    {channelsData?.map((channel: Channel) => (
                      <SelectItem key={channel.id} value={channel.id} label={channel.name}>
                        {channel.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </View>

            {/* Message */}
            <View className="grid gap-2">
              <Label htmlFor="message">Message</Label>
              <FocusInput
                label="Message"
                value={message}
                onChange={setMessage}
                placeholder="Enter your message here..."
                multiline
                helperText="Enter the message to send to the Discord channel"
              />
            </View>
          </View>

          <View style={{ marginTop: 64 }} className="flex justify-end gap-2">
            <Button
              onPress={handleSave}
              disabled={saveMutation.isPending}
              className="bg-purple-600">
              {saveMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </View>
        </View>
      </ScrollView>
      <ScrollIndicator isScrollable={isScrollable} />
    </>
  );
}
