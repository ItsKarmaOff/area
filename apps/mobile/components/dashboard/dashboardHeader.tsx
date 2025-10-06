import { IAreaService, ServiceType } from '@repo/types';
import { Activity } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '~/components/ui/text';
import { useAuth } from '~/context/auth';

interface DashboardHeaderProps {
  data: IAreaService[] | undefined;
}
function DashboardHeader({ data }: DashboardHeaderProps) {
  const { user } = useAuth();
  const { t } = useTranslation();

  const connectedServices = data?.length || 0;
  const totalServices = Object.keys(ServiceType).length;

  return (
    <View className="from-primary/10 to-primary/5 bg-gradient-to-r px-4 py-6">
      {/* Greeting Section */}
      <View className="mb-4">
        <Text className="text-foreground mb-1 text-3xl font-bold">{t('dashboard.header')}</Text>
        <Text className="text-muted-foreground text-base">
          {t('dashboard.welcome', { name: user?.name || 'User' })}
        </Text>
      </View>

      {/* Stats Card */}
      <View className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <View className="flex-row items-center">
          <View className="bg-primary/10 mr-4 rounded-full p-3">
            <Activity className="text-primary h-6 w-6" />
          </View>
          <View>
            <Text className="text-muted-foreground mb-1 text-sm">
              {t('dashboard.connectedServices')}
            </Text>
            <Text className="text-foreground text-2xl font-bold">
              {connectedServices}/{totalServices}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default DashboardHeader;
