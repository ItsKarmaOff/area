import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FocusInput } from '~/components/ui/focus-input';
import { View, Text, ScrollView } from 'react-native';
import { DialogDescription } from '../ui/dialog';
import { ScrollIndicator, useScrollIndicator } from '../ui/scroll-indicator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';

interface Repo {
  id: number;
  name: string;
  path_with_namespace: string;
}

export function CreateGitlabIssue({ data }: { data: { nodeId: string } }) {
  const [repository, setRepository] = useState('');
  const [issueTitle, setTitle] = useState('');
  const [issueDescription, setDescription] = useState('');
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();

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
      setTitle(nodeData.issueTitle || '');
      setDescription(nodeData.issueDescription || '');
    }
  }, [nodeData]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/gitlab_api/node/${data.nodeId}`,
        token: '',
        body: { repository, issueTitle, issueDescription },
      });
    },
    onSuccess: () => {
      toast.success('Issue configuration saved!');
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
    if (!issueTitle) {
      toast.error('Please enter an issue title');
      return;
    }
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
          <DialogDescription>Create an issue on a GitLab repository</DialogDescription>
          <View className="grid gap-4 py-4">
            {/* Sélection du repo */}
            <View className="grid gap-2">
              <Label htmlFor="repository">GitLab Repository</Label>
              {isLoadingRepos ? (
                <Text className="text-sm text-gray-500">Loading repositories...</Text>
              ) : (
                <Select
                  value={{
                    value: repository,
                    label:
                      reposData?.find((r: Repo) => r.path_with_namespace === repository)
                        ?.path_with_namespace || '',
                  }}
                  onValueChange={(option) => option && setRepository(option.value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a repository" />
                  </SelectTrigger>
                  <SelectContent>
                    {reposData?.map((repo: Repo) => (
                      <SelectItem
                        key={repo.id}
                        value={repo.path_with_namespace}
                        label={repo.path_with_namespace}>
                        {repo.path_with_namespace}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </View>
            {/* Titre de l'issue */}
            <View className="grid gap-2">
              <Label htmlFor="issueTitle">Issue Title</Label>
              <FocusInput
                label="Issue Title"
                value={issueTitle}
                onChange={setTitle}
                placeholder="Enter issue title"
                helperText="Enter a descriptive title for the GitLab issue"
              />
            </View>
            {/* Description de l'issue */}
            <View className="grid gap-2">
              <Label htmlFor="issueDescription">Issue Description</Label>
              <FocusInput
                label="Issue Description"
                value={issueDescription}
                onChange={setDescription}
                placeholder="Enter issue description (optional)"
                multiline
                helperText="Enter a detailed description for the GitLab issue (optional)"
              />
            </View>
          </View>
          <View style={{ marginTop: 64 }} className="flex justify-end gap-2">
            <Button
              onPress={handleSave}
              disabled={saveMutation.isPending}
              className="bg-orange-600">
              {saveMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </View>
        </View>
      </ScrollView>
      <ScrollIndicator isScrollable={isScrollable} />
    </>
  );
}
