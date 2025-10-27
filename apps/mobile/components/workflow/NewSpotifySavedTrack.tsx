import { useAuth } from '~/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ServiceType } from '@/types';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { View, Text, Linking } from 'react-native';

interface NewSpotifySavedTrackProps {
  data: {
    nodeId?: string;
  };
}

interface SpotifyUrlResponse {
  url: string;
}

export function NewSpotifySavedTrack({ data: nodeDataProp }: NewSpotifySavedTrackProps) {
  const { user, isAuthenticated } = useAuth();

  const { data: servicesData } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const isSpotifyConnected =
    servicesData && servicesData.some((s) => s.type === ServiceType.spotify);

  const handleConnectSpotify = async () => {
    try {
      const resp = (await fetchJSON({
        method: Methods.POST,
        path: '/services/spotify/url',
        token: '',
      })) as SpotifyUrlResponse;
      const { url } = resp;
      await Linking.openURL(url);
    } catch (error) {
      toast.error('Failed to connect service: ' + (error as Error).message);
    }
  };

  return (
    <View className="grid gap-4 py-4">
      <Text className="mb-2 text-base font-semibold">Spotify - New saved track</Text>
      <Text className="mb-4 text-gray-700">
        Triggered when you save a new track to your Spotify library.
      </Text>
      {isSpotifyConnected ? (
        <View className="mb-2 rounded-lg border border-green-200 bg-green-50 p-4">
          <View className="mb-2 flex flex-row items-center gap-2">
            <View className="h-2 w-2 rounded-full bg-green-500" />
            <Text className="font-semibold text-green-700">Spotify Account Connected</Text>
          </View>
          <Text className="text-sm text-gray-700">
            This trigger will activate when you save a new track to your library.
          </Text>
        </View>
      ) : (
        <View className="mb-2 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <View className="mb-2 flex flex-row items-center gap-2">
            <View className="h-2 w-2 rounded-full bg-amber-500" />
            <Text className="font-semibold text-amber-700">Spotify Account Required</Text>
          </View>
          <Text className="mb-3 text-sm text-amber-700">
            To use this trigger, you need to connect your Spotify account first.
          </Text>
          <Button onPress={handleConnectSpotify} className="bg-green-600">
            Connect Spotify Account
          </Button>
        </View>
      )}
    </View>
  );
}
