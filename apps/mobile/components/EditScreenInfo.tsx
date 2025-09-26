import { View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { Text } from '@/components/ui/text';

export const EditScreenInfo = ({ path }: { path: string }) => {
  const { t } = useTranslation();
  const title = t('getStarted');
  const description = t('changeCode');

  return (
    <View>
      <View className="items-center px-4">
        <Text className={getStartedText}>{title}</Text>
        <View className="my-2 rounded-md px-1">
          <Text>{path}</Text>
        </View>
        <Text className={getStartedText}>{description}</Text>
      </View>
    </View>
  );
};

const getStartedText = `text-lg leading-6 text-center`;
