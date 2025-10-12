import { useAuth } from '~/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../ui/button';
import { ServiceType } from '~/types';
import { useEffect, useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { microsoftServices } from '@/services/microsoft';
import { View, Text, Linking } from 'react-native';
import { Label } from '@/components/ui/label';
import { DialogDescription } from '~/components/ui/dialog';

interface MicrosoftResponse {
  url: string;
}

export function NewOutlookMailReceived() {
  const { user, isAuthenticated } = useAuth();
  const { data } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });
  const [msUser, setMsUser] = useState<{
    mail: string;
    userPrincipalName: string;
    displayName: string;
  } | null>(null);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function subscribe() {
      if (!data) return;
      const srv = data.find((serv) => serv.type === ServiceType.microsoft);
      if (!srv) return;
      setIsSubscribing(true);
      setError('');
      try {
        await microsoftServices.subscribeToOutlook(String(srv._id));
        toast.success('Subscription to Outlook successful!');
      } catch (err) {
        setError('Failed to subscribe to Outlook: ' + (err as Error).message);
        toast.error('Failed to subscribe to Outlook: ' + (err as Error).message);
      } finally {
        setIsSubscribing(false);
      }
    }
    subscribe();
  }, [data]);

  useEffect(() => {
    async function fetchMsUser() {
      try {
        const res = await areaServices.getServiceInformations('microsoft');
        setMsUser(
          res as {
            mail: string;
            userPrincipalName: string;
            displayName: string;
          }
        );
      } catch (error) {
        setMsUser(null);
      }
    }
    fetchMsUser();
  }, [data]);

  const isConnected = data && data.some((s) => s.type === ServiceType.microsoft);

  return (
    <View>
      <DialogDescription>
        Triggered when a mail is received on your Outlook account.
      </DialogDescription>
      <View className="grid gap-2">
        <Label>Microsoft Account</Label>
        {isConnected ? (
          <View className="mb-2 rounded-lg border border-green-200 bg-green-50 p-4">
            <Text className="mb-2 font-semibold text-green-700">Microsoft Account Connected</Text>
            {msUser ? (
              <View className="gap-1">
                <Text className="text-xs text-gray-700">{msUser.displayName}</Text>
                <Text className="text-xs text-gray-700">{msUser.mail}</Text>
                <Text className="text-xs text-gray-700">{msUser.userPrincipalName}</Text>
              </View>
            ) : (
              <Text className="text-xs text-gray-500">Loading account info...</Text>
            )}
          </View>
        ) : (
          <View className="mb-2 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
            <Text className="mb-2 font-semibold text-yellow-700">
              Microsoft Account Not Connected
            </Text>
            <Text className="text-yellow-700">
              Please connect your Microsoft account to use this trigger.
            </Text>
          </View>
        )}
      </View>
      {error ? <Text className="mb-2 text-sm text-red-600">{error}</Text> : null}
      <View className="mt-4 flex flex-row justify-end gap-2">
        <Button
          onPress={() => Linking.openURL('https://outlook.live.com/mail/')}
          disabled={isSubscribing || !isConnected}
          className="bg-blue-600">
          {isSubscribing ? 'Subscribing...' : 'Open Outlook'}
        </Button>
      </View>
    </View>
  );
}

export default NewOutlookMailReceived;
