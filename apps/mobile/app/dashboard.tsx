import { ServiceType } from '~/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Stack, useRouter, useFocusEffect } from 'expo-router';
import { Settings, ArrowLeft } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { FlatList, View, ScrollView, TouchableOpacity, AppState } from 'react-native';
import DashboardHeader from '~/components/dashboard/dashboardHeader';
import ServiceCard from '~/components/dashboard/serviceCard';
import { Text } from '~/components/ui/text';
import { useAuth } from '~/context/auth';
import { areaServices } from '~/services/areaService';
import { Container } from '~/components/Container';
import FlowPanel from '~/components/dashboard/FlowPanel';
import { useCallback, useEffect, useRef } from 'react';

function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const appState = useRef(AppState.currentState);

  const { data } = useQuery({
    queryKey: ['services'],
    queryFn: () => areaServices.getServicesByUserId(user?._id.toString() || ''),
  });

  // Refresh services when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      queryClient.invalidateQueries({ queryKey: ['services'] });
    }, [queryClient])
  );

  // Refresh services when app comes back to foreground (after OAuth for example)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        // App has come to the foreground
        queryClient.invalidateQueries({ queryKey: ['services'] });
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [queryClient]);

  // Prepare data for FlatList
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
    if (item.type === ServiceType.area) return null;
    return (
      <ServiceCard
        type={item.type}
        isConnected={item.isConnected}
        serviceName={item.serviceName}
        data={item.data}
      />
    );
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t('dashboard.header'),
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.replace('/')}
              className="ml-4 p-2"
              accessibilityLabel="Back to Home">
              <ArrowLeft size={24} className="text-foreground" />
            </TouchableOpacity>
          ),
        }}
      />
      <Container>
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}>
          {/* Header with statistics */}
          <View className="mb-6">
            <DashboardHeader data={data} />
          </View>

          {/* Services Section */}
          <View className="mb-6 gap-4 px-4">
            <View className="gap-2">
              <View className="flex-row items-center gap-3">
                <Settings className="h-6 w-6 text-primary" />
                <Text className="text-2xl font-bold">{t('dashboard.card.title')}</Text>
              </View>
              <Text className="text-base leading-relaxed text-muted-foreground">
                {t('dashboard.card.description')}
              </Text>
            </View>

            {/* Services List */}
            <View className="gap-3">
              <FlatList
                data={services}
                renderItem={renderServiceItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
              />
            </View>
          </View>

          {/* Workflows Section */}
          <FlowPanel />
        </ScrollView>
      </Container>
    </>
  );
}

export default Dashboard;
