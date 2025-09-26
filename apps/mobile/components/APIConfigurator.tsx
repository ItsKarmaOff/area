import { Text, TextInput, View, Alert } from 'react-native';

import { setApi, getApi, getApiSync } from '~/services/config';
import { Button } from './ui/button';
import { useState, useEffect } from 'react';
import { useAuth } from '~/context/auth';

export const APIConfigurator = () => {
  const [api, setApiState] = useState<string>(getApiSync());
  const [isLoading, setIsLoading] = useState(false);
  const { resyncAuth } = useAuth();

  useEffect(() => {
    getApi()
      .then((url) => setApiState(url))
      .catch(() => {});
  }, []);

  const handleSetApi = async () => {
    setIsLoading(true);
    try {
      await setApi(api);

      try {
        await resyncAuth();
        Alert.alert('Succès', 'URL API mise à jour et session re-synchronisée');
      } catch {
        Alert.alert('Info', 'URL API mise à jour. Vous devrez peut-être vous reconnecter.');
      }
    } catch {
      Alert.alert('Erreur', "Impossible de mettre à jour l'URL API");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="m-4 flex-col items-center">
      <Text className="mb-2 text-sm text-gray-700">API URL (dev)</Text>
      <TextInput
        value={api}
        onChangeText={setApiState}
        className="mb-2 w-4/5 rounded-md border border-gray-300 px-3 py-2"
        placeholder="http://192.168.x.x:8080"
        autoCapitalize="none"
      />
      <Button
        onPress={handleSetApi}
        disabled={isLoading}
        className={`w-full ${isLoading ? 'opacity-50' : ''}`}>
        {isLoading ? 'Mise à jour...' : 'Set API'}
      </Button>
    </View>
  );
};

export default APIConfigurator;
