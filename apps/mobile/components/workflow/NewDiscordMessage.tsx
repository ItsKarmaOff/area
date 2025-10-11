import { useAuth } from '~/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery } from '@tanstack/react-query';
import {
  DialogDescription,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { ServiceType } from '@/types';
import React, { useState } from 'react';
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

  // Fetch Discord info on component mount
  React.useEffect(() => {
    if (isAuthenticated && !discordInfo) {
      const fetchDiscordInfo = async () => {
        try {
          console.log('Fetching Discord info...');
          const res = await areaServices.getServiceInformations('discord');
          console.log('Discord info received:', res);
          setDiscordInfo(res as { username: string });
        } catch (error) {
          console.error('Error fetching Discord info:', error);
        }
      };
      fetchDiscordInfo();
    }
  }, [isAuthenticated, discordInfo]);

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
      <DialogDescription>
        Triggered when a message is posted in a Discord channel.
      </DialogDescription>
      <View className="space-y-4 mt-4">
            {data && data.some((s) => s.type === ServiceType.discord) ? (
              <View className="rounded-lg border border-green-200 bg-green-50 p-4">
                <View className="mb-4 flex-row items-center">
                  <View className="h-3 w-3 rounded-full bg-green-500 mr-2"></View>
                  <Text className="text-base font-semibold text-green-700">
                    Discord Account Connected
                  </Text>
                </View>
                {discordInfo ? (
                  <View className="mb-4">
                    <View className="flex-row items-center mb-2">
                      <Text className="text-sm text-gray-600 mr-2">Username:</Text>
                      <View className="rounded border bg-white px-3 py-2">
                        <Text className="font-mono text-sm text-gray-800">
                          {discordInfo.username || 'Not available'}
                        </Text>
                      </View>
                    </View>
                  </View>
                ) : (
                  <View className="flex-row items-center mb-4">
                    <View className="h-4 w-4 rounded-full border-2 border-green-500 border-t-transparent mr-2"></View>
                    <Text className="text-sm text-gray-600">Loading account information...</Text>
                  </View>
                )}
                <Button className="bg-purple-600 px-4 py-2 rounded-lg" onPress={handleSubscribe}>
                  <Text className="text-white font-medium">Subscribe to Events</Text>
                </Button>
              </View>
            ) : (
              <View className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <View className="mb-3 flex-row items-center">
                  <View className="h-3 w-3 rounded-full bg-amber-500 mr-2"></View>
                  <Text className="text-base font-semibold text-amber-700">
                    Discord Account Required
                  </Text>
                </View>
                <Text className="mb-4 text-sm text-amber-600">
                  To use this trigger, you need to connect your Discord account first.
                </Text>
                <Button
                  className="bg-purple-600 px-4 py-2 rounded-lg"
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
                  <Text className="text-white font-medium">Connect Discord Account</Text>
                </Button>
              </View>
            )}
      </View>
    </View>
  );
}

export default NewDiscordMessage;
