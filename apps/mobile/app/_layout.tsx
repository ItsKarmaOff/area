import '../global.css';

import '~/translation';

import { Stack } from 'expo-router';
import { AuthProvider } from '~/context/auth';
import { InputFocusProvider } from '~/context/input-focus';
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
    <InputFocusProvider>
      <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <NavigationThemeProvider value={NAV_THEME.light}>
                <Stack />
                <PortalHost />
                <Toasts />
              </NavigationThemeProvider>
            </AuthProvider>
          </QueryClientProvider>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </InputFocusProvider>
  );
}
