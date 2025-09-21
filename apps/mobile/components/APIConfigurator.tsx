import { Text, TextInput, View } from 'react-native';

import { setApi, getApi } from '~/services/config';
import { Button } from './Button';
import { useState } from 'react';

export const APIConfigurator = () => {
  const [api, setApiState] = useState<string>(getApi());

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
        title="Set API"
        onPress={() => {
          setApi(api);
        }}
        className="w-full"
      />
    </View>
  );
};

export default APIConfigurator;
