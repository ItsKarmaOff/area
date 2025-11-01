import React, { useEffect, useState } from 'react';
import { View, LayoutChangeEvent } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { ChevronDown } from 'lucide-react-native';
import { cn } from '@/lib/utils';

interface ScrollIndicatorProps {
  /**
   * Whether the content is scrollable (content height > visible height)
   */
  isScrollable: boolean;
  /**
   * Additional className for styling
   */
  className?: string;
  /**
   * Duration in milliseconds to show the indicator before fading out
   * @default 3500
   */
  duration?: number;
}

/**
 * Animated scroll indicator that shows a blinking down arrow
 * to indicate scrollable content in modals.
 *
 * Features:
 * - Only shows when content is scrollable
 * - Pulses/blinks for a few seconds when modal opens
 * - Automatically fades out after animation period
 * - Positioned at the bottom center of the modal
 */
export const ScrollIndicator = ({
  isScrollable,
  className,
  duration = 3500,
}: ScrollIndicatorProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isScrollable) {
      setIsVisible(true);

      // Start animations
      // Pulsing scale animation (repeats 6 times over 3 seconds)
      scale.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 250, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 250, easing: Easing.inOut(Easing.ease) })
        ),
        6, // Number of pulses
        false
      );

      // Blinking opacity animation (repeats 6 times over 3 seconds)
      opacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 250, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.4, { duration: 250, easing: Easing.inOut(Easing.ease) })
        ),
        6, // Number of blinks
        false,
        () => {
          // After blinking completes, fade out completely
          opacity.value = withTiming(
            0,
            { duration: 500, easing: Easing.out(Easing.ease) },
            (finished) => {
              if (finished) {
                runOnJS(setIsVisible)(false);
              }
            }
          );
        }
      );
    } else {
      setIsVisible(false);
      opacity.value = 0;
    }
  }, [isScrollable, duration, opacity, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  if (!isVisible) {
    return null;
  }

  return (
    <Animated.View
      style={animatedStyle}
      className={cn(
        'absolute bottom-4 left-0 right-0 z-50 flex items-center justify-center',
        className
      )}
      pointerEvents="none">
      <View className="flex-row items-center justify-center rounded-full bg-black/20 px-3 py-2 shadow-lg">
        <ChevronDown size={20} color="#FFFFFF" strokeWidth={2.5} />
      </View>
    </Animated.View>
  );
};

interface UseScrollIndicatorReturn {
  /**
   * Whether the content is scrollable
   */
  isScrollable: boolean;
  /**
   * Handler for ScrollView's onContentSizeChange
   */
  onContentSizeChange: (contentWidth: number, contentHeight: number) => void;
  /**
   * Handler for ScrollView's onLayout
   */
  onLayout: (event: LayoutChangeEvent) => void;
  /**
   * Setter for isScrollable (optional)
   */
  setScrollable: (scrollable: boolean) => void;
}

/**
 * Custom hook to detect if ScrollView content is scrollable.
 * Use with ScrollView's onContentSizeChange and onLayout props.
 *
 * @example
 * ```tsx
 * const { isScrollable, onContentSizeChange, onLayout } = useScrollIndicator();
 *
 * return (
 *   <View>
 *     <ScrollView
 *       onContentSizeChange={onContentSizeChange}
 *       onLayout={onLayout}
 *       showsVerticalScrollIndicator={true}
 *     >
 *       {content}
 *     </ScrollView>
 *     <ScrollIndicator isScrollable={isScrollable} />
 *   </View>
 * );
 * ```
 */
export const useScrollIndicator = (): UseScrollIndicatorReturn => {
  const [contentHeight, setContentHeight] = useState(0);
  const [visibleHeight, setVisibleHeight] = useState(0);

  const onContentSizeChange = (_contentWidth: number, contentHeight: number) => {
    setContentHeight(contentHeight);
  };

  const onLayout = (event: LayoutChangeEvent) => {
    setVisibleHeight(event.nativeEvent.layout.height);
  };

  // Add threshold of 5px to avoid false positives from flexGrow or padding
  const [isScrollable, setScrollable] = useState<boolean>(false);

  useEffect(() => {
    if (visibleHeight > 0) {
      setScrollable(contentHeight > visibleHeight + 5);
    }
  }, [contentHeight, visibleHeight]);

  return {
    isScrollable,
    onContentSizeChange,
    onLayout,
    setScrollable,
  };
};
