import React, { useState } from 'react';
import { View, Text, Dimensions, Pressable } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Button } from '../../../components/Button';
import { SvgIcon } from '../../../components/SvgIcon';

const { width } = Dimensions.get('window');

const slides = [
  {
    icon: 'chart',
    title: 'Precision Analytics',
    description: 'Track your spending habits with luxury high-performance graphs and weekly insights.',
  },
  {
    icon: 'database',
    title: 'Offline First Sync',
    description: 'Log expenses instantly offline. Sync queue registers changes and merges them when connection resumes.',
  },
  {
    icon: 'receipt',
    title: 'Ledger Reports',
    description: 'Instantly export professional CSV or PDF sheets directly for budget reporting and sharing.',
  },
];

export const OnboardingScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const [currentSlide, setCurrentSlide] = useState(0);
  const slideOffset = useSharedValue(0);

  const animatedSlideStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: -slideOffset.value * width }],
    };
  });

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
      slideOffset.value = withTiming(currentSlide + 1, { duration: 300 });
    } else {
      navigation.replace('Login');
    }
  };

  const handleSkip = () => {
    navigation.replace('Login');
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-primary-dark">
      <View className="flex-row justify-between px-6 py-4">
        <Text className="text-xl font-bold text-gray-900 dark:text-white">
          Apex<Text className="text-accent">Expense</Text>
        </Text>
        {currentSlide < slides.length - 1 && (
          <Pressable onPress={handleSkip}>
            <Text className="text-base font-semibold text-accent dark:text-accent-light">Skip</Text>
          </Pressable>
        )}
      </View>

      {/* Slidable Carousel Area */}
      <View className="flex-1 justify-center overflow-hidden">
        <Animated.View style={[animatedSlideStyle, { width: width * slides.length }]} className="flex-row">
          {slides.map((slide, index) => (
            <View key={index} style={{ width }} className="px-8 items-center justify-center">
              <View className="w-32 h-32 bg-accent/10 rounded-full items-center justify-center mb-8">
                <SvgIcon name={slide.icon} size={64} color="#2563EB" />
              </View>
              <Text className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-4">
                {slide.title}
              </Text>
              <Text className="text-base text-gray-500 dark:text-gray-400 text-center px-4 leading-relaxed">
                {slide.description}
              </Text>
            </View>
          ))}
        </Animated.View>
      </View>

      {/* Progress Dots & Navigation Actions */}
      <View className="px-8" style={{ paddingBottom: Math.max(insets.bottom + 24, 40) }}>
        <View className="flex-row justify-center mb-8">
          {slides.map((_, index) => (
            <View
              key={index}
              className={`h-2.5 rounded-full mx-1.5 ${
                index === currentSlide ? 'w-8 bg-accent' : 'w-2.5 bg-gray-200 dark:bg-gray-700'
              }`}
            />
          ))}
        </View>

        <Button
          label={currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleNext}
          variant="primary"
          className="w-full"
        />
      </View>
    </SafeAreaView>
  );
};
