import React, { forwardRef } from 'react';
import { Text, TextInput, View, TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  className?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, className, ...props }, ref) => {
    return (
      <View className={`mb-4 ${className || ''}`}>
        {label && <Text className="mb-2 text-sm font-medium text-gray-700">{label}</Text>}
        <TextInput
          ref={ref}
          className={`
            rounded-md border border-gray-300 bg-white px-3 py-3
            text-base shadow-sm
            focus:border-indigo-500 focus:ring-indigo-500
            ${error ? 'border-red-500' : ''}
          `}
          placeholderTextColor="#9CA3AF"
          {...props}
        />
        {error && <Text className="mt-1 text-sm text-red-500">{error}</Text>}
      </View>
    );
  }
);

Input.displayName = 'Input';
