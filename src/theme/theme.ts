import { useColorScheme as useSystemColorScheme } from 'react-native';
import { useSettingsStore } from '../storage/store';

export const Colors = {
  light: {
    background: '#F3F4F6', // gray-100
    surface: '#FFFFFF',
    text: '#111827', // gray-900
    textMuted: '#6B7280', // gray-500
    primary: '#111827',
    accent: '#2563EB', // blue-600
    accentLight: '#EFF6FF',
    success: '#22C55E', // green-500
    successLight: '#DCFCE7',
    warning: '#F59E0B', // amber-500
    warningLight: '#FEF3C7',
    border: '#E5E7EB', // gray-200
    card: '#FFFFFF',
    cardBorder: 'rgba(17, 24, 39, 0.05)',
  },
  dark: {
    background: '#0B0F19', // deep rich dark
    surface: '#111827', // gray-900
    text: '#F9FAFB', // gray-50
    textMuted: '#9CA3AF', // gray-400
    primary: '#F9FAFB',
    accent: '#3B82F6', // blue-500
    accentLight: '#1E3A8A',
    success: '#4ADE80', // green-400
    successLight: '#064E3B',
    warning: '#FBBF24', // amber-400
    warningLight: '#78350F',
    border: '#374151', // gray-700
    card: '#111827',
    cardBorder: 'rgba(255, 255, 255, 0.08)',
  },
};

export function useAppTheme() {
  const systemScheme = useSystemColorScheme();
  const selectedTheme = useSettingsStore((state) => state.theme);
  const resolvedScheme = selectedTheme === 'system' ? systemScheme : selectedTheme;
  const isDark = resolvedScheme === 'dark';
  const theme = isDark ? Colors.dark : Colors.light;

  return {
    theme,
    selectedTheme,
    isDark,
    colors: theme,
  };
}

export const Typography = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    bold: 'System',
  },
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
  },
};
