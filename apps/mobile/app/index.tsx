import { Stack, Link } from 'expo-router';

import { Container } from '~/components/Container';
import { ScreenContent } from '~/components/ScreenContent';

import { InternalizationExample } from 'components/InternalizationExample';
import { Ping } from '~/components/Ping';
import { KeyboardAvoidingView, View, Text, TouchableOpacity } from 'react-native';
import { APIConfigurator } from '~/components/APIConfigurator';
import { EditScreenInfo } from '~/components/EditScreenInfo';
import { LoginHandler } from '~/components/LoginHandler';
import { Button } from '~/components/Button';

export default function Home() {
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
      <KeyboardAvoidingView className="flex-1" behavior="height">
        <Container>
          <ScreenContent title="Home">
            <>
              <EditScreenInfo path="app/index.tsx" />
              <InternalizationExample />
              <LoginHandler />
            </>

            <View>
              <Ping />
              <APIConfigurator />
              <Link href="/weather" asChild className="m-4">
                <Button title="Go to Weather" />
              </Link>
            </View>
          </ScreenContent>
        </Container>
      </KeyboardAvoidingView>
    </>
  );
}
