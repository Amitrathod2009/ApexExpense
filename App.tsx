import React, { useEffect } from 'react';
import { LogBox, Appearance, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';

// Import Tailwind CSS base styles compiler
import './global.css';

// Providers and Navigators
import { queryClient } from './src/app/queryClient';
import { AppNavigator } from './src/navigation';
import { ToastProvider } from './src/components/Toast';
import { useSettingsStore } from './src/storage/store';

function resolveThemeMode(themeMode: 'light' | 'dark' | 'system', systemScheme: ReturnType<typeof useColorScheme>) {
  return themeMode === 'system' && (systemScheme === 'light' || systemScheme === 'dark')
    ? systemScheme
    : themeMode === 'dark'
      ? 'dark'
      : 'light';
}

// Ignore specific cosmetic warning outputs
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'Sending `onAnimatedValueUpdate` with no listeners registered',
]);

function ThemedNavigator(): React.JSX.Element {
  const systemScheme = useColorScheme();

  useEffect(() => {
    // Set initial theme
    const initialTheme = resolveThemeMode(useSettingsStore.getState().theme, systemScheme);
    try {
      Appearance.setColorScheme(initialTheme);
    } catch (error) {
      console.error('[Theme] Failed to set initial color scheme:', error);
    }

    // Subscribe to store changes
    const unsubscribe = useSettingsStore.subscribe((state) => {
      const nextTheme = resolveThemeMode(state.theme, systemScheme);
      try {
        Appearance.setColorScheme(nextTheme);
      } catch (error) {
        console.error('[Theme] Failed to set color scheme:', error);
      }
    });

    return unsubscribe;
  }, [systemScheme]);

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}

function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <ToastProvider>
            <ThemedNavigator />
          </ToastProvider>
        </SafeAreaProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

export default App;
