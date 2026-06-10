import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SvgIcon } from './SvgIcon';
import { useAppTheme } from '../theme/theme';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  rightElement?: React.ReactNode;
  onBackPress?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  showBack = false,
  rightElement,
  onBackPress,
}) => {
  const { theme } = useAppTheme();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    }
  };

  return (
    <View className="flex-row items-center justify-between px-6 py-4 bg-white dark:bg-primary-dark border-b border-gray-100 dark:border-border-dark">
      <View className="flex-row items-center flex-1">
        {showBack ? (
          <Pressable
            onPress={handleBack}
            disabled={!onBackPress}
            className="mr-3 p-1 rounded-full active:bg-gray-100 dark:active:bg-surface-dark"
          >
            <SvgIcon name="chevron-left" size={24} color={theme.text} />
          </Pressable>
        ) : null}
        <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1" numberOfLines={1}>
          {title}
        </Text>
      </View>
      {rightElement ? (
        <View className="flex-row items-center ml-2">{rightElement}</View>
      ) : null}
    </View>
  );
};
