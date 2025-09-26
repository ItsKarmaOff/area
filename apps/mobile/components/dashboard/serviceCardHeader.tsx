import { View, Text } from "react-native";
import { ServiceType } from "@repo/types";
import ServiceIcon from "./serviceIcon";
import { useTranslation } from "react-i18next";

type Props = {
  isConnected: boolean | undefined;
  type: ServiceType;
  serviceName: string;
};

export function ServiceCardHeader({ isConnected, type, serviceName }: Props) {
  const { t } = useTranslation();

  return (
    <View>
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-3">
          <ServiceIcon
            type={type}
            isConnected={isConnected}
            serviceName={serviceName}
          />
          <View>
            <Text className="font-semibold">{serviceName}</Text>
            <Text className="text-sm text-muted-foreground">
              {isConnected
                ? t("dashboard.card.service.connected")
                : t("dashboard.card.service.disconnected")}
            </Text>
          </View>
        </View>
        {isConnected && (
          <View className="w-3 h-3 bg-green-500 rounded-full" />
        )}
      </View>
    </View>
  );
}
