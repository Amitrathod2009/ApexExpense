import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { useAuthStore, useSettingsStore } from '../../../storage/store';
import { db } from '../../../storage/db';

export const SplashScreen = ({ navigation }: any) => {
  const { token, initializeAuth } = useAuthStore();
  const { initializeSettings } = useSettingsStore();

  const logoScale = useSharedValue(0.3);
  const logoOpacity = useSharedValue(0);

  const animatedLogoStyle = useAnimatedStyle(() => {
    return {
      opacity: logoOpacity.value,
      transform: [{ scale: logoScale.value }],
    };
  });

  useEffect(() => {
    // Start Logo Entrance Animation
    logoOpacity.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.ease) });
    logoScale.value = withTiming(1, { duration: 1000, easing: Easing.out(Easing.back(1.5)) });

    // Initialize core local DB and MMKV stores
    const initApp = async () => {
      try {
        await db.init(); // SQLite initialization
        initializeAuth(); // Auth load
        initializeSettings(); // Settings load
        
        // Hold splash screen briefly to show premium branding
        setTimeout(() => {
          if (useAuthStore.getState().token) {
            navigation.replace('MainTabs');
          } else {
            navigation.replace('Onboarding');
          }
        }, 2000);
      } catch (error) {
        console.error('Failed to init app:', error);
      }
    };

    initApp().catch((error) => {
      console.error('Unhandled splash initialization error:', error);
    });
  }, []);

  return (
    <View className="flex-1 items-center justify-center bg-primary dark:bg-primary-dark">
      <Animated.View style={[animatedLogoStyle]} className="items-center">
        {/* High-Resolution Premium Fintech Logo */}
        <Image
          source={require('../../../assets/images/LogoTrasparent.png')}
          style={{ width: 120, height: 120 }}
          className="mb-6"
          resizeMode="contain"
        />
        <Text className="text-white text-3xl font-extrabold tracking-tight">
          Apex<Text className="text-accent">Expense</Text>
        </Text>
        <Text className="text-gray-400 text-sm mt-2 font-medium tracking-wide">
          Premium Offline-First Tracker
        </Text>
      </Animated.View>

      <View className="absolute bottom-16">
        <ActivityIndicator size="small" color="#2563EB" />
      </View>
    </View>
  );
};
