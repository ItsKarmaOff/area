import { useAuth } from '~/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ServiceType } from '@/types';
import { useState, useEffect } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { Label } from '@/components/ui/label';
import { FocusInput } from '~/components/ui/focus-input';
import { View, Text, ScrollView } from 'react-native';

interface SendEmailProps {
  data: {
    nodeId?: string;
  };
}

export function SendGoogleEmail({ data: nodeDataProp }: SendEmailProps) {
  const { user, isAuthenticated } = useAuth();
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  //const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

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
      setBody((nodeData as any).body || '');
    }
  }, [nodeData]);

  const isGoogleConnected = servicesData && servicesData.some((s) => s.type === ServiceType.google);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/google_api/node/${nodeDataProp.nodeId}`,
        token: '',
        body: { to, subject, body },
      });
    },
    onSuccess: () => {
      toast.success('Email configuration saved!');
    },
    onError: (error: Error) => {
      setError('Failed to save: ' + error.message);
      toast.error('Failed to save: ' + error.message);
    },
  });

  const handleSave = () => {
    if (!to) {
      setError('Please enter a recipient email address');
      toast.error('Please enter a recipient email address');
      return;
    }
    if (!subject) {
      setError('Please enter a subject');
      toast.error('Please enter a subject');
      return;
    }
    if (!body) {
      setError('Please enter a message body');
      toast.error('Please enter a message body');
      return;
    }
    // Simple email validation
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
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}>
      <View className="grid gap-4 py-4">
        <Text className="mb-2 text-base font-semibold">Configure Google Email</Text>
        <Text className="mb-4 text-gray-700">Send an email using your Google account.</Text>
        <View className="grid gap-2">
          <Label>Google Account</Label>
          {isGoogleConnected ? (
            <View className="mb-2 rounded-lg border border-green-200 bg-green-50 p-4">
              <Text className="mb-2 font-semibold text-green-700">Google Account Connected</Text>
            </View>
          ) : (
            <View className="mb-2 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
              <Text className="mb-2 font-semibold text-yellow-700">
                Google Account Not Connected
              </Text>
              <Text className="text-yellow-700">
                Please connect your Google account to use this action.
              </Text>
            </View>
          )}
        </View>
        <View className="grid gap-2">
          <Label htmlFor="to">To</Label>
          <FocusInput
            label="To"
            value={to}
            onChange={setTo}
            placeholder="Recipient email address"
            keyboardType="email-address"
            helperText="Enter the recipient's email address"
          />
        </View>
        <View className="grid gap-2">
          <Label htmlFor="subject">Subject</Label>
          <FocusInput
            label="Subject"
            value={subject}
            onChange={setSubject}
            placeholder="Email subject"
            helperText="Enter the email subject line"
          />
        </View>
        <View className="grid gap-2">
          <Label htmlFor="body">Body</Label>
          <FocusInput
            label="Body"
            value={body}
            onChange={setBody}
            placeholder="Email body"
            multiline
            helperText="Enter the email message content"
          />
        </View>
        {error ? <Text className="mb-2 text-sm text-red-600">{error}</Text> : null}
        <View className="mt-4 flex flex-row justify-end gap-2">
          <Button
            onPress={handleSave}
            disabled={saveMutation.isPending || !isGoogleConnected}
            className="bg-blue-600">
            {saveMutation.isPending ? 'Saving...' : 'Send'}
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}
