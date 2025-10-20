import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Input } from '../ui/input';
import { View, Text, ScrollView } from 'react-native';
import { DialogDescription } from '../ui/dialog';
import { Label } from '@/components/ui/label';

export function CreateGithubFork({ data }: { data: { nodeId: string } }) {
  const [repository, setRepository] = useState('');
  const [organization, setOrganization] = useState('');
  const [name, setName] = useState('');

  const { data: nodeData } = useQuery({
    queryKey: ['githubNode', data.nodeId],
    queryFn: async () => {
      return (await fetchJSON({
        method: Methods.GET,
        path: `/services/github_api/node/${data.nodeId}`,
        token: '',
      })) as any;
    },
    enabled: !!data.nodeId,
  });

  useEffect(() => {
    if (nodeData) {
      setRepository(nodeData.repository || '');
      setOrganization(nodeData.organisation || '');
      setName(nodeData.name || '');
    }
  }, [nodeData]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/github_api/fork/node/${data.nodeId}`,
        token: '',
        body: {
          repository,
          organization: organization || undefined,
          name: name || undefined,
          default_branch_only: true,
        },
      });
    },
    onSuccess: () => {
      toast.success('Fork configuration saved!');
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
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      toast.error('Invalid repository format. Use: owner/repo');
      return;
    }
    saveMutation.mutate();
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}>
      <View>
        <DialogDescription>
          Create a fork of a GitHub repository into your account or organization
        </DialogDescription>
        <View className="grid gap-4 py-4">
          {/* Repository */}
          <View className="grid gap-2">
            <Label htmlFor="repository">Github Repository</Label>
            <Input
              id="repository"
              value={repository}
              onChangeText={setRepository}
              className="w-full rounded border p-2"
              placeholder="owner/repository (e.g., facebook/react)"
            />
            <Text className="text-xs text-gray-500">
              Enter the repository in the format: owner/repo
            </Text>
          </View>
          {/* Organization */}
          <View className="grid gap-2">
            <Label htmlFor="organization">Target Organization (optional)</Label>
            <Input
              id="organization"
              value={organization}
              onChangeText={setOrganization}
              className="w-full rounded border p-2"
              placeholder="organization (leave empty for user account)"
            />
          </View>
          {/* Name */}
          <View className="grid gap-2">
            <Label htmlFor="name">Target Repository Name (optional)</Label>
            <Input
              id="name"
              value={name}
              onChangeText={setName}
              className="w-full rounded border p-2"
              placeholder="target repo name (default: repo-fork)"
            />
          </View>
        </View>
        <View className="flex justify-end gap-2">
          <Button onPress={handleSave} disabled={saveMutation.isPending} className="bg-orange-600">
            {saveMutation.isPending ? 'Saving...' : 'Save'}
          </Button>
        </View>
      </View>
    </ScrollView>
  );
}
