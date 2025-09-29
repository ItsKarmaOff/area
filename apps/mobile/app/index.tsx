import { Stack, Link } from 'expo-router';
import { Container } from '~/components/Container';
import { ScreenContent } from '~/components/ScreenContent';
import { InternalizationExample } from 'components/InternalizationExample';
import { Ping } from '~/components/Ping';
import { View } from 'react-native';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { APIConfigurator } from '~/components/APIConfigurator';
import { EditScreenInfo } from '~/components/EditScreenInfo';
import { LoginHandler } from '~/components/LoginHandler';
import { Button } from '~/components/ui/button';
import { Text } from '~/components/ui/text';
import { useAuth } from '~/context/auth';
import Dashboard from './dashboard';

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
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <Container>
          <ScreenContent title="Home">
            <KeyboardAwareScrollView
              className="my-5"
              contentContainerClassName="justify-center px-4 pt-6">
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
            </KeyboardAwareScrollView>
          </ScreenContent>
        </Container>
      </KeyboardAvoidingView>
    </>
  );
}
