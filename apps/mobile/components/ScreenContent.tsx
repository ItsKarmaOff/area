import React from 'react';
import { Text, View } from 'react-native';

type ScreenContentProps = {
  title?: string;
  children?: React.ReactNode;
};

export const ScreenContent = ({ title, children }: ScreenContentProps) => {
  return (
    <View className="flex-1 px-2 pt-4">
      {title && (
        <>
          <Text className="text-center text-xl font-bold">{title}</Text>
          <View className="my-2 h-[1px] w-full bg-gray-200" />
        </>
      )}
      {children}
    </View>
  );
};
