import { useAuth } from '~/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ServiceType } from '@/types';
import { useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { View, Text, Linking } from 'react-native';

interface ReceiveEmailProps {
  data: {
    nodeId?: string;
  };
}

export function ReceiveGoogleEmail({ data: nodeDataProp }: ReceiveEmailProps) {
  const { user, isAuthenticated } = useAuth();
  const [googleInfo, setGoogleInfo] = useState<{ email: string } | null>(null);

  const { data: servicesData } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const isGoogleConnected = servicesData && servicesData.some((s) => s.type === ServiceType.google);

  const handleConnectGoogle = async () => {
    try {
      const resp = await fetchJSON({
        method: Methods.POST,
        path: '/services/google/url',
        token: '',
      });
      // const { url } = resp; // à régler avec le nouveau système de Chris
      // await Linking.openURL(url); // à régler avec le nouveau système de Chris
    } catch (error) {
      toast.error('Failed to connect service: ' + (error as Error).message);
    }
  };

  return (
    <View className="grid gap-4 py-4">
      <Text className="mb-2 text-base font-semibold">Gmail - Email received</Text>
      <Text className="mb-4 text-gray-700">
        Triggered when an email is received in your Gmail inbox.
      </Text>
      {isGoogleConnected ? (
        <View className="mb-2 rounded-lg border border-green-200 bg-green-50 p-4">
          <View className="mb-2 flex flex-row items-center gap-2">
            <View className="h-2 w-2 rounded-full bg-green-500" />
            <Text className="font-semibold text-green-700">Google Account Connected</Text>
          </View>
          <Text className="text-sm text-gray-700">
            Your Gmail account is connected and ready to receive email notifications.
          </Text>
        </View>
      ) : (
        <View className="mb-2 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <View className="mb-2 flex flex-row items-center gap-2">
            <View className="h-2 w-2 rounded-full bg-amber-500" />
            <Text className="font-semibold text-amber-700">Google Account Required</Text>
          </View>
          <Text className="mb-3 text-sm text-amber-700">
            To use this trigger, you need to connect your Google account first.
          </Text>
          <Button onPress={handleConnectGoogle} className="bg-red-600">
            Connect Google Account
          </Button>
        </View>
      )}
    </View>
  );
}
