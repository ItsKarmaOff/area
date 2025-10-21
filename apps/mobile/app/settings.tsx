import { Stack } from 'expo-router';
import { Container } from '~/components/Container';
import { View, ScrollView } from 'react-native';
import { APIConfigurator } from '~/components/APIConfigurator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Label } from '~/components/ui/label';
import { Text } from '~/components/ui/text';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { Globe, Code2 } from 'lucide-react-native';
import * as SelectPrimitive from '@rn-primitives/select';

type Option = SelectPrimitive.Option;

export default function Settings() {
  const { t, i18n } = useTranslation();
  const [language, setLanguage] = useState<Option>({
    value: i18n.language,
    label: i18n.language === 'en' ? 'English' : 'Français',
  });

  // Update language option when i18n language changes
  useEffect(() => {
    setLanguage({
      value: i18n.language,
      label: i18n.language === 'en' ? t('settings.language.en') : t('settings.language.fr'),
    });
  }, [i18n.language, t]);

  const handleLanguageChange = (option: Option) => {
    if (option) {
      setLanguage(option);
      i18n.changeLanguage(option.value);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: t('settings.title'),
        }}
      />
      <Container>
        <ScrollView
          className="flex-1"
          contentContainerClassName="px-4 py-6"
          showsVerticalScrollIndicator={false}>
          <View className="mb-6">
            <Text className="text-2xl font-bold">{t('settings.title')}</Text>
            <Text className="mt-1 text-base text-muted-foreground">
              {t('settings.description')}
            </Text>
          </View>

          {/* Language Selection */}
          <Card className="mb-4 border-border/50">
            <CardHeader>
              <View className="flex-row items-center gap-2">
                <Globe size={20} className="text-primary" />
                <CardTitle className="text-lg">{t('settings.language.title')}</CardTitle>
              </View>
              <CardDescription>{t('settings.language.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <View className="gap-1.5">
                <Label>{t('settings.language.title')}</Label>
                <Select value={language} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue
                      className="native:text-lg text-foreground"
                      placeholder={t('settings.language.description')}
                    />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    <SelectGroup>
                      <SelectItem label={t('settings.language.en')} value="en">
                        {t('settings.language.en')}
                      </SelectItem>
                      <SelectItem label={t('settings.language.fr')} value="fr">
                        {t('settings.language.fr')}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </View>
            </CardContent>
          </Card>

          {/* API Configuration */}
          <Card className="border-border/50">
            <CardHeader>
              <View className="flex-row items-center gap-2">
                <Code2 size={20} className="text-primary" />
                <CardTitle className="text-lg">{t('settings.api.title')}</CardTitle>
              </View>
              <CardDescription>{t('settings.api.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <APIConfigurator />
            </CardContent>
          </Card>
        </ScrollView>
      </Container>
    </>
  );
}
