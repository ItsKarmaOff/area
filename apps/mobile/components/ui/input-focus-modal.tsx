import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  TextInput,
  Pressable,
  Dimensions,
  Platform,
  Text,
  ScrollView,
  Keyboard,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { useInputFocus } from '~/context/input-focus';
import { Button } from '~/components/ui/button';
import { ScrollIndicator, useScrollIndicator } from '~/components/ui/scroll-indicator';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MAX_MODAL_HEIGHT = SCREEN_HEIGHT * 0.5;

export const InputFocusModal = () => {
  const { currentField, closeField } = useInputFocus();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInput>(null);
  const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();
  const scrollViewRef = useRef<ScrollView>(null);

  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdropOpacity = useSharedValue(0);

  const [localValue, setLocalValue] = React.useState('');
  const [keyboardHeight, setKeyboardHeight] = React.useState(0);

  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const keyboardWillHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardWillShowListener.remove();
      keyboardWillHideListener.remove();
    };
  }, []);

  useEffect(() => {
    if (currentField) {
      setLocalValue(currentField.value);
      // Animate in
      translateY.value = withTiming(0, {
        duration: 300,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
      backdropOpacity.value = withTiming(0.5, {
        duration: 300,
      });

      // Auto-focus after animation
      setTimeout(() => {
        inputRef.current?.focus();
      }, 350);
    } else {
      // Animate out
      translateY.value = withTiming(SCREEN_HEIGHT, {
        duration: 250,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
      backdropOpacity.value = withTiming(0, {
        duration: 250,
      });
    }
  }, [currentField, translateY, backdropOpacity]);

  const animatedModalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const handleDone = () => {
    if (currentField) {
      currentField.onChange(localValue);
    }
    closeField();
  };

  const handleBackdropPress = () => {
    if (currentField) {
      currentField.onChange(localValue);
    }
    closeField();
  };

  if (!currentField) {
    return null;
  }

  return (
    <Modal visible={!!currentField} transparent animationType="none" onRequestClose={handleDone}>
      <View className="flex-1">
        {/* Backdrop */}
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: '#000',
            },
            animatedBackdropStyle,
          ]}>
          <Pressable className="flex-1" onPress={handleBackdropPress} />
        </Animated.View>

        {/* Modal Content */}
        <Animated.View
          style={[
            {
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              maxHeight: MAX_MODAL_HEIGHT,
              backgroundColor: '#fff',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              // Ajouter un padding pour éviter que le contenu passe sous la barre de navigation Android
              paddingBottom: Platform.OS === 'android' ? Math.max(insets.bottom, 20) : 0,
            },
            animatedModalStyle,
          ]}>
          <View
            style={{
              flex: 1,
              // Ajuster la hauteur pour le clavier
              marginBottom: keyboardHeight > 0 ? keyboardHeight : 0,
            }}>
            <ScrollView
              ref={scrollViewRef}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={true}
              onContentSizeChange={onContentSizeChange}
              onLayout={onLayout}
              contentContainerStyle={{
                paddingTop: 20,
                paddingBottom: Platform.OS === 'android' ? 20 : insets.bottom + 20,
              }}>
              {/* Header */}
              <View className="mb-6 flex-row items-center justify-between px-6">
                <Text className="text-xl font-semibold text-gray-900">{currentField.label}</Text>
                <Pressable
                  onPress={handleDone}
                  className="-mr-2 p-2"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <X size={24} color="#64748B" />
                </Pressable>
              </View>

              {/* Input */}
              <View className="mb-4 px-6">
                <TextInput
                  ref={inputRef}
                  value={localValue}
                  onChangeText={setLocalValue}
                  placeholder={currentField.placeholder}
                  keyboardType={currentField.keyboardType || 'default'}
                  multiline={currentField.multiline}
                  maxLength={currentField.maxLength}
                  numberOfLines={currentField.multiline ? 6 : 1}
                  textAlignVertical={currentField.multiline ? 'top' : 'center'}
                  secureTextEntry={currentField.secureTextEntry}
                  className={`rounded-lg border-2 border-blue-500 px-4 py-3 text-base text-gray-900 ${
                    currentField.multiline ? 'min-h-[120px]' : 'h-12'
                  }`}
                  placeholderTextColor="#94A3B8"
                  style={{
                    fontSize: 16,
                    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
                  }}
                />
              </View>

              {/* Helper Text */}
              {currentField.helperText && (
                <View className="mb-6 px-6">
                  <Text className="text-sm text-gray-500">💡 {currentField.helperText}</Text>
                </View>
              )}

              {/* Done Button */}
              <View className="mt-4 px-6">
                <Button onPress={handleDone} className="w-full">
                  <Text className="text-center text-base font-semibold text-white">Done</Text>
                </Button>
              </View>
            </ScrollView>
            <ScrollIndicator isScrollable={isScrollable} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};
