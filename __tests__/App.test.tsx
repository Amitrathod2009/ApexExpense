/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

// Mock native libraries to avoid ESM & native engine load crashes in Node env
jest.mock('react-native-gesture-handler', () => {
  const View = require('react-native').View;
  return {
    GestureHandlerRootView: View,
    Swipeable: View,
    DrawerLayout: View,
    State: {},
    ScrollView: View,
    Slider: View,
    Switch: View,
    TextInput: View,
    ToolbarAndroid: View,
    ViewPagerAndroid: View,
    WebView: View,
    NativeViewGestureHandler: View,
    TapGestureHandler: View,
    FlingGestureHandler: View,
    ForceTouchGestureHandler: View,
    LongPressGestureHandler: View,
    PanGestureHandler: View,
    PinchGestureHandler: View,
    RotationGestureHandler: View,
    RawButton: View,
    BaseButton: View,
    RectButton: View,
    BorderlessButton: View,
    FlatList: View,
    gestureHandlerRootHOC: jest.fn(),
    Directions: {},
  };
});

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const View = require('react-native').View;
  return {
    __esModule: true,
    default: {
      call: () => {},
      createAnimatedComponent: (Component: any) => Component,
    },
    useSharedValue: (val: any) => ({ value: val }),
    useAnimatedStyle: (cb: any) => ({}),
    useAnimatedProps: (cb: any) => ({}),
    withTiming: (toValue: any) => toValue,
    withSpring: (toValue: any) => toValue,
    withSequence: (...args: any[]) => ({}),
    withRepeat: (anim: any) => anim,
    withDelay: (delay: number, anim: any) => anim,
    cancelAnimation: jest.fn(),
    Easing: {
      linear: (x: number) => x,
      ease: (x: number) => x,
      quad: (x: number) => x,
      cubic: (x: number) => x,
      poly: (x: number) => x,
      sin: (x: number) => x,
      circle: (x: number) => x,
      exp: (x: number) => x,
      elastic: (x: number) => x,
      back: (x: number) => x,
      bounce: (x: number) => x,
      bezier: () => (x: number) => x,
      in: (easing: any) => easing,
      out: (easing: any) => easing,
      inOut: (easing: any) => easing,
    },
    FadeIn: { duration: () => ({ delay: () => ({}) }) },
    FadeOut: { duration: () => ({ delay: () => ({}) }) },
    SlideInDown: { duration: () => ({ delay: () => ({}) }) },
    SlideOutUp: { duration: () => ({ delay: () => ({}) }) },
    ZoomIn: { duration: () => ({}) },
    ZoomOut: { duration: () => ({}) },
    createAnimatedComponent: (Component: any) => Component,
    Animated: {
      View: View,
      Text: View,
      Image: View,
      ScrollView: View,
    },
  };
});

jest.mock('react-native-mmkv', () => {
  const mockStorage = {
    set: jest.fn(),
    getString: jest.fn(),
    getNumber: jest.fn(),
    getBoolean: jest.fn(),
    delete: jest.fn(),
    remove: jest.fn(),
    clearAll: jest.fn(),
  };
  return {
    createMMKV: jest.fn().mockReturnValue(mockStorage),
    MMKV: jest.fn().mockImplementation(() => mockStorage),
  };
});

jest.mock('react-native-sqlite-storage', () => ({
  enablePromise: jest.fn(),
  openDatabase: jest.fn().mockResolvedValue({
    executeSql: jest.fn(),
    transaction: jest.fn(),
  }),
}));

jest.mock('react-native-share', () => ({
  open: jest.fn().mockResolvedValue({ success: true }),
}));

jest.mock('react-native-file-access', () => ({
  Dirs: {
    CacheDir: '/tmp',
  },
  FileSystem: {
    writeFile: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('react-native-html-to-pdf', () => ({
  generatePDF: jest.fn().mockResolvedValue({
    filePath: '/tmp/ApexExpense.pdf',
  }),
}));

import App from '../App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
