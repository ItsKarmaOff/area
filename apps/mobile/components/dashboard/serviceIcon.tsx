import { View } from "react-native";
import { ServiceLogo } from "./const";
import { ServiceType } from "@repo/types";

type Props = {
  type: ServiceType;
  isConnected: boolean | undefined;
  serviceName: string;
};

export default function ServiceIcon({ type, isConnected, serviceName }: Props) {
  const Logo = ServiceLogo[type];
  return (
    <View
      className={`p-2 rounded-lg ${isConnected ? "bg-primary/10" : "bg-muted"}`}
    >
      {Logo ? <Logo width={24} height={24} accessibilityLabel={serviceName} /> : null}
    </View>
  );
}
