import { Link, Stack } from 'expo-router';

import { Container } from '~/components/Container';
import { ScreenContent } from '~/components/ScreenContent';

import { InternalizationExample } from 'components/InternalizationExample';
import { Ping } from '~/components/Ping';
import { KeyboardAvoidingView, View } from 'react-native';
import { APIConfigurator } from '~/components/APIConfigurator';
import { EditScreenInfo } from '~/components/EditScreenInfo';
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
              <Link href="/login" asChild className="m-4">
                <Button title="Se connecter" />
              </Link>
            </>

            <View>
              <Ping />
              <APIConfigurator />
            </View>
          </ScreenContent>
        </Container>
      </KeyboardAvoidingView>
    </>
  );
}
