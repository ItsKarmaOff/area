import { IAreaService, ServiceType } from '@repo/types';
import { Activity } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '~/components/ui/text';
import { useAuth } from '~/context/auth';


interface DashboardHeaderProps {
  data: IAreaService[] | undefined,

}
function DashboardHeader({data}: DashboardHeaderProps) {
  const { user } = useAuth();
  const { t } = useTranslation();

  const connectedServices = data?.length || 0;
  const totalServices = Object.keys(ServiceType).length;

  return (
    <View className="bg-gradient-to-r from-primary/10 to-primary/5 px-4 py-6">
      {/* Greeting Section */}
      <View className="mb-4">
        <Text className="text-3xl font-bold text-foreground mb-1">
          {t('dashboard.header')}
        </Text>
        <Text className="text-base text-muted-foreground">
          {t('dashboard.welcome', { name: user?.name || 'User' })}
        </Text>
      </View>

      {/* Stats Card */}
      <View className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
        <View className="flex-row items-center">
          <View className="bg-primary/10 p-3 rounded-full mr-4">
            <Activity className="h-6 w-6 text-primary" />
          </View>
          <View>
            <Text className="text-sm text-muted-foreground mb-1">
              {t('dashboard.connectedServices')}
            </Text>
            <Text className="text-2xl font-bold text-foreground">
              {connectedServices}/{totalServices}
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}

export default DashboardHeader
