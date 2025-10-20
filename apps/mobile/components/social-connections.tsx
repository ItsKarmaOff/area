import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useColorScheme } from 'nativewind';
import { Image, Platform, View } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import { useEffect } from 'react';
import { fetchSessionToken, updateGoogleToken } from '~/services/auth';
import { toast } from '@backpackapp-io/react-native-toast';
import { saveToken } from '~/services/token';
import { useAuth } from '~/context/auth';
import Constants from 'expo-constants';

const { expoClientId } = Constants.expoConfig?.extra?.googleAuth;

const SOCIAL_CONNECTION_STRATEGIES = [
  // {
  //   type: 'oauth_apple',
  //   source: { uri: 'https://img.clerk.com/static/apple.png?width=160' },
  //   useTint: true,
  // },
  {
    type: 'oauth_google',
    source: { uri: 'https://img.clerk.com/static/google.png?width=160' },
    useTint: false,
  },
  // {
  //   type: 'oauth_github',
  //   source: { uri: 'https://img.clerk.com/static/github.png?width=160' },
  //   useTint: true,
  // },
];

export function SocialConnections() {
  const { colorScheme } = useColorScheme();
  const { refreshUser } = useAuth();

  const [, response, promptAsync] = Google.useAuthRequest({
    iosClientId: expoClientId,
    clientId: process.env.EXPO_GOOGLE_CLIENT_ID,
    androidClientId: 'TODO',
  });

  useEffect(() => {
    async function handleGoogle() {
      if (response?.type === 'success') {
        const { idToken } = response.authentication!;
        if (!idToken) {
          toast.error("Google didn't return an id_token");
          return;
        }
        try {
          await updateGoogleToken({ credential: idToken });
          try {
            const tokenRes = await fetchSessionToken();
            const token = tokenRes?.token;
            if (token) await saveToken(token);
            try {
              await refreshUser();
            } catch {}
          } catch (tokenErr) {
            console.warn('Failed to fetch session token:', tokenErr);
          }
          toast.success('Connected with Google !');
        } catch {
          toast.error('Error when connecting with Google.');
        }
      }
    }
    handleGoogle();
  }, [refreshUser, response]);
  return (
    <View className="gap-2 sm:flex-row sm:gap-3">
      {SOCIAL_CONNECTION_STRATEGIES.map((strategy) => {
        return (
          <Button
            key={strategy.type}
            variant="outline"
            size="sm"
            className="sm:flex-1"
            onPress={() => {
              if (strategy.type === 'oauth_google') {
                promptAsync();
              }
            }}>
            <Image
              className={cn('size-4', strategy.useTint && Platform.select({ web: 'dark:invert' }))}
              tintColor={Platform.select({
                native: strategy.useTint ? (colorScheme === 'dark' ? 'white' : 'black') : undefined,
              })}
              source={strategy.source}
            />
          </Button>
        );
      })}
    </View>
  );
}
