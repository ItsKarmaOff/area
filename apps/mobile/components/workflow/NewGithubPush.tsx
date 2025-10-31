import { useAuth } from '~/context/auth';
import { areaServices } from '@/services/areaService';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ServiceType } from '@/types';
import { useState, useEffect } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { Label } from '@/components/ui/label';
import { FocusInput } from '~/components/ui/focus-input';
import { View, Text, ScrollView } from 'react-native';
import { DialogDescription } from '~/components/ui/dialog';
import { ScrollIndicator, useScrollIndicator } from '~/components/ui/scroll-indicator';

interface NewGithubPushProps {
  data: {
    nodeId?: string;
  };
}

export function NewGithubPush({ data: nodeDataProp }: NewGithubPushProps) {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [repository, setRepository] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();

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
      queryClient.invalidateQueries({ queryKey: ['githubNode', nodeDataProp.nodeId] });
    } catch (error: unknown) {
      setError('Failed to save: ' + (error as any)?.message);
      toast.error('Failed to save: ' + (error as any)?.message);
    } finally {
      setIsSaving(false);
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
          <DialogDescription>
            Triggered when a push event occurs on a Github repository.
          </DialogDescription>
          <View className="grid gap-4 py-4">
            <View className="grid gap-2">
              <Label>Github Account</Label>
              {isGithubConnected ? (
                <View className="mb-2 rounded-lg border border-green-200 bg-green-50 p-4">
                  <Text className="mb-2 font-semibold text-green-700">
                    Github Account Connected
                  </Text>
                </View>
              ) : (
                <View className="mb-2 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                  <Text className="mb-2 font-semibold text-yellow-700">
                    Github Account Not Connected
                  </Text>
                  <Text className="text-yellow-700">
                    Please connect your Github account to use this trigger.
                  </Text>
                </View>
              )}
            </View>
            <View className="grid gap-2">
              <Label htmlFor="repository">Github Repository</Label>
              <FocusInput
                label="Github Repository"
                value={repository}
                onChange={setRepository}
                placeholder="Enter repository (owner/repo)"
                helperText="Format: owner/repo (e.g., facebook/react)"
              />
            </View>
            {error ? <Text className="mb-2 text-sm text-red-600">{error}</Text> : null}
          </View>
          <View className="flex flex-row justify-end gap-2">
            <Button
              onPress={handleSave}
              disabled={isSaving || !isGithubConnected}
              className="bg-gray-900">
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </View>
        </View>
      </ScrollView>
      <ScrollIndicator isScrollable={isScrollable} />
    </>
  );
}

export default NewGithubPush;
