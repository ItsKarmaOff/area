import { SocialConnections } from '@/components/social-connections';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { toast } from '@backpackapp-io/react-native-toast';
import { Link, Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { useState, useEffect } from 'react';
import { type TextInput, View, Keyboard } from 'react-native';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useAuth } from '~/context/auth';
import { loginUser, fetchSessionToken } from '~/services/auth';
import { saveToken } from '~/services/token';

interface LoginData {
  email: string;
  password: string;
}

export function SignInForm() {
  const passwordInputRef = React.useRef<TextInput>(null);

  const { refreshUser } = useAuth();
  const router = useRouter();

  const [loginData, setLoginData] = useState<LoginData>({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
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

  function onEmailSubmitEditing() {
    passwordInputRef.current?.focus();
  }

  async function onSubmit() {
    if (!loginData.email || !loginData.password) {
      toast.error('Error: Please fill all the fields.');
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
    } catch {
      try {
        toast.error('Échec de la connexion');
      } catch {}
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: 'Connexion' }} />
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <KeyboardAwareScrollView
          className="my-5"
          contentContainerClassName={`justify-center px-4 pt-6 ${!isKeyboardVisible ? 'flex-1' : ''}`}>
          <View className="gap-6">
            <Card className="border-border/0 shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
              <CardHeader>
                <CardTitle className="text-center text-xl sm:text-left">
                  Sign in to your app
                </CardTitle>
                <CardDescription className="text-center sm:text-left">
                  Welcome back! Please sign in to continue
                </CardDescription>
              </CardHeader>
              <CardContent className="gap-6">
                <View className="gap-6">
                  <View className="gap-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      value={loginData.email}
                      onChangeText={(text) => setLoginData({ ...loginData, email: text })}
                      id="email"
                      placeholder="m@example.com"
                      keyboardType="email-address"
                      autoComplete="email"
                      autoCapitalize="none"
                      onSubmitEditing={onEmailSubmitEditing}
                      returnKeyType="next"
                      submitBehavior="submit"
                    />
                  </View>
                  <View className="gap-1.5">
                    <View className="flex-row items-center">
                      <Label htmlFor="password">Password</Label>
                    </View>
                    <Input
                      value={loginData.password}
                      onChangeText={(text) => setLoginData({ ...loginData, password: text })}
                      ref={passwordInputRef}
                      id="password"
                      secureTextEntry
                      returnKeyType="send"
                      onSubmitEditing={onSubmit}
                    />
                  </View>
                  <Button
                    onPress={onSubmit}
                    disabled={isLoading}
                    className={`w-full ${isLoading ? 'opacity-50' : ''}`}>
                    {isLoading ? 'Connexion...' : 'Continue'}
                  </Button>
                </View>
                <Text className="text-center text-sm">
                  Don&apos;t have an account?{' '}
                  <Link href="/register" asChild>
                    <Text className="text-sm underline underline-offset-4">Sign up</Text>
                  </Link>
                </Text>
                <View className="flex-row items-center">
                  <Separator className="flex-1" />
                  <Text className="px-4 text-sm text-muted-foreground">or</Text>
                  <Separator className="flex-1" />
                </View>
                <SocialConnections />
              </CardContent>
            </Card>
          </View>
        </KeyboardAwareScrollView>
      </KeyboardAvoidingView>
    </>
  );
}
