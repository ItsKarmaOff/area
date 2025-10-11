import { View, Text, TouchableOpacity } from 'react-native';
import { ChevronRight, Trash2 } from 'lucide-react-native';

type Props = {
  name: string;
  nodesCount: number;
  edgesCount: number;
  onPress: () => void;
  onDelete: () => void;
};

export default function FlowCard({ name, nodesCount, edgesCount, onPress, onDelete }: Props) {
  const initial = (name?.[0] || 'F').toUpperCase();

  return (
    <View className="group relative">
      <TouchableOpacity
        // onPress={onPress}
        className="rounded-lg border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:border-primary/30 hover:shadow-md">
        <View className="p-5">
          <View className="flex-row items-center justify-between">
            <View className="min-w-0 flex-1 flex-row items-center gap-3">
              <View className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Text className="font-semibold">{initial}</Text>
              </View>
              <View className="min-w-0 flex-1">
                <Text className="font-semibold" numberOfLines={1}>
                  {name || 'Untitled Flow'}
                </Text>
                <Text className="text-xs text-gray-500" numberOfLines={1}>
                  {nodesCount} nodes • {edgesCount} edges
                </Text>
              </View>
            </View>
            <ChevronRight className="h-5 w-5 text-gray-400" />
          </View>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <Trash2 className="h-4 w-4 text-white" />
      </TouchableOpacity>
    </View>
  );
}
