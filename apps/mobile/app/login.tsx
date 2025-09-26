import { useState, useEffect } from 'react';
import { View, Alert, Keyboard } from 'react-native';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { Link, Stack, useRouter } from 'expo-router';
import { Container } from '~/components/Container';
import { ScreenContent } from '~/components/ScreenContent';
import { loginUser, fetchSessionToken } from '~/services/auth';
import { saveToken } from '~/services/token';
import { useAuth } from '~/context/auth';
import { ErrorBox } from '~/components/ErrorBox';

import { Input } from '~/components/ui/input';
import { Text } from '~/components/ui/text';
import { Button } from '~/components/ui/button';
import { toast } from '@backpackapp-io/react-native-toast';

interface LoginData {
  email: string;
  password: string;
}

export default function Login() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [loginData, setLoginData] = useState<LoginData>({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setIsKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

  const handleLogin = async () => {
    if (!loginData.email || !loginData.password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setIsLoading(true);

    try {
      await loginUser({ email: loginData.email, password: loginData.password });

      try {
        const tokenRes = await fetchSessionToken();
        const token = tokenRes?.token;
        if (token) await saveToken(token);
      } catch (tokenErr) {
        console.warn('Failed to fetch session token:', tokenErr);
      }
      toast.success('Connexion réussie !');
      // Alert.alert('Succès', 'Connexion réussie !');
      try {
        await refreshUser();
      } catch {}

      try {
        router.navigate('/');
      } catch {}
    } catch (err) {
      setError(err as Error);
      try {
        toast.error('Échec de la connexion');
      } catch {}
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Connexion' }} />
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <Container>
          <ScreenContent title="Connexion">
            <KeyboardAwareScrollView
              className="my-5"
              contentContainerClassName={`justify-center px-4 pt-6 ${!isKeyboardVisible ? 'flex-1' : ''}`}>
              {/* Login Form Card */}
              <View className="mb-6 rounded-lg bg-white p-6 shadow-lg">
                <View className="space-y-4">
                  <ErrorBox error={error} onClear={() => setError(null)} />
                  <Text>Email</Text>
                  <Input
                    value={loginData.email}
                    onChangeText={(text) => setLoginData({ ...loginData, email: text })}
                    placeholder="m@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    textContentType="emailAddress"
                  />
                  <Text>Mot de passe</Text>
                  <Input
                    value={loginData.password}
                    onChangeText={(text) => setLoginData({ ...loginData, password: text })}
                    placeholder="Votre mot de passe"
                    secureTextEntry
                    autoComplete="password"
                    textContentType="password"
                  />

                  <View className="mt-6">
                    <Button
                      onPress={handleLogin}
                      disabled={isLoading}
                      className={`w-full ${isLoading ? 'opacity-50' : ''}`}>
                      {isLoading ? 'Connexion...' : 'Se connecter'}
                    </Button>
                  </View>
                </View>

                {/* Footer */}
                <View className="items-center justify-center pt-4 text-center">
                  <Link href="/register" asChild>
                    <Text className="font-medium text-indigo-600 underline">S&apos;inscrire</Text>
                  </Link>
                </View>
              </View>
            </KeyboardAwareScrollView>
          </ScreenContent>
        </Container>
      </KeyboardAvoidingView>
    </>
  );
}
