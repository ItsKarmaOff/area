import { useAuth } from '~/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ServiceType } from '@/types';
import { useState, useEffect } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { Label } from '@/components/ui/label';
import { FocusInput } from '~/components/ui/focus-input';
import { View, Text, Linking, ScrollView } from 'react-native';
import { ScrollIndicator, useScrollIndicator } from '~/components/ui/scroll-indicator';

interface AddSpotifyTrackToPlaylistProps {
  data: {
    nodeId?: string;
  };
}

interface SpotifyUrlResponse {
  url: string;
}

export function AddSpotifyTrackToPlaylist({ data: nodeDataProp }: AddSpotifyTrackToPlaylistProps) {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [playlistId, setPlaylistId] = useState('');
  const [error, setError] = useState('');
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();

  const { data: servicesData } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const { data: nodeData } = useQuery({
    queryKey: ['spotifyNode', nodeDataProp.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/spotify_api/node/${nodeDataProp.nodeId}`,
        token: '',
      });
    },
    enabled: !!nodeDataProp.nodeId,
  });

  useEffect(() => {
    if (nodeData) {
      setPlaylistId((nodeData as any).playlistId || '');
    }
  }, [nodeData]);

  const isSpotifyConnected =
    servicesData && servicesData.some((s) => s.type === ServiceType.spotify);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/spotify_api/node/${nodeDataProp.nodeId}`,
        token: '',
        body: { playlistId },
      });
    },
    onSuccess: () => {
      toast.success('Configuration saved!');
      queryClient.invalidateQueries({ queryKey: ['spotifyNode', nodeDataProp.nodeId] });
    },
    onError: (error: Error) => {
      setError('Failed to save: ' + error.message);
      toast.error('Failed to save: ' + error.message);
    },
  });

  const handleSave = () => {
    if (!playlistId) {
      setError('Please provide a playlist ID');
      toast.error('Please provide a playlist ID');
      return;
    }
    setError('');
    saveMutation.mutate();
  };

  const handleConnectSpotify = async () => {
    try {
      const resp = (await fetchJSON({
        method: Methods.POST,
        path: '/services/spotify/url',
        token: '',
      })) as SpotifyUrlResponse;
      const { url } = resp;
      Linking.openURL(url);
      toast.success('Opening Spotify connection...');
    } catch (error) {
      setError('Failed to connect service: ' + (error as Error).message);
      toast.error('Failed to connect service: ' + (error as Error).message);
    }
  };

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        onContentSizeChange={onContentSizeChange}
        onLayout={onLayout}>
        <View>
          <View className="grid gap-4 py-4">
            <Text className="mb-2 text-base font-semibold">Spotify - Add track to playlist</Text>
            <Text className="mb-4 text-gray-700">Add a track to a specified Spotify playlist.</Text>

            <View className="grid gap-2">
              <Label>Spotify Account</Label>
              {isSpotifyConnected ? (
                <View className="mb-2 rounded-lg border border-green-200 bg-green-50 p-4">
                  <Text className="mb-2 font-semibold text-green-700">
                    Spotify Account Connected
                  </Text>
                </View>
              ) : (
                <View className="mb-2 rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <Text className="mb-2 font-semibold text-amber-700">
                    Spotify Account Required
                  </Text>
                  <Text className="mb-3 text-amber-600">
                    To use this action, you need to connect your Spotify account first.
                  </Text>
                  <Button onPress={handleConnectSpotify} className="bg-green-600">
                    Connect Spotify Account
                  </Button>
                </View>
              )}
            </View>

            <View className="grid gap-2">
              <FocusInput
                label="Playlist ID"
                value={playlistId}
                onChange={setPlaylistId}
                placeholder="37i9dQZF1DXcBWIGoYBM5M"
              />
              <Text className="text-xs text-gray-500">Find the playlist ID in the Spotify URL</Text>
            </View>

            {error ? <Text className="mb-2 text-sm text-red-600">{error}</Text> : null}
          </View>

          <View className="flex justify-end gap-2">
            <Button
              onPress={handleSave}
              disabled={saveMutation.isPending || !isSpotifyConnected}
              className="bg-green-600">
              {saveMutation.isPending ? 'Saving...' : 'Save Configuration'}
            </Button>
          </View>
        </View>
      </ScrollView>
      <ScrollIndicator isScrollable={isScrollable} />
    </>
  );
}
