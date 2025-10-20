import { Stack, Link } from 'expo-router';
import { Container } from '~/components/Container';
import { InternalizationExample } from 'components/InternalizationExample';
import { Ping } from '~/components/Ping';
import { View, ScrollView } from 'react-native';
import { APIConfigurator } from '~/components/APIConfigurator';
import { LoginHandler } from '~/components/LoginHandler';
import { Button } from '~/components/ui/button';
import { Text } from '~/components/ui/text';
import { useAuth } from '~/context/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Workflow, Cloud, Settings } from 'lucide-react-native';

export default function Home() {
  const { user } = useAuth();
  return (
    <>
      <Stack.Screen
        options={{
          title: 'Home',
          headerBackVisible: false,
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />
      <Container>
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-4 py-6"
          showsVerticalScrollIndicator={false}>
          {/* Welcome Section */}
          {user && (
            <View className="mb-6">
              <Text className="text-2xl font-bold">Welcome back!</Text>
              <Text className="mt-1 text-base text-muted-foreground">
                Manage your automations and services
              </Text>
            </View>
          )}

          {/* Auth Section */}
          <View className="mb-6 gap-4">
            <LoginHandler />
            <InternalizationExample />
          </View>

          {/* Quick Actions */}
          {user && (
            <View className="mb-6 gap-3">
              <Text className="text-lg font-semibold">Quick Actions</Text>
              <View className="gap-3">
                <Link href="/dashboard" asChild>
                  <Button className="h-auto flex-row items-center justify-start gap-3 bg-primary px-4 py-4">
                    <Workflow size={24} color="white" />
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-primary-foreground">
                        Dashboard
                      </Text>
                      <Text className="text-sm text-primary-foreground/80">
                        View your workflows and services
                      </Text>
                    </View>
                  </Button>
                </Link>
                <Link href="/weather" asChild>
                  <Button
                    variant="outline"
                    className="h-auto flex-row items-center justify-start gap-3 px-4 py-4">
                    <Cloud size={24} color="#6366f1" />
                    <View className="flex-1">
                      <Text className="text-base font-semibold">Weather</Text>
                      <Text className="text-sm text-muted-foreground">
                        Check weather information
                      </Text>
                    </View>
                  </Button>
                </Link>
              </View>
            </View>
          )}

          {/* Developer Tools */}
          <Card className="border-border/50">
            <CardHeader>
              <View className="flex-row items-center gap-2">
                <Settings size={20} className="text-primary" />
                <CardTitle className="text-lg">Developer Tools</CardTitle>
              </View>
              <CardDescription>Configuration and testing utilities</CardDescription>
            </CardHeader>
            <CardContent className="gap-4">
              <Ping />
              <APIConfigurator />
            </CardContent>
          </Card>
        </ScrollView>
      </Container>
    </>
  );
}
