import { Key, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { View, Text, TouchableOpacity, TextInput, Modal, ScrollView } from 'react-native';
import { Plus, Settings, Zap } from 'lucide-react-native';
import { toast } from '@backpackapp-io/react-native-toast';
import { useTranslation } from 'react-i18next';
import { getFlows, createFlow, deleteFlow } from '@/services/flows/flows';
import { useNavigation } from '@react-navigation/native';
import FlowCard from './FlowCard';
import { IFlow } from '@/types';

import { useRouter } from "expo-router";


export default function FlowsPanel() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const router = useRouter();

  const {
    data: flows,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['flows'],
    queryFn: getFlows,
  });

  const [openCreate, setOpenCreate] = useState(false);
  const [flowName, setFlowName] = useState('');

  const createFlowMutation = useMutation({
    mutationFn: (name: string) => createFlow(name),
    onSuccess: async () => {
      setOpenCreate(false);
      setFlowName('');
      await queryClient.invalidateQueries({ queryKey: ['flows'] });
      toast.success(t('flows.toast.created') || 'Flow created');
    },
    onError: () => toast.error(t('flows.toast.createError') || 'Failed to create flow'),
  });

  const deleteFlowMutation = useMutation({
    mutationFn: (id: string) => deleteFlow(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['flows'] });
      toast.success(t('flows.toast.deleted') || 'Flow deleted');
    },
    onError: () => toast.error(t('flows.toast.deleteError') || 'Failed to delete flow'),
  });

  const handleCreateFlow = () => {
    const name = flowName.trim();
    if (!name) {
      toast.error(t('flows.toast.noName') || 'Please enter a flow name');
      return;
    }
    createFlowMutation.mutate(name);
  };

  const goToFlow = (id: string) => (router.push(`/workflow/${id}`));

  return (
    <View className="rounded-lg border-none bg-white shadow-lg">
      <View className="p-6 pb-6">
        <View className="flex-row items-center justify-between">
          <View>
            <View className="flex-row items-center gap-2 text-2xl">
              <Settings className="h-6 w-6" />
              <Text className="text-2xl font-semibold">
                {t('flows.card.title') || 'Create a workflow'}
              </Text>
            </View>
            <Text className="mt-2 text-base text-gray-600">
              {t('flows.card.description') || 'Create and manage your flows'}
            </Text>
            <TouchableOpacity
              onPress={() => setOpenCreate(true)}
              className="flex-row items-center rounded-md bg-primary px-4 py-2">
              <Plus className="h-4" color={'white'} />
              <Text className="ml-2 font-medium text-white">
                {t('flows.button.new') || 'New Flow'}
              </Text>
            </TouchableOpacity>
          </View>

          <Modal
            visible={openCreate}
            transparent
            animationType="fade"
            onRequestClose={() => setOpenCreate(false)}>
            <View className="flex-1 items-center justify-center bg-black/50 p-4">
              <View className="w-full max-w-md rounded-lg bg-white p-6">
                <Text className="mb-2 text-lg font-semibold">
                  {t('flows.dialog.title') || 'Create a new flow'}
                </Text>
                <Text className="mb-4 text-gray-600">
                  {t('flows.dialog.subtitle') || 'Pick a name for your flow'}
                </Text>

                <View className="space-y-4">
                  <View className="gap-2">
                    <Text className="text-sm font-medium">
                      {t('flows.dialog.label') || 'Flow name'}
                    </Text>
                    <TextInput
                      className="rounded-md border border-gray-300 px-3 py-2"
                      placeholder={
                        t('flows.dialog.placeholder') || 'ex: Send mail every 10 seconds'
                      }
                      value={flowName}
                      onChangeText={setFlowName}
                      editable={!createFlowMutation.isPending}
                    />
                  </View>
                  <View className="flex-row justify-end gap-2">
                    <TouchableOpacity
                      onPress={() => setOpenCreate(false)}
                      disabled={createFlowMutation.isPending}
                      className="rounded-md border border-gray-300 px-4 py-2">
                      <Text className="text-gray-700">{t('common.cancel') || 'Cancel'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleCreateFlow}
                      disabled={createFlowMutation.isPending}
                      className="rounded-md bg-primary px-4 py-2">
                      <Text className="text-white">
                        {createFlowMutation.isPending
                          ? t('common.creating') || 'Creating...'
                          : t('common.create') || 'Create'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </View>

      <ScrollView className="p-6">
        {isLoading && (
          <View className="py-12 text-center">
            <Text className="text-gray-500">{t('common.loading') || 'Loading...'}</Text>
          </View>
        )}
        {isError && (
          <View className="py-12 text-center">
            <Text className="text-red-500">{t('common.error') || 'Something went wrong.'}</Text>
          </View>
        )}
        {(!flows || flows.length === 0) && !isLoading && !isError && (
          <View className="py-16 text-center">
            <View className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <Zap className="h-8 w-8 text-gray-400" />
            </View>
            <Text className="mb-1 text-lg font-semibold">
              {t('flows.empty.title') || 'No flows yet'}
            </Text>
            <Text className="mb-4 text-sm text-gray-500">
              {t('flows.empty.subtitle') || 'Create your first automation by clicking "New Flow".'}
            </Text>
          </View>
        )}

        {flows && flows.length > 0 && (
          <View className="gap-4">
            {flows.map((flow: IFlow) => (
              <FlowCard
                key={flow._id as unknown as Key}
                name={flow.name}
                nodesCount={flow.nodes?.length || 0}
                edgesCount={flow.edges?.length || 0}
                onPress={() => goToFlow(flow._id.toString())}
                onDelete={() => deleteFlowMutation.mutate(flow._id.toString())}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
