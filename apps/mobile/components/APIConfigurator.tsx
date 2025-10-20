import { View, Alert } from 'react-native';

import { setApi, getApi, getApiSync } from '~/services/config';
import { Button } from './ui/button';
import { FocusInput } from './ui/focus-input';
import { Label } from './ui/label';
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
    <View className="mx-4 my-2 flex-col">
      <View className="mb-1.5 gap-1.5">
        <Label>API URL (dev)</Label>
        <FocusInput
          label="API URL (dev)"
          value={api}
          onChange={setApiState}
          placeholder="http://192.168.x.x:8080"
          keyboardType="url"
          helperText="Enter the API URL for development (e.g., http://192.168.x.x:8080)"
        />
      </View>
      <Button
        onPress={handleSetApi}
        disabled={isLoading}
        className={`mt-2 ${isLoading ? 'opacity-50' : ''}`}>
        {isLoading ? 'Mise à jour...' : 'Set API'}
      </Button>
    </View>
  );
};

export default APIConfigurator;
