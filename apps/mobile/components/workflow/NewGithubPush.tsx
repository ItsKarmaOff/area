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
import { Button } from '@/components/ui/button';
import { ServiceType } from '@/types';
import { useState, useEffect } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { Label } from '@/components/ui/label';
import { Input } from '../ui/input';
import { View, Text } from 'react-native';

interface NewGithubPushProps {
  data: {
    nodeId?: string;
  };
}

function NewGithubPush({ data: nodeDataProp }: NewGithubPushProps) {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [repository, setRepository] = useState('');
  const [isSaving, setIsSaving] = useState(false);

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
    enabled: !!nodeDataProp.nodeId && isOpen,
  });

  useEffect(() => {
    if (nodeData) {
      setRepository((nodeData as any).repository || '');
    }
  }, [nodeData]);

  const handleSave = async () => {
    if (!repository) {
      toast.error('Please enter a repository (format: owner/repo)');
      return;
    }

    // Validation du format owner/repo
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      toast.error('Invalid repository format. Use: owner/repo');
      return;
    }

    setIsSaving(true);
    try {
      await fetchJSON({
        method: Methods.PUT,
        path: `/services/github_api/node/${nodeDataProp.nodeId}`,
        token: '',
        body: { repository },
      });
      toast.success('Repository validated and saved!');
      setIsOpen(false);
    } catch (error: unknown) {
      // Gestion des erreurs de validation
      if (error && typeof error === 'object' && 'message' in error) {
        const errorMessage = (error as { message: string }).message;

        if (errorMessage.includes('not found') || errorMessage.includes('404')) {
          toast.error(`Repository '${repository}' not found or not accessible`);
        } else if (errorMessage.includes('forbidden') || errorMessage.includes('403')) {
          toast.error(`Access forbidden to repository '${repository}'`);
        } else if (
          errorMessage.includes('not connected') ||
          errorMessage.includes('Please connect')
        ) {
          toast.error('GitHub account not connected. Please connect in settings.');
        } else if (
          errorMessage.includes('invalid') ||
          errorMessage.includes('expired') ||
          errorMessage.includes('401')
        ) {
          toast.error('GitHub token expired. Please reconnect your account.');
        } else {
          toast.error(errorMessage || 'Failed to save configuration');
        }
      } else {
        toast.error('Failed to save configuration');
      }
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <View className="rounded-lg border border-gray-700 bg-gray-800 p-3 transition-shadow">
          <DialogTrigger asChild>
            <Button
              className="bg-transparent p-0 text-sm text-white"
              onPress={() => setIsOpen(true)}>
              <Text>New GitHub Push</Text>
            </Button>
          </DialogTrigger>
          {repository && (
            <Text className="mt-1 truncate text-xs text-gray-400">Repository: {repository}</Text>
          )}
          {/* Remplacement du Handle web par une vue stylisée native */}
          <View className="mt-2 h-3 w-3 self-end rounded-full bg-gray-700" />
        </View>

        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>GitHub - New Push</DialogTitle>
            <DialogDescription>
              Triggered when a push event occurs on a GitHub repository.
            </DialogDescription>
          </DialogHeader>

          <View className="space-y-4">
            {servicesData && servicesData.some((s) => s.type === ServiceType.github) ? (
              <View className="rounded-lg border border-green-200 bg-green-50 p-4">
                <View className="mb-3 flex items-center gap-2">
                  <View className="h-2 w-2 rounded-full bg-green-500"></View>
                  <Text className="text-sm font-medium text-green-700">
                    GitHub Account Connected
                  </Text>
                </View>

                <View className="grid gap-4 py-4">
                  <View className="grid gap-2">
                    <Label htmlFor="repository" className="text-sm font-medium">
                      Repository
                    </Label>
                    <Input
                      id="repository"
                      value={repository}
                      onChangeText={setRepository}
                      placeholder="owner/repository (e.g., facebook/react)"
                      className="w-full"
                    />
                    <Text className="text-xs text-gray-500">
                      Enter the repository in the format: owner/repo
                    </Text>
                  </View>
                </View>

                <View className="mt-4 flex justify-end gap-2">
                  <Button variant="outline" onPress={() => setIsOpen(false)} disabled={isSaving}>
                    Cancel
                  </Button>
                  <Button
                    onPress={handleSave}
                    disabled={isSaving}
                    className="bg-gray-800 text-white disabled:opacity-50">
                    {isSaving ? 'Validating...' : 'Save'}
                  </Button>
                </View>
              </View>
            ) : (
              <View className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
                <View className="mb-3 flex items-center gap-2">
                  <View className="h-2 w-2 animate-pulse rounded-full bg-yellow-500"></View>
                  <Text className="text-sm font-medium text-yellow-700">
                    GitHub Account Not Connected
                  </Text>
                </View>
                <Text className="mb-4 text-sm text-gray-600">
                  Please connect your GitHub account to use this trigger.
                </Text>
                <Button
                  variant="outline"
                  onPress={() => {
                    // TODO
                    console.log('Navigate to settings');
                  }}
                  className="w-full">
                  Go to Settings
                </Button>
              </View>
            )}
          </View>
        </DialogContent>
      </Dialog>
    </View>
  );
}

export default NewGithubPush;
