import React from 'react';
import { Pressable, Text, ActivityIndicator, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ButtonProps {
  label: string;
  onPress: () => void | Promise<void>;
  variant?: 'primary' | 'accent' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  icon,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    if (!disabled && !loading) {
      scale.value = withSpring(0.96, { damping: 12, stiffness: 200 });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
  };

  const handlePress = () => {
    try {
      const result = onPress();
      if (result && typeof result.catch === 'function') {
        result.catch((error) => {
          console.error('[Button] Unhandled press error:', error);
        });
      }
    } catch (error) {
      console.error('[Button] Press error:', error);
    }
  };

  // Build classes based on variants
  const getVariantClass = () => {
    switch (variant) {
      case 'primary':
        return 'bg-primary dark:bg-primary-dark border border-transparent';
      case 'accent':
        return 'bg-accent dark:bg-accent-dark border border-transparent';
      case 'danger':
        return 'bg-red-600 dark:bg-red-500 border border-transparent';
      case 'outline':
        return 'bg-transparent border border-border dark:border-border-dark';
      case 'ghost':
        return 'bg-transparent border border-transparent';
      default:
        return 'bg-primary border border-transparent';
    }
  };

  const getTextClass = () => {
    switch (variant) {
      case 'outline':
        return 'text-primary dark:text-white font-medium';
      case 'ghost':
        return 'text-accent dark:text-accent-light font-medium';
      default:
        return 'text-white font-semibold';
    }
  };

  const getSizeClass = () => {
    switch (size) {
      case 'sm':
        return 'px-4 py-2 rounded-lg';
      case 'md':
        return 'px-6 py-3.5 rounded-xl';
      case 'lg':
        return 'px-8 py-4.5 rounded-2xl';
    }
  };

  const isDisabled = disabled || loading;

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[animatedStyle]}
      className={`flex-row items-center justify-center ${getVariantClass()} ${getSizeClass()} ${isDisabled ? 'opacity-50' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? '#2563EB' : '#FFFFFF'}
        />
      ) : (
        <View className="flex-row items-center justify-center">
          {icon && <View className="mr-2">{icon}</View>}
          <Text className={`${getTextClass()} text-center`}>
            {label}
          </Text>
        </View>
      )}
    </AnimatedPressable>
  );
};
