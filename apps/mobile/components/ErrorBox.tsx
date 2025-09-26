import { View, Text, ScrollView } from 'react-native';
import { Button } from '~/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircleIcon, CircleX } from 'lucide-react-native';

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
    <View>
      <Alert variant="destructive" icon={CircleX}>
        <AlertTitle>Erreur réseau</AlertTitle>
        <ScrollView style={{ maxHeight: 180 }}>
          {lines.map((l, i) => (
            <Text key={i} className="text-sm">
              {l}
            </Text>
          ))}
        </ScrollView>
        {onClear ? (
          <Button onPress={onClear} className="mt-2">
            Fermer
          </Button>
        ) : null}
      </Alert>
    </View>
  );
}
