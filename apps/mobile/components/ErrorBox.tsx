import { View, Text, ScrollView } from 'react-native';
import { Button } from '~/components/Button';

type Props = {
  error: any;
  onClear?: () => void;
};

export function ErrorBox({ error, onClear }: Props) {
  if (!error) return null;

  const lines: string[] = [];
  if (error.message) lines.push(`Message: ${error.message}`);
  if (error.status) lines.push(`Status: ${error.status} ${error.statusText ?? ''}`);
  if (error.url) lines.push(`URL: ${error.url}`);
  if (error.method) lines.push(`Method: ${error.method}`);
  if (error.body) lines.push(`Body preview: ${error.body}`);
  if (error.data) lines.push(`Server response: ${JSON.stringify(error.data)}`);
  if (error.original) lines.push(`Original: ${String(error.original)}`);

  return (
    <View className="my-2 rounded-md border border-red-300 bg-red-50 p-3">
      <Text className="mb-2 font-bold text-red-800">Erreur réseau</Text>
      <ScrollView style={{ maxHeight: 180 }}>
        {lines.map((l, i) => (
          <Text key={i} className="text-sm text-red-700">
            {l}
          </Text>
        ))}
      </ScrollView>
      {onClear ? <Button title="Fermer" onPress={onClear} className="mt-2" /> : null}
    </View>
  );
}
