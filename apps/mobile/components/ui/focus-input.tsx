import React from 'react';
import { View, Text, Pressable, KeyboardTypeOptions } from 'react-native';
import { Edit3 } from 'lucide-react-native';
import { useInputFocus } from '~/context/input-focus';

interface FocusInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  maxLength?: number;
  helperText?: string;
  secureTextEntry?: boolean;
}

export const FocusInput: React.FC<FocusInputProps> = ({
  label,
  value,
  onChange,
  placeholder = 'Tap to edit',
  keyboardType,
  multiline,
  maxLength,
  helperText,
  secureTextEntry,
}) => {
  const { openField } = useInputFocus();

  const handlePress = () => {
    openField({
      label,
      value,
      onChange,
      placeholder,
      keyboardType,
      multiline,
      maxLength,
      helperText,
      secureTextEntry,
    });
  };

  const displayValue =
    secureTextEntry && value ? '•'.repeat(value.length) : value || placeholder || 'Tap to edit';
  const isPlaceholder = !value;

  return (
    <Pressable
      onPress={handlePress}
      className="rounded-lg border-2 border-dashed border-slate-400 bg-slate-50 p-3"
      style={{
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: '#94A3B8',
        backgroundColor: '#F8FAFC',
        borderRadius: 8,
        padding: 12,
      }}>
      <View className="flex-row items-center justify-between">
        <View className="mr-3 flex-1">
          <Text
            className={`text-base ${isPlaceholder ? 'text-slate-400' : 'text-slate-900'}`}
            style={{
              color: isPlaceholder ? '#94A3B8' : '#0F172A',
              fontSize: 16,
            }}
            numberOfLines={multiline ? 3 : 1}>
            {displayValue}
          </Text>
        </View>
        <Edit3 size={20} color="#94A3B8" />
      </View>
    </Pressable>
  );
};
