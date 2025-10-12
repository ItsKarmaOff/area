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
import { Button } from '../ui/button';
import { ServiceType } from '~/types';
import { useEffect, useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { microsoftServices } from '@/services/microsoft';
import { View, Text, Linking } from 'react-native';

interface MicrosoftResponse {
  url: string;
}

function NewOutlookMailReceived() {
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
  } | null>(null); // @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ...

  useEffect(() => {
    async function subscribe() {
      if (!data) return;
      const srv = data.find((serv) => serv.type === ServiceType.microsoft);
      if (!srv) return;
      console.log('Going to subscribe to outlook');
      try {
        await microsoftServices.subscribeToOutlook(String(srv._id));
        toast.success('CEST OK LA SUBSCRIPTION');
      } catch (err) {
        toast.error('Failed to subscribe to outlook: ' + (err as Error).message);
      }
    }
    subscribe();
  }, [data]);

  const handleDialogOpenChange = async (open: boolean) => {
    if (open && !msUser) {
      try {
        console.log('Fetching Microsoft user info...');
        const res = await areaServices.getServiceInformations('microsoft');
        console.log('Microsoft user info received:', res);
        setMsUser(
          res as {
            mail: string;
            userPrincipalName: string;
            displayName: string;
          }
        ); // @TEMP -> Type IMicrosoftInfo | IDiscordInfo | ...
      } catch (error) {
        console.error('Error fetching Microsoft info:', error);
      }
    }
  };

  return (
    <View>
      <Dialog onOpenChange={handleDialogOpenChange}>
        <View className="border-1 rounded-lg border-blue-300 p-2">
          <DialogTrigger asChild>
            <Button className="bg-transparent p-0" onPress={() => {}}>
              <Text>Outlook mail received</Text>
            </Button>
          </DialogTrigger>
          {/* Remplacement des Handle web par des vues stylisées natives */}
          <View className="mt-2 h-3 w-3 self-end rounded-full bg-blue-400" />
          <View className="mt-2 h-3 w-3 self-end rounded-full bg-blue-400" />
        </View>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Outlook - mail received</DialogTitle>
            <DialogDescription>
              Triggered when a mail is received on your outlook mail.
            </DialogDescription>
          </DialogHeader>
          <View className="space-y-4">
            {data && data.some((s) => s.type === ServiceType.microsoft) ? (
              <View className="rounded-lg border border-green-200 bg-green-50 p-4">
                <View className="mb-3 flex items-center gap-2">
                  <View className="h-2 w-2 rounded-full bg-green-500"></View>
                  <Text className="text-sm font-medium text-green-700">
                    Microsoft Account Connected
                  </Text>
                </View>
                {msUser ? (
                  <View className="space-y-2">
                    <View className="flex items-center gap-2">
                      <Text className="text-sm text-gray-600">Email:</Text>
                      <Text className="rounded border bg-white px-2 py-1 font-mono text-sm">
                        {msUser.mail || msUser.userPrincipalName || 'Not available'}
                      </Text>
                    </View>
                    {msUser.displayName && (
                      <View className="flex items-center gap-2">
                        <Text className="text-sm text-gray-600">Name:</Text>
                        <Text className="text-sm font-medium">{msUser.displayName}</Text>
                      </View>
                    )}
                  </View>
                ) : (
                  <View className="flex items-center gap-2">
                    <View className="h-4 w-4 animate-spin rounded-full border-2 border-green-500 border-t-transparent"></View>
                    <Text className="text-sm text-gray-600">Loading account information...</Text>
                  </View>
                )}
              </View>
            ) : (
              <View className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                <View className="mb-2 flex items-center gap-2">
                  <View className="h-2 w-2 rounded-full bg-amber-500"></View>
                  <Text className="text-sm font-medium text-amber-700">
                    Microsoft Account Required
                  </Text>
                </View>
                <Text className="mb-3 text-sm text-amber-600">
                  To use this trigger, you need to connect your Microsoft Outlook account first.
                </Text>
                <Button
                  size="sm"
                  className="bg-blue-600"
                  onPress={async () => {
                    try {
                      const resp = (await fetchJSON({
                        method: Methods.POST,
                        path: '/services/' + 'microsoft' + '/url',
                        token: '',
                      })) as MicrosoftResponse;
                      const { url } = resp;
                      // TODO
                      Linking.openURL(url);
                    } catch (error) {
                      toast.error('Failed to connect service:' + (error as Error).message);
                    }
                  }}>
                  Connect Microsoft Account
                </Button>
              </View>
            )}
          </View>
        </DialogContent>
      </Dialog>
    </View>
  );
}

export default NewOutlookMailReceived;
