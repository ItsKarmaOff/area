import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useEffect, useMemo, useState } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
import { actions } from '~/actions/actions';
import { FlowType, IAction } from '~/types';

interface Repo {
  id: number;
  name: string;
  path_with_namespace: string;
}

export type GitlabNodeType =
  | 'eventGitlabDeployment'
  | 'eventGitlabIssue'
  | 'eventGitlabJob'
  | 'eventGitlabMergeRequest'
  | 'eventGitlabMilestone'
  | 'eventGitlabNote'
  | 'eventGitlabPipeline'
  | 'newGitlabPush'
  | 'eventGitlabRelease'
  | 'eventGitlabTag'
  | 'eventGitlabWikiPage'
  | 'newGitlabIssue';

export function GitlabAction({ data }: { data: { label: string; nodeId: string } }) {
  const queryClient = useQueryClient();
  const [repository, setRepository] = useState('');
  const [specialSettingValue, setSpecialSettingValue] = useState('');
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();
  const texts: Record<string, any> = useMemo(
    () => ({
      eventGitlabDeployment: {
        description: 'Triggered when a deployment event occurs in a GitLab repository.',
        webhookType: 'deployment',
        specialSetting: 'status',
        specialSettingChoices: ['all', 'created', 'running', 'success', 'failed', 'canceled'],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabDeployment)?.variables,
      },
      eventGitlabIssue: {
        description: 'Triggered when an issue event occurs in a GitLab repository.',
        webhookType: 'issue',
        specialSetting: 'action',
        specialSettingChoices: ['all', 'open', 'close', 'reopen', 'update'],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabIssue)?.variables,
      },
      eventGitlabJob: {
        description: 'Triggered when a job event occurs in a GitLab repository.',
        webhookType: 'job',
        specialSetting: 'status',
        specialSettingChoices: [
          'all',
          'running',
          'pending',
          'created',
          'success',
          'failed',
          'canceled',
        ],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabJob)?.variables,
      },
      eventGitlabMergeRequest: {
        description: 'Triggered when a merge request event occurs in a GitLab repository.',
        webhookType: 'merge_request',
        specialSetting: 'action',
        specialSettingChoices: [
          'all',
          'open',
          'close',
          'reopen',
          'update',
          'approval',
          'approved',
          'unapproval',
          'unapproved',
          'merge',
        ],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabMergeRequest)
          ?.variables,
      },
      eventGitlabMilestone: {
        description: 'Triggered when a milestone event occurs in a GitLab repository.',
        webhookType: 'milestone',
        specialSetting: 'action',
        specialSettingChoices: ['all', 'create', 'close', 'reopen'],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabMilestone)?.variables,
      },
      eventGitlabNote: {
        description: 'Triggered when a note event occurs in a GitLab repository.',
        webhookType: 'note',
        specialSetting: 'type',
        specialSettingChoices: [
          'all',
          'Commit',
          'MergeRequest',
          'Issue',
          'Snippet',
          'WikiPage::Meta',
        ],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabNote)?.variables,
      },
      eventGitlabPipeline: {
        description: 'Triggered when a pipeline event occurs in a GitLab repository.',
        webhookType: 'pipeline',
        specialSetting: 'status',
        specialSettingChoices: ['all', 'running', 'success', 'failed', 'canceled'],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabPipeline)?.variables,
      },
      newGitlabPush: {
        description: 'Triggered when a push event occurs on a GitLab repository.',
        webhookType: 'push',
        specialSetting: '',
        specialSettingChoices: [],
        variables: actions.find((a: IAction) => a.id === FlowType.newGitlabPush)?.variables,
      },
      eventGitlabRelease: {
        description: 'Triggered when a release event occurs in a GitLab repository.',
        webhookType: 'release',
        specialSetting: 'action',
        specialSettingChoices: ['all', 'create', 'update', 'delete'],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabRelease)?.variables,
      },
      eventGitlabTag: {
        description: 'Triggered when a tag event occurs in a GitLab repository.',
        webhookType: 'tag',
        specialSetting: '',
        specialSettingChoices: [],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabTag)?.variables,
      },
      eventGitlabWikiPage: {
        description: 'Triggered when a wiki page event occurs in a GitLab repository.',
        webhookType: 'wiki_page',
        specialSetting: 'action',
        specialSettingChoices: ['all', 'create', 'update', 'delete'],
        variables: actions.find((a: IAction) => a.id === FlowType.eventGitlabWikiPage)?.variables,
      },
      newGitlabIssue: {
        description: 'Triggered when an issue is created on a GitLab repository.',
        webhookType: 'issue',
        specialSetting: '',
        specialSettingChoices: [],
        variables: actions.find((a: IAction) => a.id === FlowType.newGitlabPush)?.variables,
      },
    }),
    []
  );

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
      const nodeType = data.label as GitlabNodeType;
      const specialKey = texts[nodeType]?.specialSetting;
      if (specialKey) {
        setSpecialSettingValue(nodeData[specialKey] ?? 'all');
      }
    }
  }, [data.label, nodeData, texts]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const nodeType = data.label as GitlabNodeType;
      const text = texts[nodeType];
      const body: any = { webhookType: text.webhookType, repository };
      if (text.specialSetting) {
        body[text.specialSetting] = specialSettingValue;
      }
      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/gitlab_api/node/${data.nodeId}`,
        token: '',
        body,
      });
    },
    onSuccess: () => {
      toast.success('Webhook configuration saved!');
      queryClient.invalidateQueries({ queryKey: ['gitlabNode', data.nodeId] });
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

  //console.log('GitlabAction data:', data);

  return (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        onContentSizeChange={onContentSizeChange}
        onLayout={onLayout}>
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

            {/* Special setting (if any) */}
            {isValidLabel && texts[data.label as GitlabNodeType].specialSetting !== '' && (
              <View className="grid gap-2">
                <Label htmlFor="specialSetting">
                  {texts[data.label as GitlabNodeType].specialSetting.charAt(0).toUpperCase() +
                    texts[data.label as GitlabNodeType].specialSetting.slice(1)}
                </Label>
                <Select
                  value={{ value: specialSettingValue, label: specialSettingValue }}
                  onValueChange={(option) => option && setSpecialSettingValue(option.value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="all" />
                  </SelectTrigger>
                  <SelectContent>
                    {texts[data.label as GitlabNodeType].specialSettingChoices.map(
                      (choice: string) => (
                        <SelectItem key={choice} value={choice} label={choice}>
                          {choice}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
                <Text className="text-xs text-gray-500">
                  Select the {texts[data.label as GitlabNodeType].specialSetting} to trigger on{' '}
                  {texts[data.label as GitlabNodeType].webhookType} events.
                </Text>
              </View>
            )}

            {/* Available variables */}
            {isValidLabel && (
              <View>
                <Label>Available Variables</Label>
                <Text className="text-xs text-gray-500">
                  These variables will be available for use in subsequent reactions.
                </Text>
                <View className="mt-2 flex-row flex-wrap">
                  {texts[data.label as GitlabNodeType].variables?.map((varName: string) => (
                    <View key={varName} className="mb-2 mr-2 rounded bg-gray-200 px-2 py-1">
                      <Text className="font-mono text-xs">{varName}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
          <View className="flex justify-end gap-2">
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
