import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore, useSettingsStore } from '../../../storage/store';
import { biometrics } from '../../../services/biometrics';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { SvgIcon } from '../../../components/SvgIcon';
import { useAppTheme } from '../../../theme/theme';
import { Button } from '../../../components/Button';
import { LogoutModal } from '../../../components/LogoutModal';
import { useToast } from '../../../components/Toast';
import { BiometricAuthModal } from '../../../components/BiometricAuthModal';

export const ProfileScreen = ({ navigation }: any) => {
  const { user, logout, biometricsEnabled, setBiometricsEnabled } = useAuthStore();
  const { currency } = useSettingsStore();
  const { theme } = useAppTheme();
  const { showToast } = useToast();
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  const [isBiometricModalVisible, setIsBiometricModalVisible] = useState(false);

  const handleBiometricsToggle = async (value: boolean) => {
    try {
      if (value) {
        const sensorAvailable = await biometrics.isSensorAvailable();
        if (sensorAvailable) {
          setIsBiometricModalVisible(true);
        } else {
          showToast({
            type: 'error',
            title: 'Biometrics unavailable',
            message: 'No biometric sensor was detected.',
          });
        }
      } else {
        setBiometricsEnabled(false);
      }
    } catch (error) {
      console.error('Biometrics toggle failed', error);
      setBiometricsEnabled(false);
      showToast({
        type: 'error',
        title: 'Biometrics failed',
        message: 'Could not update biometric login.',
      });
    }
  };

  const confirmEnableBiometrics = () => {
    setIsBiometricModalVisible(false);
    setBiometricsEnabled(true);
    showToast({
      type: 'success',
      title: 'Biometrics enabled',
      message: 'Biometric login is ready.',
    });
  };

  const handleConfirmLogout = async () => {
    setIsLogoutModalVisible(false);
    await logout();
    navigation.replace('Login');
  };

  const menuItems = [
    { label: 'Manage Custom Categories', icon: 'tag', action: () => navigation.navigate('Categories') },
    { label: 'Sync & Offline Center', icon: 'sync', action: () => navigation.navigate('SyncTab') },
    { label: 'Notifications & Alerts', icon: 'bell', action: () => navigation.navigate('Notifications') },
    { label: 'Preferences & Limits', icon: 'settings', action: () => navigation.navigate('Settings') },
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-primary-dark">
      <Header title="Account Profile" showBack onBackPress={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} className="px-6 py-6">
        {/* User Card */}
        <Card className="p-6 items-center mb-6">
          <View className="w-16 h-16 bg-accent rounded-full items-center justify-center mb-4">
            <Text className="text-white text-2xl font-black">
              {user?.name ? user.name.split(' ').map((n) => n[0]).join('') : 'AP'}
            </Text>
          </View>
          <Text className="text-xl font-bold text-gray-900 dark:text-white mb-0.5">
            {user?.name || 'Jane Doe'}
          </Text>
          <Text className="text-sm text-gray-500 dark:text-gray-400">
            {user?.email || 'jane@company.com'}
          </Text>
        </Card>

        {/* Biometrics Settings Card */}
        <Card className="p-5 mb-6 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="w-9 h-9 bg-accent/15 rounded-xl items-center justify-center mr-4">
              <SvgIcon name="lock" size={18} color="#2563EB" />
            </View>
            <View>
              <Text className="text-sm font-bold text-gray-900 dark:text-white">
                Biometric Login
              </Text>
              <Text className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Require TouchID / FaceID to unlock
              </Text>
            </View>
          </View>
          <Switch
            value={biometricsEnabled}
            onValueChange={handleBiometricsToggle}
            trackColor={{ false: '#D1D5DB', true: '#2563EB' }}
            thumbColor="#FFFFFF"
          />
        </Card>

        {/* App Menu Navigation Items */}
        <Text className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 pl-1">
          Settings List
        </Text>
        <Card className="p-4 mb-6">
          {menuItems.map((item, index) => (
            <Pressable
              key={index}
              onPress={item.action}
              className="flex-row items-center justify-between py-3.5 border-b border-gray-100 dark:border-border-dark last:border-b-0 active:bg-gray-50 dark:active:bg-surface-dark/50"
            >
              <View className="flex-row items-center">
                <View className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 items-center justify-center mr-3">
                  <SvgIcon name={item.icon} size={16} color={theme.text} />
                </View>
                <Text className="text-sm font-bold text-gray-800 dark:text-gray-200">
                  {item.label}
                </Text>
              </View>
              <SvgIcon name="chevron-right" size={16} color={theme.textMuted} />
            </Pressable>
          ))}
        </Card>

        {/* Log Out button */}
        <Button
          label="Secure Logout"
          onPress={() => setIsLogoutModalVisible(true)}
          variant="primary"
          className="w-full bg-red-600"
          icon={<SvgIcon name="logout" size={20} color="#FFFFFF" />}
        />
      </ScrollView>

      <LogoutModal
        visible={isLogoutModalVisible}
        onClose={() => setIsLogoutModalVisible(false)}
        onConfirm={handleConfirmLogout}
      />

      <BiometricAuthModal
        visible={isBiometricModalVisible}
        title="Enable Biometric Login"
        reason="Enable biometrics validation for your account."
        confirmLabel="Enable"
        onCancel={() => {
          setIsBiometricModalVisible(false);
          setBiometricsEnabled(false);
        }}
        onConfirm={confirmEnableBiometrics}
      />
    </SafeAreaView>
  );
};
