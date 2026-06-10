import React, { useState } from 'react';
import { TextInput, Text, View, TextInputProps, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { useAppTheme } from '../theme/theme';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  className?: string;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  className = '',
  rightIcon,
  onRightIconPress,
  onFocus,
  onBlur,
  secureTextEntry,
  ...props
}) => {
  const { theme } = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Reanimated values for border color and helper elements
  const focusProgress = useSharedValue(0);

  const handleFocus = (e: any) => {
    setIsFocused(true);
    focusProgress.value = withTiming(1, { duration: 200 });
    if (onFocus) onFocus(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    focusProgress.value = withTiming(0, { duration: 200 });
    if (onBlur) onBlur(e);
  };

  const borderAnimatedStyle = useAnimatedStyle(() => {
    const borderColor = interpolateColor(
      focusProgress.value,
      [0, 1],
      [
        error ? '#EF4444' : theme.border,
        error ? '#EF4444' : theme.accent,
      ]
    );

    return {
      borderColor,
    };
  });

  const isSecure = secureTextEntry && !showPassword;
  const isMultiline = Boolean(props.multiline);

  return (
    <View className={`mb-4 w-full ${className}`}>
      <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}
      </Text>
      <Animated.View
        style={[
          borderAnimatedStyle,
          styles.inputShell,
          isMultiline ? styles.multilineShell : styles.singleLineShell,
        ]}
        className="flex-row border rounded-xl bg-white dark:bg-surface-dark px-4"
      >
        <TextInput
          className="flex-1 text-base text-gray-900 dark:text-white"
          style={isMultiline ? styles.multilineInput : styles.singleLineInput}
          placeholderTextColor={theme.textMuted}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={isSecure}
          autoCapitalize="none"
          {...props}
        />
        {secureTextEntry ? (
          <Pressable onPress={() => setShowPassword(!showPassword)} className="pl-2">
            <Text className="text-xs font-semibold text-accent dark:text-accent-light">
              {showPassword ? 'HIDE' : 'SHOW'}
            </Text>
          </Pressable>
        ) : rightIcon ? (
          <Pressable onPress={onRightIconPress} className="pl-2">
            {rightIcon}
          </Pressable>
        ) : null}
      </Animated.View>
      {error && (
        <Text className="text-xs text-red-500 mt-1 font-medium pl-1">
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputShell: {
    alignItems: 'center',
  },
  singleLineShell: {
    height: 48,
  },
  multilineShell: {
    minHeight: 96,
    alignItems: 'flex-start',
    paddingTop: 10,
    paddingBottom: 10,
  },
  singleLineInput: {
    height: '100%',
    paddingVertical: 0,
  },
  multilineInput: {
    minHeight: 74,
    paddingTop: 0,
    paddingBottom: 0,
    textAlignVertical: 'top',
  },
});
