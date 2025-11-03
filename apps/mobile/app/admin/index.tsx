import { View, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '~/services/admin';
import { Text } from '~/components/ui/text';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Users, Workflow, Activity, ArrowRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Container } from '~/components/Container';

export default function AdminDashboard() {
  const router = useRouter();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-statistics'],
    queryFn: () => adminService.getStatistics(),
  });

  if (isLoading) {
    return (
      <Container>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
          <Text className="mt-4 text-muted-foreground">Loading statistics...</Text>
        </View>
      </Container>
    );
  }

  return (
    <Container>
      <ScrollView className="flex-1">
        <View className="p-6">
          <Text className="mb-2 text-4xl font-bold">Admin Dashboard</Text>
          <Text className="mb-8 text-muted-foreground">Manage users and workflows</Text>

          {/* Statistics Cards */}
          <View className="mb-8 gap-4">
            <TouchableOpacity onPress={() => router.push('/admin/users' as any)}>
              <Card>
                <CardHeader>
                  <View className="flex-row items-center justify-between">
                    <CardTitle className="text-sm text-muted-foreground">Total Users</CardTitle>
                    <ArrowRight size={16} className="text-muted-foreground" />
                  </View>
                </CardHeader>
                <CardContent>
                  <View className="flex-row items-center gap-2">
                    <Users size={20} className="text-muted-foreground" />
                    <Text className="text-3xl font-bold">{stats?.totalUsers || 0}</Text>
                  </View>
                  <Text className="mt-2 text-xs text-muted-foreground">Tap to manage users</Text>
                </CardContent>
              </Card>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/admin/workflows' as any)}>
              <Card>
                <CardHeader>
                  <View className="flex-row items-center justify-between">
                    <CardTitle className="text-sm text-muted-foreground">Total Workflows</CardTitle>
                    <ArrowRight size={16} className="text-muted-foreground" />
                  </View>
                </CardHeader>
                <CardContent>
                  <View className="flex-row items-center gap-2">
                    <Workflow size={20} className="text-muted-foreground" />
                    <Text className="text-3xl font-bold">{stats?.totalWorkflows || 0}</Text>
                  </View>
                  <Text className="mt-2 text-xs text-muted-foreground">
                    Tap to manage workflows
                  </Text>
                </CardContent>
              </Card>
            </TouchableOpacity>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">Active Workflows</CardTitle>
              </CardHeader>
              <CardContent>
                <View className="flex-row items-center gap-2">
                  <Activity size={20} className="text-green-500" />
                  <Text className="text-3xl font-bold text-green-600">
                    {stats?.activeWorkflows || 0}
                  </Text>
                </View>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">Inactive Workflows</CardTitle>
              </CardHeader>
              <CardContent>
                <View className="flex-row items-center gap-2">
                  <Activity size={20} className="text-muted-foreground" />
                  <Text className="text-3xl font-bold">{stats?.inactiveWorkflows || 0}</Text>
                </View>
              </CardContent>
            </Card>
          </View>

          {/* Users by Role */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Users by Role</CardTitle>
            </CardHeader>
            <CardContent>
              <View className="gap-4">
                <View className="rounded-lg border p-4">
                  <Text className="text-sm text-muted-foreground">Admin</Text>
                  <Text className="text-2xl font-bold">{stats?.usersByRole.admin || 0}</Text>
                </View>
                <View className="rounded-lg border p-4">
                  <Text className="text-sm text-muted-foreground">Premium</Text>
                  <Text className="text-2xl font-bold">{stats?.usersByRole.premium || 0}</Text>
                </View>
                <View className="rounded-lg border p-4">
                  <Text className="text-sm text-muted-foreground">Basic</Text>
                  <Text className="text-2xl font-bold">{stats?.usersByRole.basic || 0}</Text>
                </View>
              </View>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <View className="gap-4">
                <Button onPress={() => router.push('/admin/users' as any)}>
                  <Text className="font-semibold text-white">Manage Users</Text>
                </Button>
                <Button variant="outline" onPress={() => router.push('/admin/workflows' as any)}>
                  <Text className="font-semibold">Manage Workflows</Text>
                </Button>
              </View>
            </CardContent>
          </Card>
        </View>
      </ScrollView>
    </Container>
  );
}
