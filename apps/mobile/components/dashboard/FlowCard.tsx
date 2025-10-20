import { View, TouchableOpacity } from 'react-native';
import { ChevronRight, Trash2 } from 'lucide-react-native';
import { Text } from '~/components/ui/text';
import { useState } from 'react';

type Props = {
  name: string;
  nodesCount: number;
  edgesCount: number;
  onPress: () => void;
  onDelete: () => void;
};

export default function FlowCard({ name, nodesCount, edgesCount, onPress, onDelete }: Props) {
  const initial = (name?.[0] || 'F').toUpperCase();
  const [showDelete, setShowDelete] = useState(false);

  return (
    <View className="relative">
      <TouchableOpacity
        onPress={onPress}
        onLongPress={() => setShowDelete(true)}
        activeOpacity={0.7}
        className="overflow-hidden rounded-xl border border-border/50 bg-card shadow-sm shadow-black/5">
        <View className="p-5">
          <View className="flex-row items-center justify-between">
            <View className="min-w-0 flex-1 flex-row items-center gap-3">
              <View className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Text className="text-lg font-bold text-primary">{initial}</Text>
              </View>
              <View className="min-w-0 flex-1">
                <Text className="text-base font-semibold" numberOfLines={1}>
                  {name || 'Untitled Flow'}
                </Text>
                <Text className="mt-0.5 text-sm text-muted-foreground" numberOfLines={1}>
                  {nodesCount} {nodesCount === 1 ? 'node' : 'nodes'} • {edgesCount}{' '}
                  {edgesCount === 1 ? 'edge' : 'edges'}
                </Text>
              </View>
            </View>
            <ChevronRight className="ml-2 h-5 w-5 text-muted-foreground" />
          </View>
        </View>
      </TouchableOpacity>
      {showDelete && (
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            onDelete();
            setShowDelete(false);
          }}
          className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-red-500 shadow-md">
          <Trash2 className="h-4 w-4 text-white" />
        </TouchableOpacity>
      )}
    </View>
  );
}
