import { View, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '~/services/admin';
import { Text } from '~/components/ui/text';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Trash2, Edit, Check, X } from 'lucide-react-native';
import { Container } from '~/components/Container';
import { useState } from 'react';
import { UserRole } from '~/types';
import { Stack } from 'expo-router';

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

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

  const updateRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      adminService.updateUserRole(userId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-statistics'] });
      setEditingUserId(null);
      setSelectedRole(null);
      Alert.alert('Success', 'User role updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error?.message || 'Failed to update user role');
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

  const handleEditRole = (userId: string, currentRole: UserRole) => {
    setEditingUserId(userId);
    setSelectedRole(currentRole);
  };

  const handleSaveRole = (userId: string) => {
    if (selectedRole) {
      updateRoleMutation.mutate({ userId, role: selectedRole });
    }
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
    setSelectedRole(null);
  };

  const roles: UserRole[] = [UserRole.admin, UserRole.premium, UserRole.basic];

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Manage Users' }} />
        <Container>
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" />
            <Text className="mt-4 text-muted-foreground">Loading users...</Text>
          </View>
        </Container>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Manage Users' }} />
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

                      {editingUserId === user._id.toString() ? (
                        <View className="gap-2">
                          <Text className="text-sm font-semibold">Change Role:</Text>
                          <View className="flex-row flex-wrap gap-2">
                            {roles.map((role) => (
                              <TouchableOpacity
                                key={role}
                                onPress={() => setSelectedRole(role)}
                                className={`rounded-md border px-3 py-2 ${
                                  selectedRole === role
                                    ? 'border-primary bg-primary/10'
                                    : 'border-gray-300'
                                }`}>
                                <Text
                                  className={`text-sm capitalize ${
                                    selectedRole === role ? 'font-bold text-primary' : ''
                                  }`}>
                                  {role}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                          <View className="mt-2 flex-row gap-2">
                            <Button
                              variant="default"
                              size="sm"
                              onPress={() => handleSaveRole(user._id.toString())}
                              disabled={!selectedRole || selectedRole === user.role}>
                              <Check size={16} className="text-white" />
                              <Text className="ml-1 text-white">Save</Text>
                            </Button>
                            <Button variant="outline" size="sm" onPress={handleCancelEdit}>
                              <X size={16} />
                              <Text className="ml-1">Cancel</Text>
                            </Button>
                          </View>
                        </View>
                      ) : (
                        <Text className="text-sm">
                          Role: <Text className="font-semibold capitalize">{user.role}</Text>
                        </Text>
                      )}

                      {editingUserId !== user._id.toString() && (
                        <View className="mt-4 flex-row gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onPress={() => handleEditRole(user._id.toString(), user.role)}>
                            <Edit size={16} />
                            <Text className="ml-1">Edit Role</Text>
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onPress={() => handleDeleteUser(user._id.toString(), user.name)}>
                            <Trash2 size={16} className="text-white" />
                            <Text className="ml-1 text-white">Delete</Text>
                          </Button>
                        </View>
                      )}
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
