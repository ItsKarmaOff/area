import React from 'react';
import { Text, View } from 'react-native';

import { EditScreenInfo } from './EditScreenInfo';

type ScreenContentProps = {
  title: string;
  path: string;
  children?: React.ReactNode;
};

export const ScreenContent = ({ title, path, children }: ScreenContentProps) => {
  return (
    <View className="flex-1 bg-white px-2 pt-2">
      <Text className="text-xl font-bold text-center">{title}</Text>
      <View className="h-[1px] my-7 w-full bg-gray-200" />
      <EditScreenInfo path={path} />
      {children}
    </View>
  );
};
