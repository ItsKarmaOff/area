import { useState, useEffect } from 'react';
import { View, ScrollView } from 'react-native';
import { Stack, useRouter, Link } from 'expo-router';
import { registerUser, fetchSessionToken } from '~/services/auth';
import { saveToken } from '~/services/token';
import { useAuth } from '~/context/auth';
import { Button } from '~/components/ui/button';
import { FocusInput } from '~/components/ui/focus-input';
import { Label } from '~/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Text } from '~/components/ui/text';
import { Separator } from '~/components/ui/separator';
import { SocialConnections } from '~/components/social-connections';
import { toast } from '@backpackapp-io/react-native-toast';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function Register() {
  const router = useRouter();
  const { refreshUser, user } = useAuth();
  const [registerData, setRegisterData] = useState<RegisterData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  // If user is already authenticated, redirect to dashboard
  useEffect(() => {
    if (user) {
      router.replace('/dashboard');
    }
  }, [user, router]);

  const handleRegister = async () => {
    if (
      !registerData.name ||
      !registerData.email ||
      !registerData.password ||
      !registerData.confirmPassword
    ) {
      toast.error('Error: Please fill all the fields.');
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      toast.error('Error: Passwords do not match.');
      return;
    }

    if (registerData.password.length < 6) {
      toast.error('Error: Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);

    try {
      await registerUser({
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
      });

      try {
        const tokenRes = await fetchSessionToken();
        const token = tokenRes?.token;
        if (token) await saveToken(token);
      } catch (tokenErr) {
        console.warn('Failed to fetch session token:', tokenErr);
      }

      toast.success('Registration successful!');
      try {
        await refreshUser();
      } catch {}

      try {
        router.replace('/dashboard');
      } catch {}
    } catch (err: any) {
      toast.error(err?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Sign Up' }} />
      <ScrollView className="mb-5" contentContainerClassName="justify-center px-4 pt-6">
        <View className="gap-6">
          <Card className="border-border/0 shadow-none sm:border-border sm:shadow-sm sm:shadow-black/5">
            <CardHeader>
              <CardTitle className="text-center text-xl sm:text-left">
                Create your account
              </CardTitle>
              <CardDescription className="text-center sm:text-left">
                Sign up to start automating your workflows
              </CardDescription>
            </CardHeader>
            <CardContent className="gap-6">
              <View className="gap-6">
                <View className="gap-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <FocusInput
                    label="Full Name"
                    value={registerData.name}
                    onChange={(text) => setRegisterData({ ...registerData, name: text })}
                    placeholder="John Doe"
                    helperText="Enter your full name"
                  />
                </View>
                <View className="gap-1.5">
                  <Label htmlFor="email">Email</Label>
                  <FocusInput
                    label="Email"
                    value={registerData.email}
                    onChange={(text) => setRegisterData({ ...registerData, email: text })}
                    placeholder="m@example.com"
                    keyboardType="email-address"
                    helperText="Enter your email address"
                  />
                </View>
                <View className="gap-1.5">
                  <Label htmlFor="password">Password</Label>
                  <FocusInput
                    label="Password"
                    value={registerData.password}
                    onChange={(text) => setRegisterData({ ...registerData, password: text })}
                    placeholder="At least 6 characters"
                    secureTextEntry
                    helperText="Create a strong password"
                  />
                </View>
                <View className="gap-1.5">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <FocusInput
                    label="Confirm Password"
                    value={registerData.confirmPassword}
                    onChange={(text) => setRegisterData({ ...registerData, confirmPassword: text })}
                    placeholder="Re-enter your password"
                    secureTextEntry
                    helperText="Confirm your password"
                  />
                </View>
                <Button
                  onPress={handleRegister}
                  disabled={isLoading}
                  className={`w-full ${isLoading ? 'opacity-50' : ''}`}>
                  {isLoading ? 'Creating account...' : 'Sign up'}
                </Button>
              </View>
              <Text className="text-center text-sm">
                Already have an account?{' '}
                <Link href="/login" asChild>
                  <Text className="text-sm underline underline-offset-4">Sign in</Text>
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
