import { Handle, Position } from '@xyflow/react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useEffect, useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Input } from '../ui/input';
import { View, Text } from 'react-native';

interface Channel {
  id: string;
  name: string;
  type: string;
}

export function SendDiscordMessage({
  ...props
}: React.ComponentProps<'div'> & { data: { nodeId: string } }) {
  const [isOpen, setIsOpen] = useState(false);
  const [channelId, setChannelId] = useState('');
  const [message, setMessage] = useState('');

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
    enabled: isOpen,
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
    enabled: !!props.data.nodeId && isOpen,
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
      setIsOpen(false);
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
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <View className="rounded-lg border border-purple-300 bg-white p-4 shadow-sm transition-shadow">
          <DialogTrigger className="text-sm font-medium">Send Discord Message</DialogTrigger>
          {channelId && (
            <Text className="mt-1 truncate text-xs text-gray-500">
              Channel: {channelsData?.find((c: Channel) => c.id === channelId)?.name || channelId}
            </Text>
          )}
          <Handle type="target" position={Position.Left} className="h-3 w-3 bg-purple-500" />
        </View>

        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Send Discord Message</DialogTitle>
            <DialogDescription>Configure the channel and message to send</DialogDescription>
          </DialogHeader>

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
                  onValueChange={(option) => setChannelId(option?.value || '')}>
                  <SelectTrigger>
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
              <Input
                value={message}
                onChangeText={setMessage}
                className="min-h-[100px] w-full rounded border p-2"
                placeholder="Enter your message here..."
                multiline
                textAlignVertical="top"
              />
            </View>
          </View>

          <View className="flex justify-end gap-2">
            <Button variant="outline" onPress={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button
              onPress={handleSave}
              disabled={saveMutation.isPending}
              className="bg-purple-600">
              {saveMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </View>
        </DialogContent>
      </Dialog>
    </>
  );
}
