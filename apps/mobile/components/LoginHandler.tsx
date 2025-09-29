import { Link } from 'expo-router';
import { useAuth } from '~/context/auth';
import { Alert, Text, View } from 'react-native';
import { Button } from './ui/button';

export const LoginHandler = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      Alert.alert('Succès', 'Déconnexion réussie !');
    } catch (err: any) {
      Alert.alert('Erreur', err?.message || 'Échec de la déconnexion');
    }
  };

  return (
    <>
      {!user ? (
        <Link href="/login" asChild className="m-4">
          <Button variant={'default'}>Se connecter</Button>
        </Link>
      ) : (
        <View className="m-4 items-center">
          <Button variant={'default'} onPress={handleLogout} className="w-full">
            Se Déconnecter
          </Button>
          <View className="h-2" />
          <Text className="items-center text-sm text-green-600">
            Connecté en tant que {user.name}
          </Text>
        </View>
      )}
    </>
  );
};

export default LoginHandler;
