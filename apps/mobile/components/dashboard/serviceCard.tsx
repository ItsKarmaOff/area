import { IAreaService, ServiceType } from '@repo/types';
import { Card, CardContent } from '~/components/ui/card';
import { Plus } from 'lucide-react-native';
import { View, TouchableOpacity, Linking } from 'react-native';
import { Text } from '~/components/ui/text';
import { ServiceCardHeader } from './serviceCardHeader';
import ServiceActionDialog from './serviceActionDialog';
import ServiceDeleteDialog from './serviceDeleteDialog';
import { fetchJSON, Methods } from '~/services/fetch';
import { useTranslation } from 'react-i18next';
import { toast } from '@backpackapp-io/react-native-toast';
import { InAppBrowser } from 'react-native-inappbrowser-reborn';
import { useEffect } from 'react';

interface ServiceCardProps {
  data: IAreaService[] | undefined;
  type: string;
  isConnected: boolean | undefined;
  serviceName: string;
}

function ServiceCard({ data, type, isConnected, serviceName }: ServiceCardProps) {
  const { t } = useTranslation();

  useEffect(() => {
    function handleDeepLink(event: { url: string }) {
      const url = new URL(event.url);
      const pathParts = url.pathname.split('/');
      const provider = pathParts[2];
      const params = new URLSearchParams(url.search);
      const code = params.get('code');
      const state = params.get('state');

      if (code && state && provider) {
        fetchJSON({
          method: Methods.POST,
          path: `/services/${provider}/callback`,
          body: {
            code,
            state,
            redirect_uri: `mobile2://services/${provider}/callback`,
          },
        })
          .then(() => {
            console.log(`${provider} connected !`);
          })
          .catch((err) => {
            toast.error('Connection error');
          });
      }
    }
    const sub = Linking.addEventListener('url', handleDeepLink);
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink({ url });
    });
    return () => sub.remove();
  }, []);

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
              className="flex-row items-center justify-center rounded-lg bg-primary px-4 py-3"
              onPress={async () => {
                try {
                  const resp: any = await fetchJSON({
                    method: Methods.POST,
                    path: '/services/' + type + '/url',
                    body: {
                      redirect_uri: 'mobile2://services/{provider}/callback'.replace(
                        '{provider}',
                        type
                      ),
                    },
                    token: '',
                  });
                  const { url } = resp;
                  Linking.openURL(url);
                  console.log('Connect to:', url);
                } catch (error) {
                  toast.error('Failed to initiate connection: ' + (error as Error).message);
                  // console.error("Failed to connect service:", (error as Error).message);
                }
              }}>
              <Plus className="mr-2 h-5 w-5 text-primary-foreground" />
              <Text className="font-medium text-primary-foreground">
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
