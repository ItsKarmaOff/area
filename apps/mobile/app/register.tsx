import { useState } from 'react';
import { View, Alert, ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Container } from '~/components/Container';
import { registerUser, fetchSessionToken } from '~/services/auth';
import { saveToken } from '~/services/token';
import { useAuth } from '~/context/auth';
import { ErrorBox } from '~/components/ErrorBox';
import { Button } from '~/components/ui/button';
import { FocusInput } from '~/components/ui/focus-input';
import { Label } from '~/components/ui/label';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function Register() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [registerData, setRegisterData] = useState<RegisterData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const handleRegister = async () => {
    if (
      !registerData.name ||
      !registerData.email ||
      !registerData.password ||
      !registerData.confirmPassword
    ) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    if (registerData.password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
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

      Alert.alert('Succès', 'Inscription réussie !');
      try {
        await refreshUser();
      } catch {}

      try {
        router.navigate('/');
      } catch {}
    } catch (err: any) {
      setError(err ?? { message: String(err) });
      Alert.alert('Erreur', err?.message || "Échec de l'inscription");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Inscription' }} />
      <Container>
        <ScrollView className="flex-1 pt-4" contentContainerClassName="justify-center px-4 pb-6">
          {/* Register Form Card */}
          <View className="mb-6 rounded-lg bg-white p-6 shadow-lg">
            <View className="space-y-4">
              <ErrorBox error={error} onClear={() => setError(null)} />

              <View className="gap-1.5">
                <Label>Name</Label>
                <FocusInput
                  label="Name"
                  value={registerData.name}
                  onChange={(text) => setRegisterData({ ...registerData, name: text })}
                  placeholder="Votre nom complet"
                  helperText="Enter your full name"
                />
              </View>

              <View className="gap-1.5">
                <Label>Email</Label>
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
                <Label>Mot de passe</Label>
                <FocusInput
                  label="Mot de passe"
                  value={registerData.password}
                  onChange={(text) => setRegisterData({ ...registerData, password: text })}
                  placeholder="Au moins 6 caractères"
                  secureTextEntry
                  helperText="Password must be at least 6 characters"
                />
              </View>

              <View className="gap-1.5">
                <Label>Confirmer le mot de passe</Label>
                <FocusInput
                  label="Confirmer le mot de passe"
                  value={registerData.confirmPassword}
                  onChange={(text) => setRegisterData({ ...registerData, confirmPassword: text })}
                  placeholder="Confirmez votre mot de passe"
                  secureTextEntry
                  helperText="Re-enter your password to confirm"
                />
              </View>

              <View className="mt-6">
                <Button
                  onPress={handleRegister}
                  disabled={isLoading}
                  className={`w-full ${isLoading ? 'opacity-50' : ''}`}>
                  {isLoading ? 'Inscription...' : "S'inscrire"}
                </Button>
              </View>
            </View>
          </View>
        </ScrollView>
      </Container>
    </>
  );
}
