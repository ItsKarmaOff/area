import { View, Text, TouchableOpacity } from "react-native";
import { ChevronRight, Trash2 } from "lucide-react-native";

type Props = {
  name: string;
  nodesCount: number;
  edgesCount: number;
  onPress: () => void;
  onDelete: () => void;
};

export default function FlowCard({
  name,
  nodesCount,
  edgesCount,
  onPress,
  onDelete,
}: Props) {
  const initial = (name?.[0] || "F").toUpperCase();

  return (
    <View className="group relative">
      <TouchableOpacity
        // onPress={onPress}
        className="transition-all duration-200 hover:shadow-md hover:border-primary/30 bg-white border border-gray-200 rounded-lg shadow-sm"
      >
        <View className="p-5">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3 min-w-0 flex-1">
              <View className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Text className="font-semibold">{initial}</Text>
              </View>
              <View className="min-w-0 flex-1">
                <Text className="font-semibold" numberOfLines={1}>
                  {name || "Untitled Flow"}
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
        className="absolute top-2 right-2 h-8 w-8 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
      >
        <Trash2 className="h-4 w-4 text-white" />
      </TouchableOpacity>
    </View>
  );
}
