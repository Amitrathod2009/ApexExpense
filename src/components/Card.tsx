import React from 'react';
import { View, Pressable, ViewProps, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CardProps extends ViewProps {
  onPress?: () => void | Promise<void>;
  className?: string;
  glass?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  onPress,
  className = '',
  glass = false,
  style,
  ...props
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    if (onPress) {
      scale.value = withSpring(0.98, { damping: 15, stiffness: 250 });
    }
  };

  const handlePressOut = () => {
    if (onPress) {
      scale.value = withSpring(1, { damping: 15, stiffness: 250 });
    }
  };

  const handlePress = () => {
    if (!onPress) return;

    try {
      const result = onPress();
      if (result && typeof result.catch === 'function') {
        result.catch((error) => {
          console.error('[Card] Unhandled press error:', error);
        });
      }
    } catch (error) {
      console.error('[Card] Press error:', error);
    }
  };

  const cardClasses = glass
    ? 'bg-white/80 dark:bg-surface-dark/80 border border-white/20 dark:border-white/5 rounded-2xl overflow-hidden'
    : 'bg-white dark:bg-surface-dark border border-gray-100 dark:border-border-dark rounded-2xl overflow-hidden';

  const shadowStyle = {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  };

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[shadowStyle, style, animatedStyle]}
        className={`${cardClasses} ${className}`}
        {...props}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return (
    <View
      style={[shadowStyle, style]}
      className={`${cardClasses} ${className}`}
      {...props}
    >
      {children}
    </View>
  );
};
