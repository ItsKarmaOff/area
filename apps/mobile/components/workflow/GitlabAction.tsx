import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Picker } from '@react-native-picker/picker';
import { useEffect, useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { View, Text } from 'react-native';
import { DialogDescription } from '../ui/dialog';

interface Repo {
  id: number;
  name: string;
  path_with_namespace: string;
}

export type GitlabNodeType = 'newGitlabPush' | 'newGitlabIssue';

export function GitlabAction({ data }: { data: { label: string; nodeId: string } }) {
  const [repository, setRepository] = useState('');
  const texts = {
    newGitlabPush: {
      description: 'Triggered when a push event occurs on a GitLab repository.',
      webhookType: 'push',
    },
    newGitlabIssue: {
      description: 'Triggered when an issue is created on a GitLab repository.',
      webhookType: 'issue',
    },
  };

  const { data: reposData, isLoading: isLoadingRepos } = useQuery({
    queryKey: ['gitlabRepos'],
    queryFn: async () => {
      const response = await fetchJSON<{ repositories: Repo[] }>({
        method: Methods.GET,
        path: '/services/gitlab_api/repositories',
        token: '',
      });
      return response.repositories;
    },
    enabled: true,
  });

  const { data: nodeData } = useQuery({
    queryKey: ['gitlabNode', data.nodeId],
    queryFn: async () => {
      return (await fetchJSON({
        method: Methods.GET,
        path: `/services/gitlab_api/node/${data.nodeId}`,
        token: '',
      })) as any;
    },
    enabled: !!data.nodeId,
  });

  useEffect(() => {
    if (nodeData) {
      setRepository(nodeData.repository || '');
    }
  }, [nodeData]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/gitlab_api/node/${data.nodeId}`,
        token: '',
        body: { webhookType: texts[data.label as GitlabNodeType].webhookType, repository },
      });
    },
    onSuccess: () => {
      toast.success('Configuration saved!');
    },
    onError: (error: Error) => {
      toast.error('Failed to save: ' + error.message);
    },
  });

  const handleSave = () => {
    if (!repository) {
      toast.error('Please select a repository');
      return;
    }
    saveMutation.mutate();
  };

  const isValidLabel = data.label in texts;

  console.log('GitlabAction data:', data);

  return (
    <View>
      <DialogDescription>
        {isValidLabel
          ? texts[data.label as GitlabNodeType].description
          : 'Unknown GitLab action type.'}
      </DialogDescription>
      <View className="grid gap-4 py-4">
        {/* Sélection du repo */}
        <View className="grid gap-2">
          <Label htmlFor="repository">GitLab Repository</Label>
          {isLoadingRepos ? (
            <Text className="text-sm text-gray-500">Loading repositories...</Text>
          ) : (
            <Picker
              selectedValue={repository}
              onValueChange={setRepository}
              style={{ backgroundColor: 'white', borderRadius: 8 }}>
              <Picker.Item label="Select a repository" value="" />
              {reposData?.map((repo: Repo) => (
                <Picker.Item
                  key={repo.id}
                  label={repo.path_with_namespace}
                  value={repo.path_with_namespace}
                />
              ))}
            </Picker>
          )}
        </View>
      </View>
      <View className="flex justify-end gap-2">
        <Button onPress={handleSave} disabled={saveMutation.isPending} className="bg-orange-600">
          {saveMutation.isPending ? 'Saving...' : 'Save'}
        </Button>
      </View>
    </View>
  );
}
