import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, Pressable } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../../storage/store';
import { kvStorage, StorageKeys } from '../../../storage/mmkv';
import { api } from '../../../services/api';
import { Input } from '../../../components/Input';
import { Button } from '../../../components/Button';
import { SvgIcon } from '../../../components/SvgIcon';
import { useAppTheme } from '../../../theme/theme';
import { useToast } from '../../../components/Toast';
import { BiometricAuthModal } from '../../../components/BiometricAuthModal';

const authSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().optional(),
});

type AuthFormData = z.infer<typeof authSchema>;

export const LoginScreen = ({ navigation }: any) => {
  const { login, biometricsEnabled } = useAuthStore();
  const { theme } = useAppTheme();
  const { showToast } = useToast();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showBiometricModal, setShowBiometricModal] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: '',
      password: '',
      name: '',
    },
  });

  const onSubmit = async (data: AuthFormData) => {
    console.log('[LOGIN SCREEN] Submitting form, isLoginMode:', isLoginMode, 'data:', data);
    setLoading(true);
    try {
      if (isLoginMode) {
        const response = await api.login(data.email, data.password);
        login(response.token, response.user);
        navigation.replace('MainTabs');
      } else {
        console.log('[LOGIN SCREEN] Calling signup with:', { email: data.email, name: data.name, password: data.password });
        const response = await api.signup(data.email, data.name || 'User', data.password);
        login(response.token, response.user);
        navigation.replace('MainTabs');
      }
    } catch (error: any) {
      if (isLoginMode && error.message === 'No account found. Please sign up first.') {
        console.log('[LOGIN SCREEN] No account found - switching to signup');
        showToast({
          type: 'info',
          title: 'No account found',
          message: 'Switching to sign up mode...',
        });
        // Wait a bit before switching to let user see the toast
        setTimeout(() => {
          setIsLoginMode(false);
        }, 1500);
      } else {
        console.error('[LOGIN SCREEN] Error:', error);
        showToast({
          type: 'error',
          title: 'Authentication error',
          message: error.message || 'Check your credentials.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBiometrics = async () => {
    const savedUserProfile = kvStorage.getString(StorageKeys.BIOMETRIC_USER_PROFILE);
    if (!savedUserProfile) {
      showToast({
        type: 'info',
        title: 'Biometric login not ready',
        message: 'Log in with password once, then enable biometrics in Profile.',
      });
      return;
    }

    setShowBiometricModal(true);
  };

  const confirmBiometricLogin = async () => {
    setShowBiometricModal(false);
    setLoading(true);
    try {
      const savedUserProfile = kvStorage.getString(StorageKeys.BIOMETRIC_USER_PROFILE);
      if (!savedUserProfile) {
        throw new Error('Missing biometric profile.');
      }

      const savedUser = JSON.parse(savedUserProfile);
      login('mock-biometric-token', savedUser);
      showToast({
        type: 'success',
        title: 'Biometric verified',
        message: `Welcome back, ${savedUser.name || 'Apex user'}.`,
      });
      navigation.replace('MainTabs');
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Biometrics failed',
        message: 'Use password login once, then enable biometrics again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    reset();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white dark:bg-primary-dark"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6 py-12">
        <View className="flex-1 justify-center items-center">
          {/* Logo Icon */}
          <View 
            className="w-16 h-16 bg-accent rounded-2xl items-center justify-center mb-6"
            style={{
              shadowColor: '#2563EB',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.25,
              shadowRadius: 6,
              elevation: 6,
            }}
          >
            <Text className="text-white text-3xl font-black">A</Text>
          </View>

          <Text className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-2">
            {isLoginMode ? 'Welcome Back ' : 'Create Account'}
          </Text>
          <Text className="text-base text-gray-500 dark:text-gray-400 text-center mb-8 px-4">
            {isLoginMode
              ? 'Log in to securely track and sync your business finances.'
              : 'Sign up to begin premium portfolio-level balance logging.'}
          </Text>

          <View className="w-full">
            {!isLoginMode && (
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Full Name"
                    placeholder="Jane Doe"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    error={errors.name?.message}
                  />
                )}
              />
            )}

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Email Address"
                  placeholder="name@company.com"
                  keyboardType="email-address"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Secure Password"
                  placeholder="••••••••"
                  secureTextEntry
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={errors.password?.message}
                />
              )}
            />

            {isLoginMode && (
              <View className="items-end mb-6">
                <Pressable>
                  <Text className="text-sm font-semibold text-accent dark:text-accent-light">
                    Forgot Password?
                  </Text>
                </Pressable>
              </View>
            )}

            <Button
              label={isLoginMode ? 'Log In' : 'Register Account'}
              onPress={handleSubmit(onSubmit)}
              variant="primary"
              loading={loading}
              className="w-full mt-2"
            />

            {/* Biometrics Login Option */}
            {isLoginMode && biometricsEnabled && (
              <Button
                label="Use Biometric Login"
                onPress={handleBiometrics}
                variant="outline"
                className="w-full mt-4"
                icon={<SvgIcon name="lock" size={20} color={theme.text} />}
              />
            )}
          </View>
        </View>

        {/* Form Mode Toggle Footer */}
        <View className="mt-8 flex-row justify-center">
          <Text className="text-gray-500 dark:text-gray-400 text-sm">
            {isLoginMode ? "Don't have an account? " : 'Already registered? '}
          </Text>
          <Pressable onPress={toggleMode}>
            <Text className="text-accent dark:text-accent-light text-sm font-bold">
              {isLoginMode ? 'Sign Up' : 'Log In'}
            </Text>
          </Pressable>
        </View>

        {isLoginMode ? (
          <View className="bg-blue-50 dark:bg-slate-900/50 p-4 rounded-xl border border-blue-100 dark:border-slate-800 mt-6">
            <Text className="text-xs text-blue-800 dark:text-blue-300 text-center leading-relaxed">
              Use your email and password to continue. New local accounts can be created from Sign Up.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <BiometricAuthModal
        visible={showBiometricModal}
        reason="Unlock your saved ApexExpense account."
        onCancel={() => setShowBiometricModal(false)}
        onConfirm={confirmBiometricLogin}
      />
    </KeyboardAvoidingView>
  );
};
