import '../global.css';

import '~/translation';

import { router, Stack, useRouter } from 'expo-router';
import { AuthProvider, useAuth } from '~/context/auth';
import { InputFocusProvider } from '~/context/input-focus';
import { InputFocusModal } from '~/components/ui/input-focus-modal';
import { PortalHost } from '@rn-primitives/portal';
import { ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { NAV_THEME } from '~/lib/themes';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { toast, Toasts } from '@backpackapp-io/react-native-toast';
import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { TouchableOpacity, View } from 'react-native';
import { Settings, LogIn, LogOut } from 'lucide-react-native';

const queryClient = new QueryClient();

function StackNavigation() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleAuthButtonPress = async () => {
    if (user) {
      // User is logged in, so logout
      await logout();
      router.replace('/');
    } else {
      // User is not logged in, so go to login
      router.push('/login');
    }
  };

  return (
    <Stack
      screenOptions={{
        headerRight: () => (
          <View className="mr-4 flex-row items-center gap-2">
            <TouchableOpacity
              onPress={handleAuthButtonPress}
              className="p-2"
              accessibilityLabel={user ? 'Logout' : 'Login'}>
              {user ? (
                <LogOut size={24} className="text-foreground" />
              ) : (
                <LogIn size={24} className="text-foreground" />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/settings')}
              className="p-2"
              accessibilityLabel="Settings">
              <Settings size={24} className="text-foreground" />
            </TouchableOpacity>
          </View>
        ),
      }}
    />
  );
}

export default function Layout() {
  useEffect(() => {
    async function handleDeepLink(event: { url: string }) {
      const parsed = Linking.parse(event.url);
      const path = parsed.path;
      const query = parsed.queryParams || {};

      console.log('Deep link reçu:', parsed);

      if (path === 'dashboard') {
        toast.success(`${query.connected} connected successfully`);
        await queryClient.invalidateQueries({ queryKey: ['services'] });
        router.push('/dashboard');
      }
    }
    const sub = Linking.addEventListener('url', handleDeepLink);

    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink({ url });
    });
    return () => sub.remove();
  }, []);

  return (
    <InputFocusProvider>
      <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <NavigationThemeProvider value={NAV_THEME.light}>
                <StackNavigation />
                <PortalHost />
                <Toasts />
              </NavigationThemeProvider>
            </AuthProvider>
          </QueryClientProvider>
        </GestureHandlerRootView>
      </SafeAreaProvider>
      <InputFocusModal />
    </InputFocusProvider>
  );
}
