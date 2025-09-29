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
    <View className="bg-gradient-to-r from-primary/10 to-primary/5 px-4 py-6">
      {/* Greeting Section */}
      <View className="mb-4">
        <Text className="mb-1 text-3xl font-bold text-foreground">{t('dashboard.header')}</Text>
        <Text className="text-base text-muted-foreground">
          {t('dashboard.welcome', { name: user?.name || 'User' })}
        </Text>
      </View>

      {/* Stats Card */}
      <View className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <View className="flex-row items-center">
          <View className="mr-4 rounded-full bg-primary/10 p-3">
            <Activity className="h-6 w-6 text-primary" />
          </View>
          <View>
            <Text className="mb-1 text-sm text-muted-foreground">
              {t('dashboard.connectedServices')}
            </Text>
            <Text className="text-2xl font-bold text-foreground">
              {connectedServices}/{totalServices}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default DashboardHeader;
