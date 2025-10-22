import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useColorScheme } from 'nativewind';
import { Image, Platform, View } from 'react-native';

import { updateGoogleToken } from '~/services/auth';
import { toast } from '@backpackapp-io/react-native-toast';
import { useAuth } from '~/context/auth';
import Constants from 'expo-constants';

import {
  GoogleSignin,
  GoogleSigninButton,
} from '@react-native-google-signin/google-signin';


const SOCIAL_CONNECTION_STRATEGIES = [
  {
    type: 'oauth_google',
    source: { uri: 'https://img.clerk.com/static/google.png?width=160' },
    useTint: false,
  },
];

GoogleSignin.configure({
  webClientId: Constants.extra?.googleAuth?.expoClientId,
  scopes: ['profile', 'email'], // what API you want to access on behalf of the user, default is email and profile
  offlineAccess: false, // if you want to access Google API on behalf of the user FROM YOUR SERVER
  forceCodeForRefreshToken: false,
  iosClientId: Constants.extra?.googleAuth?.iosClientId,
});


export function SocialConnections() {
  const { colorScheme } = useColorScheme();
  const { refreshUser } = useAuth();

  const GoogleLogin = async () => {
    // check if users' device has google play services
    await GoogleSignin.hasPlayServices();

    // initiates signIn process
    const userInfo = await GoogleSignin.signIn();
    return userInfo;
  };

  const googleSignIn = async () => {
    try {
      const response = await GoogleLogin();

      const { idToken } = response.data ?? {};
      if (idToken) {
        await updateGoogleToken({ credential: idToken });
      }
      toast.success('Successfully signed in with Google');
      await refreshUser();
    } catch (error) {
      console.log('Error', error);
      toast.error('Failed to sign in with Google');
    }
  }

  return (
    <View className="gap-2 sm:flex-row sm:gap-3">
      {SOCIAL_CONNECTION_STRATEGIES.map((strategy) => {
        return (
          <GoogleSigninButton onPress={googleSignIn} />
        )
        return (
          <Button
            key={strategy.type}
            variant="outline"
            size="sm"
            className="sm:flex-1"
            onPress={() => {
              if (strategy.type === 'oauth_google') {
                // const isExpoGo = Constants.appOwnership === 'expo';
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
