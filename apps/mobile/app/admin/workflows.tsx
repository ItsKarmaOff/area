import { View, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '~/services/admin';
import { Text } from '~/components/ui/text';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Trash2, Power, PowerOff } from 'lucide-react-native';
import { Container } from '~/components/Container';
import { Stack } from 'expo-router';

export default function AdminWorkflows() {
  const queryClient = useQueryClient();

  const { data: workflows, isLoading } = useQuery({
    queryKey: ['admin-workflows'],
    queryFn: () => adminService.getAllWorkflows(),
  });

  const deleteWorkflowMutation = useMutation({
    mutationFn: (workflowId: string) => adminService.deleteWorkflow(workflowId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-workflows'] });
      queryClient.invalidateQueries({ queryKey: ['admin-statistics'] });
      Alert.alert('Success', 'Workflow deleted successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error?.message || 'Failed to delete workflow');
    },
  });

  const toggleWorkflowMutation = useMutation({
    mutationFn: ({ workflowId, isActive }: { workflowId: string; isActive: boolean }) =>
      adminService.toggleWorkflow(workflowId, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-workflows'] });
      queryClient.invalidateQueries({ queryKey: ['admin-statistics'] });
      Alert.alert('Success', 'Workflow status updated');
    },
    onError: (error: any) => {
      Alert.alert('Error', error?.message || 'Failed to update workflow');
    },
  });

  const handleDeleteWorkflow = (workflowId: string, workflowName: string) => {
    Alert.alert(
      'Delete Workflow',
      `Are you sure you want to delete "${workflowName}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteWorkflowMutation.mutate(workflowId),
        },
      ]
    );
  };

  const handleToggleWorkflow = (workflowId: string, currentStatus: boolean) => {
    toggleWorkflowMutation.mutate({ workflowId, isActive: !currentStatus });
  };

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Manage Workflows' }} />
        <Container>
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" />
            <Text className="mt-4 text-muted-foreground">Loading workflows...</Text>
          </View>
        </Container>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Manage Workflows' }} />
      <Container>
        <ScrollView className="flex-1">
          <View className="p-6">
            <Text className="mb-2 text-4xl font-bold">Workflow Management</Text>
            <Text className="mb-8 text-muted-foreground">
              Total Workflows: {workflows?.length || 0}
            </Text>

            <View className="gap-4">
              {workflows?.map((workflow) => (
                <Card key={workflow._id.toString()}>
                  <CardHeader>
                    <CardTitle>{workflow.name || 'Untitled Workflow'}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <View className="gap-2">
                      <Text className="text-sm text-muted-foreground">Owner: {workflow.email}</Text>
                      <Text className="text-sm">
                        Status:{' '}
                        <Text
                          className={`font-semibold ${workflow.isActive ? 'text-green-600' : 'text-gray-600'}`}>
                          {workflow.isActive ? 'Active' : 'Inactive'}
                        </Text>
                      </Text>
                      <Text className="text-sm text-muted-foreground">
                        Nodes: {workflow.nodes?.length || 0}
                      </Text>
                      <View className="mt-4 flex-row gap-2">
                        <Button
                          variant={workflow.isActive ? 'outline' : 'default'}
                          size="sm"
                          onPress={() =>
                            handleToggleWorkflow(workflow._id.toString(), workflow.isActive)
                          }>
                          {workflow.isActive ? (
                            <PowerOff size={16} className="mr-2" />
                          ) : (
                            <Power size={16} className="mr-2" />
                          )}
                          <Text>{workflow.isActive ? 'Disable' : 'Enable'}</Text>
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onPress={() =>
                            handleDeleteWorkflow(
                              workflow._id.toString(),
                              workflow.name || 'Untitled'
                            )
                          }>
                          <Trash2 size={16} className="text-white" />
                        </Button>
                      </View>
                    </View>
                  </CardContent>
                </Card>
              ))}
            </View>
          </View>
        </ScrollView>
      </Container>
    </>
  );
}
