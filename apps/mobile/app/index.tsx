import { Stack } from 'expo-router';

import { Container } from '~/components/Container';
import { ScreenContent } from '~/components/ScreenContent';

import { InternalizationExample } from 'components/InternalizationExample';
import { Ping } from '~/components/Ping';
import { View } from 'react-native';

export default function Home() {
  return (
    <>
      <Stack.Screen options={{ title: 'Home' }} />
      <Container>
        <ScreenContent path="app/index.tsx" title="Home">
          <InternalizationExample />

          <View>
            <Ping />
          </View>
        </ScreenContent>
      </Container>
    </>
  );
}
