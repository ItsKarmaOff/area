import { View, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '~/services/admin';
import { Text } from '~/components/ui/text';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Trash2, Edit } from 'lucide-react-native';
import { Container } from '~/components/Container';
import { useState } from 'react';
import type { UserRole } from '~/types';

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => adminService.getAllUsers(),
  });

  const deleteUserMutation = useMutation({
    mutationFn: (userId: string) => adminService.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-statistics'] });
      Alert.alert('Success', 'User deleted successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error?.message || 'Failed to delete user');
    },
  });

  const handleDeleteUser = (userId: string, userName: string) => {
    Alert.alert(
      'Delete User',
      `Are you sure you want to delete ${userName}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteUserMutation.mutate(userId),
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <Container>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
          <Text className="mt-4 text-muted-foreground">Loading users...</Text>
        </View>
      </Container>
    );
  }

  return (
    <Container>
      <ScrollView className="flex-1">
        <View className="p-6">
          <Text className="mb-2 text-4xl font-bold">User Management</Text>
          <Text className="mb-8 text-muted-foreground">Total Users: {users?.length || 0}</Text>

          <View className="gap-4">
            {users?.map((user) => (
              <Card key={user._id.toString()}>
                <CardHeader>
                  <CardTitle>{user.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <View className="gap-2">
                    <Text className="text-sm text-muted-foreground">Email: {user.email}</Text>
                    <Text className="text-sm">
                      Role: <Text className="font-semibold capitalize">{user.role}</Text>
                    </Text>
                    <View className="mt-4 flex-row gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onPress={() => handleDeleteUser(user._id.toString(), user.name)}>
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
  );
}
