import { Button } from '@/components/ui/button';
import { useEffect, useState, useRef } from 'react';
import { fetchJSON, Methods } from '@/services/fetch';
import { toast } from '@backpackapp-io/react-native-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FocusInput } from '~/components/ui/focus-input';
import { View, Text, ScrollView } from 'react-native';
import { DialogDescription } from '../ui/dialog';
import { Label } from '@/components/ui/label';
import { useTranslation } from 'react-i18next';
import { ScrollIndicator, useScrollIndicator } from '../ui/scroll-indicator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';

interface Workflow {
  id: number;
  name: string;
  path: string;
  state: string;
}

export function RunGithubWorkflow({ data }: { data: { nodeId: string } }) {
  const { t } = useTranslation();
  const [repository, setRepository] = useState('');
  const [workflowId, setWorkflowId] = useState('');
  const [ref, setRef] = useState('main');
  const [inputs, setInputs] = useState('');
  const [inputsError, setInputsError] = useState('');
  const initialValuesLoadedRef = useRef(false);
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();

  // Fetch existing node configuration
  const { data: nodeData } = useQuery({
    queryKey: ['githubRunWorkflowNode', data.nodeId],
    queryFn: async () => {
      return (await fetchJSON({
        method: Methods.GET,
        path: `/services/github_api/runWorkflow/node/${data.nodeId}`,
        token: '',
      })) as any;
    },
    enabled: !!data.nodeId,
  });

  // Fetch available workflows when repository is entered
  const { data: workflowsData, isLoading: isLoadingWorkflows } = useQuery({
    queryKey: ['githubWorkflows', repository],
    queryFn: async () => {
      const response = (await fetchJSON({
        method: Methods.GET,
        path: `/services/github_api/workflows?repository=${encodeURIComponent(repository)}`,
        token: '',
      })) as any;
      // Backend returns: { success: true, data: { workflows: [...] } }
      return response.data?.workflows || [];
    },
    enabled: !!repository && /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/.test(repository),
    retry: false,
  });

  // Load existing configuration ONCE
  useEffect(() => {
    if (nodeData && !initialValuesLoadedRef.current) {
      setRepository(nodeData.repository || '');
      setWorkflowId(nodeData.workflowId || '');
      setRef(nodeData.ref || 'main');
      if (nodeData.inputs) {
        setInputs(JSON.stringify(nodeData.inputs, null, 2));
      }
      initialValuesLoadedRef.current = true;
    }
  }, [nodeData]);

  // Handle backward compatibility: convert path to ID if needed
  useEffect(() => {
    if (!workflowsData || workflowsData.length === 0 || !workflowId) return;

    // If the saved value is a path (contains .yml/.yaml), try to find the matching ID
    if (workflowId.includes('.yml') || workflowId.includes('.yaml')) {
      const matchingWorkflow = workflowsData.find((w: Workflow) => w.path === workflowId);
      if (matchingWorkflow) {
        setWorkflowId(matchingWorkflow.id.toString());
      }
    }
  }, [workflowsData, workflowId]);

  // Save configuration mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      let parsedInputs: Record<string, string | number | boolean> | undefined = undefined;

      // Parse inputs if provided
      if (inputs.trim()) {
        try {
          parsedInputs = JSON.parse(inputs);
          setInputsError('');
        } catch {
          throw new Error('Invalid JSON format for inputs');
        }
      }

      return await fetchJSON({
        method: Methods.PUT,
        path: `/services/github_api/runWorkflow/node/${data.nodeId}`,
        token: '',
        body: {
          repository,
          workflowId,
          ref: ref || 'main',
          inputs: parsedInputs,
        },
      });
    },
    onSuccess: () => {
      toast.success(
        t('workflow.github.runWorkflow.saveSuccess', 'Workflow dispatch configuration saved!')
      );
      setInputsError('');
    },
    onError: (error: Error) => {
      const errorMessage = error.message || 'Failed to save configuration';
      toast.error(t('workflow.github.runWorkflow.saveError', `Failed to save: ${errorMessage}`));
      if (errorMessage.includes('JSON')) {
        setInputsError(errorMessage);
      }
    },
  });

  const handleSave = () => {
    // Validate repository format
    if (!repository) {
      toast.error(t('workflow.github.runWorkflow.repositoryRequired', 'Please enter a repository'));
      return;
    }
    const repoPattern = /^[a-zA-Z0-9-]+\/[a-zA-Z0-9._-]+$/;
    if (!repoPattern.test(repository)) {
      toast.error(
        t(
          'workflow.github.runWorkflow.invalidRepository',
          'Invalid repository format. Use: owner/repo'
        )
      );
      return;
    }

    // Validate workflow ID
    if (!workflowId) {
      toast.error(
        t('workflow.github.runWorkflow.workflowRequired', 'Please select or enter a workflow')
      );
      return;
    }

    // Validate inputs JSON if provided
    if (inputs.trim()) {
      try {
        JSON.parse(inputs);
        setInputsError('');
      } catch {
        setInputsError(t('workflow.github.runWorkflow.invalidJson', 'Invalid JSON format'));
        toast.error(t('workflow.github.runWorkflow.invalidJson', 'Invalid JSON format'));
        return;
      }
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
          <DialogDescription>
            {t(
              'workflow.github.runWorkflow.description',
              'Trigger a GitHub Actions workflow in the specified repository'
            )}
          </DialogDescription>
          <View className="grid gap-4 py-4">
            {/* Repository Input */}
            <View className="grid gap-2">
              <Label htmlFor="repository">
                {t('workflow.github.runWorkflow.repositoryLabel', 'GitHub Repository')}
              </Label>
              <FocusInput
                label={t('workflow.github.runWorkflow.repositoryLabel', 'GitHub Repository')}
                value={repository}
                onChange={setRepository}
                placeholder={t(
                  'workflow.github.runWorkflow.repositoryPlaceholder',
                  'owner/repository (e.g., octocat/hello-world)'
                )}
                helperText={t(
                  'workflow.github.runWorkflow.repositoryHint',
                  'Enter the repository in the format: owner/repo'
                )}
              />
            </View>

            {/* Workflow Selection */}
            <View className="grid gap-2">
              <Label htmlFor="workflow">
                {t('workflow.github.runWorkflow.workflowLabel', 'Workflow')}
              </Label>
              {isLoadingWorkflows ? (
                <View className="rounded-md border border-input bg-gray-50 px-3 py-2">
                  <Text className="text-sm text-muted-foreground">
                    {t('workflow.github.runWorkflow.loadingWorkflows', 'Loading workflows...')}
                  </Text>
                </View>
              ) : workflowsData && workflowsData.length > 0 ? (
                <Select
                  value={{
                    value: workflowId,
                    label: workflowsData.find((w: Workflow) => w.id.toString() === workflowId)
                      ? `${workflowsData.find((w: Workflow) => w.id.toString() === workflowId)?.name} (${workflowsData.find((w: Workflow) => w.id.toString() === workflowId)?.path})`
                      : '',
                  }}
                  onValueChange={(option) => option && setWorkflowId(option.value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={t(
                        'workflow.github.runWorkflow.selectWorkflow',
                        'Select a workflow'
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {workflowsData.map((workflow: Workflow) => (
                      <SelectItem
                        key={workflow.id}
                        value={workflow.id.toString()}
                        label={`${workflow.name} (${workflow.path})`}>
                        {`${workflow.name} (${workflow.path})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <View className="rounded-md border border-input bg-gray-50 px-3 py-2">
                  <Text className="text-sm text-muted-foreground">
                    {t('workflow.github.runWorkflow.selectWorkflow', 'No workflows found')}
                  </Text>
                </View>
              )}
              <Text className="text-xs text-gray-500">
                {isLoadingWorkflows
                  ? t('workflow.github.runWorkflow.loadingWorkflows', 'Loading workflows...')
                  : workflowsData && workflowsData.length > 0
                    ? t(
                        'workflow.github.runWorkflow.workflowHint',
                        'Select a workflow from your repository. Make sure it has a workflow_dispatch trigger.'
                      )
                    : t(
                        'workflow.github.runWorkflow.noWorkflowsHint',
                        'No workflows found. Make sure the repository has GitHub Actions workflows with workflow_dispatch trigger.'
                      )}
              </Text>
            </View>

            {/* Ref (Branch/Tag) Input */}
            <View className="grid gap-2">
              <Label htmlFor="ref">
                {t('workflow.github.runWorkflow.refLabel', 'Branch or Tag')}
              </Label>
              <FocusInput
                label={t('workflow.github.runWorkflow.refLabel', 'Branch or Tag')}
                value={ref}
                onChange={setRef}
                placeholder={t('workflow.github.runWorkflow.refPlaceholder', 'main')}
                helperText={t(
                  'workflow.github.runWorkflow.refHint',
                  'The branch, tag, or commit SHA to run the workflow on'
                )}
              />
            </View>

            {/* Inputs (Optional JSON) */}
            <View className="grid gap-2">
              <Label htmlFor="inputs">
                {t('workflow.github.runWorkflow.inputsLabel', 'Workflow Inputs (optional)')}
              </Label>
              <FocusInput
                label={t('workflow.github.runWorkflow.inputsLabel', 'Workflow Inputs (optional)')}
                value={inputs}
                onChange={setInputs}
                placeholder={t(
                  'workflow.github.runWorkflow.inputsPlaceholder',
                  '{\n  "key": "value",\n  "debug": true\n}'
                )}
                multiline
                helperText={t(
                  'workflow.github.runWorkflow.inputsHint',
                  'Enter workflow inputs as JSON. Leave empty if workflow has no inputs.'
                )}
              />
              {inputsError ? <Text className="text-sm text-red-600">{inputsError}</Text> : null}
            </View>
          </View>

          {/* Save Button */}
          <View className="flex justify-end gap-2">
            <Button
              onPress={handleSave}
              disabled={saveMutation.isPending}
              className="bg-orange-600">
              {saveMutation.isPending ? t('common.saving', 'Saving...') : t('common.save', 'Save')}
            </Button>
          </View>
        </View>
      </ScrollView>
      <ScrollIndicator isScrollable={isScrollable} />
    </>
  );
}
