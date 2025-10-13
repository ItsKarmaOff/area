import { ServiceType } from '~/types';
import { useQuery } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { FlatList, View } from 'react-native';
import DashboardHeader from '~/components/dashboard/dashboardHeader';
import ServiceCard from '~/components/dashboard/serviceCard';
import { Text } from '~/components/ui/text';
import { useAuth } from '~/context/auth';
import { areaServices } from '~/services/areaService';
import { KeyboardAvoidingView, KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { ScreenContent } from '~/components/ScreenContent';
import { Container } from '~/components/Container';
import FlowPanel from '~/components/dashboard/FlowPanel';

function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const { data } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user?._id.toString() || ''),
  });

  // Préparer les données pour la FlatList
  const services = Object.keys(ServiceType).map((type) => {
    const isConnected = data?.some((service) => service.type === (type as ServiceType));
    const serviceName = type.charAt(0).toUpperCase() + type.slice(1);
    return {
      id: type,
      type,
      isConnected,
      serviceName,
      data,
    };
  });

  const renderServiceItem = ({ item }: { item: any }) => {
    if (item.type === ServiceType.area) return null; // Ne pas afficher AREA lui-même
    return (
      <View className="mb-4">
        <ServiceCard
          type={item.type}
          isConnected={item.isConnected}
          serviceName={item.serviceName}
          data={item.data}
        />
      </View>
    );
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Dashboard' }} />
      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <Container>
          <ScreenContent title="Dashboard">
            <KeyboardAwareScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}>
              {/* Header avec statistiques */}
              <DashboardHeader data={data} />

              {/* Section Services */}
              <View className="rounded-lg border-none bg-white shadow-lg">
                <View className="mb-4 flex-row items-center">
                  <Settings className="mr-3 h-6 w-6 text-primary" />
                  <Text className="text-2xl font-bold">{t('dashboard.card.title')}</Text>
                </View>
                <Text className="mb-6 text-base text-muted-foreground">
                  {t('dashboard.card.description')}
                </Text>
                {/* Liste des services */}
                <FlatList
                  data={services}
                  renderItem={renderServiceItem}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  showsVerticalScrollIndicator={false}
                />
              </View>
              <FlowPanel />
            </KeyboardAwareScrollView>
          </ScreenContent>
        </Container>
      </KeyboardAvoidingView>
    </>
  );
}

export default Dashboard;
