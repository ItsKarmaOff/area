import { IAreaService, ServiceType } from '@repo/types';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { Plus } from 'lucide-react-native';
import { View, TouchableOpacity } from 'react-native';
import { Text } from '~/components/ui/text';
import { ServiceCardHeader } from './serviceCardHeader';
import ServiceActionDialog from './serviceActionDialog';
import ServiceDeleteDialog from './serviceDeleteDialog';
import { fetchJSON, Methods } from '~/services/fetch';
import { useTranslation } from 'react-i18next';
import { toast } from '@backpackapp-io/react-native-toast';

interface ServiceCardProps {
  data: IAreaService[] | undefined;
  type: string;
  isConnected: boolean | undefined;
  serviceName: string;
}

function ServiceCard({ data, type, isConnected, serviceName }: ServiceCardProps) {
  const { t } = useTranslation();

  return (
    <Card
      className={`mx-2 mb-4 ${
        isConnected
          ? 'border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/20'
          : 'border-border hover:border-primary/50'
      }`}>
      <CardContent className="p-4">
        <ServiceCardHeader
          type={type as ServiceType}
          isConnected={isConnected}
          serviceName={serviceName}
        />

        {/* Actions */}
        <View className="mt-4">
          {isConnected ? (
            <View className="flex-row gap-3">
              <View className="flex-1">
                <ServiceActionDialog type={type} serviceName={serviceName} />
              </View>
              <ServiceDeleteDialog data={data} type={type} serviceName={serviceName} />
            </View>
          ) : (
            <TouchableOpacity
              className="bg-primary flex-row items-center justify-center rounded-lg px-4 py-3"
              onPress={async () => {
                try {
                  const resp: any = await fetchJSON({
                    method: Methods.POST,
                    path: '/services/' + type + '/url',
                    body: {
                      redirect_uri: 'http://localhost:8080/services/{provider}/callback'.replace(
                        '{provider}',
                        type
                      ),
                    },
                    token: '',
                  });
                  const { url } = resp;
                  // Note: Linking.openURL(url) pour React Native
                  console.log('Connect to:', url);
                } catch (error) {
                  toast.error('Failed to initiate connection: ' + (error as Error).message);
                  // console.error("Failed to connect service:", (error as Error).message);
                }
              }}>
              <Plus className="text-primary-foreground mr-2 h-5 w-5" />
              <Text className="text-primary-foreground font-medium">
                {t('dashboard.card.service.connect')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </CardContent>
    </Card>
  );
}

export default ServiceCard;
