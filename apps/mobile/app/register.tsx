import { useState, useEffect } from 'react';
import { View, Alert, Keyboard } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Button } from '~/components/Button';
import { Container } from '~/components/Container';
import { Input } from '~/components/Input';
import { ScreenContent } from '~/components/ScreenContent';
import { registerUser, fetchSessionToken } from '~/services/auth';
import { saveToken } from '~/services/token';
import { useAuth } from '~/context/auth';
import { ErrorBox } from '~/components/ErrorBox';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';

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
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <Container>
          <ScreenContent title="Inscription">
            <KeyboardAwareScrollView
              className="my-5"
              contentContainerClassName={`justify-center px-4 pt-6 ${!isKeyboardVisible ? 'flex-1' : ''}`}>
              {/* Register Form Card */}
              <View className="mb-6 rounded-lg bg-white p-6 shadow-lg">
                <View className="space-y-4">
                  <ErrorBox error={error} onClear={() => setError(null)} />
                  <Input
                    label="Nom"
                    value={registerData.name}
                    onChangeText={(text) => setRegisterData({ ...registerData, name: text })}
                    placeholder="Votre nom complet"
                    autoComplete="name"
                    textContentType="name"
                  />

                  <Input
                    label="Email"
                    value={registerData.email}
                    onChangeText={(text) => setRegisterData({ ...registerData, email: text })}
                    placeholder="m@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    textContentType="emailAddress"
                  />

                  <Input
                    label="Mot de passe"
                    value={registerData.password}
                    onChangeText={(text) => setRegisterData({ ...registerData, password: text })}
                    placeholder="Au moins 6 caractères"
                    secureTextEntry
                    autoComplete="new-password"
                    textContentType="newPassword"
                  />

                  <Input
                    label="Confirmer le mot de passe"
                    value={registerData.confirmPassword}
                    onChangeText={(text) =>
                      setRegisterData({ ...registerData, confirmPassword: text })
                    }
                    placeholder="Confirmez votre mot de passe"
                    secureTextEntry
                    autoComplete="new-password"
                    textContentType="newPassword"
                  />

                  <View className="mt-6">
                    <Button
                      title={isLoading ? 'Inscription...' : "S'inscrire"}
                      onPress={handleRegister}
                      disabled={isLoading}
                      className={`w-full ${isLoading ? 'opacity-50' : ''}`}
                    />
                  </View>
                </View>
              </View>
            </KeyboardAwareScrollView>
          </ScreenContent>
        </Container>
      </KeyboardAvoidingView>
    </>
  );
}
