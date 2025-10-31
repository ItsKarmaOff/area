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
import { View, Text, ScrollView } from 'react-native';
import { ScrollIndicator, useScrollIndicator } from '~/components/ui/scroll-indicator';

interface SendEmailProps {
  data: {
    nodeId?: string;
  };
}

export function SendGoogleEmail({ data: nodeDataProp }: SendEmailProps) {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();

  const { data: servicesData } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const { data: nodeData } = useQuery({
    queryKey: ['googleNode', nodeDataProp.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/google_api/node/${nodeDataProp.nodeId}`,
        token: '',
      });
    },
    enabled: !!nodeDataProp.nodeId,
  });

  useEffect(() => {
    if (nodeData) {
      setTo((nodeData as any).to || '');
      setSubject((nodeData as any).subject || '');
      setMessage((nodeData as any).message || '');
    }
  }, [nodeData]);

  const isGoogleConnected = servicesData && servicesData.some((s) => s.type === ServiceType.google);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/google_api/node/${nodeDataProp.nodeId}`,
        token: '',
        body: { to, subject, message },
      });
    },
    onSuccess: () => {
      toast.success('Configuration saved!');
      queryClient.invalidateQueries({ queryKey: ['googleNode', nodeDataProp.nodeId] });
    },
    onError: (error: Error) => {
      setError('Failed to save: ' + error.message);
      toast.error('Failed to save: ' + error.message);
    },
  });

  const handleSave = () => {
    if (!to || !subject || !message) {
      setError('Please fill all fields');
      toast.error('Please fill all fields');
      return;
    }
    const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!emailPattern.test(to)) {
      setError('Invalid email address');
      toast.error('Invalid email address');
      return;
    }
    setError('');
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
          <View className="grid gap-4 py-4">
            <Text className="mb-2 text-base font-semibold">Gmail - Send Email</Text>
            <Text className="mb-4 text-gray-700">Compose and send an email via Gmail.</Text>
            <View className="grid gap-2">
              <Label>Google Account</Label>
              {isGoogleConnected ? (
                <View className="mb-2 rounded-lg border border-green-200 bg-green-50 p-4">
                  <Text className="mb-2 font-semibold text-green-700">
                    Google Account Connected
                  </Text>
                </View>
              ) : (
                <View className="mb-2 rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <Text className="mb-2 font-semibold text-amber-700">
                    Google Account Not Connected
                  </Text>
                  <Text className="text-amber-700">
                    Please connect your Google account to use this action.
                  </Text>
                </View>
              )}
            </View>
            <View className="grid gap-2">
              <FocusInput
                label="to"
                value={to}
                onChange={setTo}
                placeholder="recipient@example.com"
              />
            </View>
            <View className="grid gap-2">
              <FocusInput
                label="subject"
                value={subject}
                onChange={setSubject}
                placeholder="Enter subject"
              />
            </View>
            <View className="grid gap-2">
              <FocusInput
                label="message"
                value={message}
                onChange={setMessage}
                placeholder="Type your message here..."
                multiline
              />
            </View>
            {error ? <Text className="mb-2 text-sm text-red-600">{error}</Text> : null}
          </View>
          <View className="flex flex-row justify-end gap-2">
            <Button
              onPress={handleSave}
              disabled={saveMutation.isPending || !isGoogleConnected}
              className="bg-red-600">
              {saveMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </View>
        </View>
      </ScrollView>
      <ScrollIndicator isScrollable={isScrollable} />
    </>
  );
}
