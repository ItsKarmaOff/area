import React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';

export const InternalizationExample = () => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = (locale: 'en' | 'fr') => {
    i18n.changeLanguage(locale);
  };
  return (
    <View className="flex-col justify-center p-3">
      <View className="my-1">
        <Button onPress={() => toggleLanguage('fr')}>{t('button.french')}</Button>
      </View>
      <View className="my-1">
        <Button onPress={() => toggleLanguage('en')}>{t('button.english')}</Button>
      </View>
    </View>
  );
};
