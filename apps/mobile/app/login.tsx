import { SocialConnections } from '@/components/social-connections';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FocusInput } from '~/components/ui/focus-input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { toast } from '@backpackapp-io/react-native-toast';
import { Link, Stack, useRouter } from 'expo-router';
import * as React from 'react';
import { useState, useEffect } from 'react';
import { View, ScrollView } from 'react-native';
import { useAuth } from '~/context/auth';
import { loginUser, fetchSessionToken } from '~/services/auth';
import { saveToken } from '~/services/token';

interface LoginData {
  email: string;
  password: string;
}

export default function Login() {
  const { refreshUser, user } = useAuth();
  const router = useRouter();

  const [loginData, setLoginData] = useState<LoginData>({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  // If user is already authenticated, redirect to dashboard
  useEffect(() => {
    if (user) {
      router.replace('/dashboard');
    }
  }, [user, router]);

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
      try {
        await refreshUser();
      } catch {}

      try {
        router.replace('/dashboard');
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
      <ScrollView className="mb-5" contentContainerClassName="justify-center px-4 pt-6">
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
                  <FocusInput
                    label="Email"
                    value={loginData.email}
                    onChange={(text) => setLoginData({ ...loginData, email: text })}
                    placeholder="m@example.com"
                    keyboardType="email-address"
                    helperText="Enter your email address"
                  />
                </View>
                <View className="gap-1.5">
                  <View className="flex-row items-center">
                    <Label htmlFor="password">Password</Label>
                  </View>
                  <FocusInput
                    label="Password"
                    value={loginData.password}
                    onChange={(text) => setLoginData({ ...loginData, password: text })}
                    placeholder="Enter your password"
                    secureTextEntry
                    helperText="Enter your password"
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
      </ScrollView>
    </>
  );
}
