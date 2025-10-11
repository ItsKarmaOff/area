import { useAuth } from '~/context/auth';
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
import { Handle, Position } from '@xyflow/react';
import { Button } from '../ui/button';
import { ServiceType } from '@/types';
import { useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { View, Text, Linking } from 'react-native';

interface DiscordUrlResponse {
  url: string;
}

function NewDiscordMessage() {
  const { user, isAuthenticated } = useAuth();
  const [discordInfo, setDiscordInfo] = useState<{ username: string } | null>(null); // @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ...

  const { data } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const handleDialogOpenChange = async (open: boolean) => {
    if (open && !discordInfo) {
      try {
        console.log('Fetching Discord info...');
        const res = await areaServices.getServiceInformations('discord');
        console.log('Discord info received:', res);
        setDiscordInfo(res as { username: string }); // @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ...
      } catch (error) {
        console.error('Error fetching Discord info:', error);
      }
    }
  };

  const handleSubscribe = async () => {
    if (!data) return;
    const srv = data.find((serv) => serv.type === ServiceType.discord);
    if (!srv) return;

    try {
      await fetchJSON({
        method: Methods.GET,
        path: `/services/discord_api/${srv._id}/subscribe`,
        token: '',
      });
      toast.success('Subscribed to Discord events!');
    } catch (err) {
      toast.error('Failed to subscribe to Discord events');
    }
  };

  return (
    <View>
      <Dialog onOpenChange={handleDialogOpenChange}>
        <View className="border-1 rounded-lg border-purple-300 p-2">
          <DialogTrigger>Discord message received</DialogTrigger>
          <Handle type="source" position={Position.Right} />
          <Handle type="target" position={Position.Bottom} />
        </View>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Discord - Message received</DialogTitle>
            <DialogDescription>
              Triggered when a message is posted in a Discord channel.
            </DialogDescription>
          </DialogHeader>
          <View className="space-y-4">
            {data && data.some((s) => s.type === ServiceType.discord) ? (
              <View className="rounded-lg border border-green-200 bg-green-50 p-4">
                <View className="mb-3 flex items-center gap-2">
                  <View className="h-2 w-2 rounded-full bg-green-500"></View>
                  <Text className="text-sm font-medium text-green-700">
                    Discord Account Connected
                  </Text>
                </View>
                {discordInfo ? (
                  <View className="space-y-2">
                    <View className="flex items-center gap-2">
                      <Text className="text-sm text-gray-600">Username:</Text>
                      <Text className="rounded border bg-white px-2 py-1 font-mono text-sm">
                        {discordInfo.username || 'Not available'}{' '}
                        {/* @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ... */}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View className="flex items-center gap-2">
                    <View className="h-4 w-4 animate-spin rounded-full border-2 border-green-500 border-t-transparent"></View>
                    <Text className="text-sm text-gray-600">Loading account information...</Text>
                  </View>
                )}
                <Button
                  size="sm"
                  className="mt-3 bg-purple-600"
                  onPress={handleSubscribe}>
                  Subscribe to Events
                </Button>
              </View>
            ) : (
              <View className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <View className="mb-2 flex items-center gap-2">
                  <View className="h-2 w-2 rounded-full bg-amber-500"></View>
                  <Text className="text-sm font-medium text-amber-700">
                    Discord Account Required
                  </Text>
                </View>
                <Text className="mb-3 text-sm text-amber-600">
                  To use this trigger, you need to connect your Discord account first.
                </Text>
                <Button
                  size="sm"
                  className="bg-purple-600"
                  onPress={async () => {
                    try {
                      const resp = (await fetchJSON({
                        method: Methods.POST,
                        path: '/services/discord/url',
                        token: '',
                      })) as DiscordUrlResponse;
                      const { url } = resp;
                      Linking.openURL(url);
                    } catch (error) {
                      toast.error('Failed to connect service: ' + (error as Error).message);
                    }
                  }}>
                  Connect Discord Account
                </Button>
              </View>
            )}
          </View>
        </DialogContent>
      </Dialog>
    </View>
  );
}

export default NewDiscordMessage;
