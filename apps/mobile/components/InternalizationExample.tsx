import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, View } from 'react-native';

export const InternalizationExample = () => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = (locale: 'en' | 'fr') => {
    i18n.changeLanguage(locale);
  };
  return (
    <View className="flex-col justify-center p-3">
      <View className="my-1">
        <Button title={t('button.french')} onPress={() => toggleLanguage('fr')} />
      </View>
      <View className="my-1">
        <Button title={t('button.english')} onPress={() => toggleLanguage('en')} />
      </View>
    </View>
  );
};
