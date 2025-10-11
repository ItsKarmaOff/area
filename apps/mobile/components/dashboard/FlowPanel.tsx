import { Key, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { View, Text, TouchableOpacity, TextInput, Modal, ScrollView } from "react-native";
import { Plus, Settings, Zap } from "lucide-react-native";
import { toast } from "@backpackapp-io/react-native-toast";
import { useTranslation } from "react-i18next";
import { getFlows, createFlow, deleteFlow } from "@/services/flows/flows";
import { useNavigation } from "@react-navigation/native";
import FlowCard from "./FlowCard";
import { IFlow } from "@/types";

export default function FlowsPanel() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const {
    data: flows,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["flows"],
    queryFn: getFlows,
  });

  const [openCreate, setOpenCreate] = useState(false);
  const [flowName, setFlowName] = useState("");

  const createFlowMutation = useMutation({
    mutationFn: (name: string) => createFlow(name),
    onSuccess: async () => {
      setOpenCreate(false);
      setFlowName("");
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
      toast.success(t("flows.toast.created") || "Flow created");
    },
    onError: () =>
      toast.error(t("flows.toast.createError") || "Failed to create flow"),
  });

  const deleteFlowMutation = useMutation({
    mutationFn: (id: string) => deleteFlow(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["flows"] });
      toast.success(t("flows.toast.deleted") || "Flow deleted");
    },
    onError: () =>
      toast.error(t("flows.toast.deleteError") || "Failed to delete flow"),
  });

  const handleCreateFlow = () => {
    const name = flowName.trim();
    if (!name) {
      toast.error(t("flows.toast.noName") || "Please enter a flow name");
      return;
    }
    createFlowMutation.mutate(name);
  };

  const goToFlow = (id: string) => navigation.navigate('Workflow' as never);

  return (
    <View className="border-none shadow-lg bg-white rounded-lg">
      <View className="pb-6 p-6">
        <View className="flex-row items-center justify-between">
          <View>
            <View className="text-2xl flex-row items-center gap-2">
              <Settings className="h-6 w-6" />
              <Text className="text-2xl font-semibold">
                {t("flows.card.title") || "Create a workflow"}
              </Text>
            </View>
            <Text className="text-base mt-2 text-gray-600">
              {t("flows.card.description") || "Create and manage your flows"}
            </Text>
            <TouchableOpacity
              onPress={() => setOpenCreate(true)}
              className="flex-row items-center rounded-md bg-primary px-4 py-2"
            >
              <Plus className="h-4" color={"white"} />
              <Text className="text-white font-medium ml-2">
                {t("flows.button.new") || "New Flow"}
              </Text>
            </TouchableOpacity>
          </View>


          <Modal
            visible={openCreate}
            transparent
            animationType="fade"
            onRequestClose={() => setOpenCreate(false)}
          >
            <View className="flex-1 bg-black/50 justify-center items-center p-4">
              <View className="bg-white rounded-lg p-6 w-full max-w-md">
                <Text className="text-lg font-semibold mb-2">
                  {t("flows.dialog.title") || "Create a new flow"}
                </Text>
                <Text className="text-gray-600 mb-4">
                  {t("flows.dialog.subtitle") || "Pick a name for your flow"}
                </Text>

                <View className="space-y-4">
                  <View className="gap-2">
                    <Text className="text-sm font-medium">
                      {t("flows.dialog.label") || "Flow name"}
                    </Text>
                    <TextInput
                      className="border border-gray-300 rounded-md px-3 py-2"
                      placeholder={
                        t("flows.dialog.placeholder") ||
                        "ex: Send mail every 10 seconds"
                      }
                      value={flowName}
                      onChangeText={setFlowName}
                      editable={!createFlowMutation.isPending}
                    />
                  </View>
                  <View className="flex-row justify-end gap-2">
                    <TouchableOpacity
                      onPress={() => setOpenCreate(false)}
                      disabled={createFlowMutation.isPending}
                      className="border border-gray-300 rounded-md px-4 py-2"
                    >
                      <Text className="text-gray-700">
                        {t("common.cancel") || "Cancel"}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleCreateFlow}
                      disabled={createFlowMutation.isPending}
                      className="bg-primary rounded-md px-4 py-2"
                    >
                      <Text className="text-white">
                        {createFlowMutation.isPending
                          ? t("common.creating") || "Creating..."
                          : t("common.create") || "Create"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </View>

      <ScrollView className="p-6">
        {isLoading && (
          <View className="text-center py-12">
            <Text className="text-gray-500">
              {t("common.loading") || "Loading..."}
            </Text>
          </View>
        )}
        {isError && (
          <View className="text-center py-12">
            <Text className="text-red-500">
              {t("common.error") || "Something went wrong."}
            </Text>
          </View>
        )}
        {(!flows || flows.length === 0) && !isLoading && !isError && (
          <View className="text-center py-16">
            <View className="w-16 h-16 rounded-full bg-gray-100 mx-auto mb-4 flex items-center justify-center">
              <Zap className="w-8 h-8 text-gray-400" />
            </View>
            <Text className="text-lg font-semibold mb-1">
              {t("flows.empty.title") || "No flows yet"}
            </Text>
            <Text className="text-sm text-gray-500 mb-4">
              {t("flows.empty.subtitle") ||
                "Create your first automation by clicking \"New Flow\"."}
            </Text>
          </View>
        )}

        {flows && flows.length > 0 && (
          <View className="gap-4">
            {flows.map((flow: IFlow) => (
              <FlowCard
                key={flow._id as unknown as Key}
                name={flow.name}
                nodesCount={flow.nodes?.length || 0}
                edgesCount={flow.edges?.length || 0}
                onPress={() => goToFlow(flow._id.toString())}
                onDelete={() => deleteFlowMutation.mutate(flow._id.toString())}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
