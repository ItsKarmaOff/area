import { Stack, Link } from 'expo-router';
import { Container } from '~/components/Container';
import { InternalizationExample } from 'components/InternalizationExample';
import { Ping } from '~/components/Ping';
import { View, ScrollView } from 'react-native';
import { APIConfigurator } from '~/components/APIConfigurator';
import { EditScreenInfo } from '~/components/EditScreenInfo';
import { LoginHandler } from '~/components/LoginHandler';
import { Button } from '~/components/ui/button';
import { useAuth } from '~/context/auth';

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
          className="flex-1 pt-4"
          contentContainerClassName="justify-center px-4 pb-6"
          showsVerticalScrollIndicator={false}>
          <>
            <EditScreenInfo path="app/index.tsx" />
            <InternalizationExample />
            <LoginHandler />
          </>
          <View>
            <Ping />
            <APIConfigurator />
            <Link href="/weather" asChild className="m-4">
              <Button>Go to Weather</Button>
            </Link>
            {user && (
              <>
                <Link href="/dashboard" asChild className="m-4">
                  <Button>Dashboard</Button>
                </Link>
              </>
            )}
          </View>
        </ScrollView>
      </Container>
    </>
  );
}
