import { View, Text } from 'react-native';
import { ServiceType } from '~/types';
import ServiceIcon from './serviceIcon';
import { useTranslation } from 'react-i18next';

type Props = {
  isConnected: boolean | undefined;
  type: ServiceType;
  serviceName: string;
};

export function ServiceCardHeader({ isConnected, type, serviceName }: Props) {
  const { t } = useTranslation();

  return (
    <View>
      <View className="mb-4 flex-row items-center justify-between w-full">
        <View className="flex-row items-center gap-3">
          <ServiceIcon type={type} isConnected={isConnected} serviceName={serviceName} />
          <View>
            <Text className="font-semibold">{serviceName}</Text>
            <Text className="text-sm text-muted-foreground">
              {isConnected
                ? t('dashboard.card.service.connected')
                : t('dashboard.card.service.disconnected')}
            </Text>
          </View>
        </View>
        {isConnected && <View className="h-3 w-3 rounded-full bg-green-500" />}
      </View>
    </View>
  );
}
