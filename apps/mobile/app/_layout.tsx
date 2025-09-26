import { KeyboardProvider } from 'react-native-keyboard-controller';
import '../global.css';

import '~/translation';

import { Stack } from 'expo-router';
import { AuthProvider } from '~/context/auth';
import { PortalHost } from '@rn-primitives/portal';
import { ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { NAV_THEME } from '~/lib/themes';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toasts } from '@backpackapp-io/react-native-toast';



const queryClient = new QueryClient();

export default function Layout() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        {/* <ThemeProvider forceLightMode={false}> */}
        <KeyboardProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <NavigationThemeProvider value={NAV_THEME.light}>
                <Stack />
                <PortalHost />
                <Toasts />
              </NavigationThemeProvider>
            </AuthProvider>
          </QueryClientProvider>
        </KeyboardProvider>
        {/* </ThemeProvider> */}
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
