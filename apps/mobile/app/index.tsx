import { Stack, Link } from 'expo-router';
import { Container } from '~/components/Container';
import { View, ScrollView } from 'react-native';
import { Button } from '~/components/ui/button';
import { Text } from '~/components/ui/text';
import { useAuth } from '~/context/auth';
import { Card, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Workflow, Zap, Link2, Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <>
      <Stack.Screen
        options={{
          title: t('home.title'),
          headerBackVisible: false,
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />
      <Container>
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-4 py-6"
          showsVerticalScrollIndicator={false}>
          {/* Hero Section */}
          <View className="mb-8 items-center gap-4">
            <View className="h-24 w-24 items-center justify-center rounded-full bg-primary/10">
              <Zap size={48} className="text-primary" />
            </View>
            <View className="items-center gap-2">
              <Text className="text-center text-4xl font-bold">{t('home.title')}</Text>
              <Text className="text-center text-lg font-medium text-muted-foreground">
                {t('home.subtitle')}
              </Text>
            </View>
            <Text className="text-center text-base leading-relaxed text-muted-foreground">
              {t('home.description')}
            </Text>
          </View>

          {/* Call to Action Buttons */}
          <View className="mb-8 gap-3">
            {user ? (
              // If user is logged in, show "Go to Dashboard" button
              <>
                <Link href="/dashboard" asChild>
                  <Button className="h-12 w-full">
                    <Text className="text-base font-semibold text-primary-foreground">
                      {t('home.cta.goToDashboard') || 'Go to Dashboard'}
                    </Text>
                  </Button>
                </Link>

                {/* Admin button - only visible to users with the admin role */}
                {user.role === 'admin' && (
                  <Link href="/admin" asChild>
                    <Button variant="outline" className="h-12 w-full">
                      <Text className="text-base font-semibold">
                        {t('home.cta.admin') || 'Admin'}
                      </Text>
                    </Button>
                  </Link>
                )}
              </>
            ) : (
              // If user is not logged in, show Get Started and Login buttons
              <>
                <Link href="/register" asChild>
                  <Button className="h-12 w-full">
                    <Text className="text-base font-semibold text-primary-foreground">
                      {t('home.cta.getStarted')}
                    </Text>
                  </Button>
                </Link>
                <Link href="/login" asChild>
                  <Button variant="outline" className="h-12 w-full">
                    <Text className="text-base font-semibold">{t('home.cta.login')}</Text>
                  </Button>
                </Link>
              </>
            )}
          </View>

          {/* Features Section */}
          <View className="mb-6">
            <Text className="mb-4 text-center text-2xl font-bold">{t('home.features.title')}</Text>
            <View className="gap-4">
              {/* Feature 1: Connect Services */}
              <Card className="border-border/50">
                <CardHeader>
                  <View className="mb-2 flex-row items-center gap-3">
                    <View className="h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Link2 size={20} className="text-primary" />
                    </View>
                    <CardTitle className="flex-1 text-lg">
                      {t('home.features.connect.title')}
                    </CardTitle>
                  </View>
                  <CardDescription className="text-base leading-relaxed">
                    {t('home.features.connect.description')}
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Feature 2: Automate Tasks */}
              <Card className="border-border/50">
                <CardHeader>
                  <View className="mb-2 flex-row items-center gap-3">
                    <View className="h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Workflow size={20} className="text-primary" />
                    </View>
                    <CardTitle className="flex-1 text-lg">
                      {t('home.features.automate.title')}
                    </CardTitle>
                  </View>
                  <CardDescription className="text-base leading-relaxed">
                    {t('home.features.automate.description')}
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Feature 3: Customize Workflows */}
              <Card className="border-border/50">
                <CardHeader>
                  <View className="mb-2 flex-row items-center gap-3">
                    <View className="h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Sparkles size={20} className="text-primary" />
                    </View>
                    <CardTitle className="flex-1 text-lg">
                      {t('home.features.customize.title')}
                    </CardTitle>
                  </View>
                  <CardDescription className="text-base leading-relaxed">
                    {t('home.features.customize.description')}
                  </CardDescription>
                </CardHeader>
              </Card>
            </View>
          </View>

          {/* Bottom spacing */}
          <View className="h-8" />
        </ScrollView>
      </Container>
    </>
  );
}
