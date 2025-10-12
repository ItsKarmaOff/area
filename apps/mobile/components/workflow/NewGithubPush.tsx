import { useAuth } from '~/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ServiceType } from '@/types';
import { useState, useEffect } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { Label } from '@/components/ui/label';
import { Input } from '../ui/input';
import { View, Text } from 'react-native';
import { DialogDescription } from '~/components/ui/dialog';

interface NewGithubPushProps {
  data: {
    nodeId?: string;
  };
}

export function NewGithubPush({ data: nodeDataProp }: NewGithubPushProps) {
  const { user, isAuthenticated } = useAuth();
  const [repository, setRepository] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const { data: servicesData } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user!._id.toString()),
    enabled: isAuthenticated,
  });

  const { data: nodeData } = useQuery({
    queryKey: ['githubNode', nodeDataProp.nodeId],
    queryFn: async () => {
      return await fetchJSON({
        method: Methods.GET,
        path: `/services/github_api/node/${nodeDataProp.nodeId}`,
        token: '',
      });
    },
    enabled: !!nodeDataProp.nodeId,
  });

  useEffect(() => {
    if (nodeData) {
      setRepository((nodeData as any).repository || '');
    }
  }, [nodeData]);

  const isGithubConnected = servicesData && servicesData.some((s) => s.type === ServiceType.github);

  const handleSave = async () => {
    if (!repository) {
      setError('Please enter a repository (format: owner/repo)');
      toast.error('Please enter a repository (format: owner/repo)');
      return;
    }
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      setError('Invalid repository format. Use: owner/repo');
      toast.error('Invalid repository format. Use: owner/repo');
      return;
    }
    setIsSaving(true);
    setError('');
    try {
      await fetchJSON({
        method: Methods.PUT,
        path: `/services/github_api/node/${nodeDataProp.nodeId}`,
        token: '',
        body: { repository },
      });
      toast.success('Repository validated and saved!');
    } catch (error: unknown) {
      setError('Failed to save: ' + (error as any)?.message);
      toast.error('Failed to save: ' + (error as any)?.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View>
      <DialogDescription>Triggered when a push event occurs on a Github repository.</DialogDescription>
      <View className="grid gap-2">
        <Label>Github Account</Label>
        {isGithubConnected ? (
          <View className="rounded-lg border border-green-200 bg-green-50 p-4 mb-2">
            <Text className="text-green-700 font-semibold mb-2">Github Account Connected</Text>
          </View>
        ) : (
          <View className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 mb-2">
            <Text className="text-yellow-700 font-semibold mb-2">Github Account Not Connected</Text>
            <Text className="text-yellow-700">Please connect your Github account to use this trigger.</Text>
          </View>
        )}
      </View>
      <View className="grid gap-2">
        <Label htmlFor="repository">Github Repository</Label>
        <Input
          value={repository}
          onChangeText={setRepository}
          className="w-full rounded border p-2"
          placeholder="Enter repository (owner/repo)"
        />
      </View>
      {error ? (
        <Text className="text-red-600 text-sm mb-2">{error}</Text>
      ) : null}
      <View className="flex flex-row gap-2 mt-4 justify-end">
        <Button onPress={handleSave} disabled={isSaving || !isGithubConnected} className="bg-gray-900">
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </View>
    </View>
  );
}

export default NewGithubPush;
