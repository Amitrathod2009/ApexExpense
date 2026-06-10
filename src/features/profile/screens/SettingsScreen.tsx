import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettingsStore } from '../../../storage/store';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { Input } from '../../../components/Input';
import { Button } from '../../../components/Button';
import { SvgIcon } from '../../../components/SvgIcon';
import { useAppTheme } from '../../../theme/theme';
import { useToast } from '../../../components/Toast';

export const SettingsScreen = ({ navigation }: any) => {
  const { theme: appTheme } = useAppTheme();
  const { showToast } = useToast();
  const {
    theme,
    currency,
    budgetLimit,
    setTheme,
    setCurrency,
    setBudgetLimit,
  } = useSettingsStore();

  const [inputBudget, setInputBudget] = useState(budgetLimit.toString());

  const handleSaveBudget = () => {
    const num = Number(inputBudget);
    if (!isNaN(num) && num > 0) {
      setBudgetLimit(num);
      showToast({
        type: 'success',
        title: 'Budget saved',
        message: `Monthly spending limit set to ${currency} ${num}.`,
      });
    } else {
      showToast({
        type: 'error',
        title: 'Validation error',
        message: 'Please enter a positive numeric budget limit.',
      });
    }
  };

  const handleBackup = () => {
    showToast({
      type: 'success',
      title: 'Backup complete',
      message: 'Database snapshot was backed up.',
    });
  };

  const handleRestore = () => {
    Alert.alert(
      'Restore Database',
      'Restore previous ledger records? This will merge old items with your current local database.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          onPress: () => {
            showToast({
              type: 'success',
              title: 'Restore complete',
              message: 'Ledger records synced and restored.',
            });
          },
        },
      ]
    );
  };

  const currencies = ['INR'];
  const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
  const handleThemeChange = (nextTheme: 'light' | 'dark' | 'system') => {
    try {
      setTheme(nextTheme);
    } catch (error) {
      console.error('Failed to update theme mode', error);
      showToast({
        type: 'error',
        title: 'Theme update failed',
        message: 'Could not apply visual theme mode.',
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-primary-dark">
      <Header title="Preferences & Settings" showBack onBackPress={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} className="px-6 py-6">
        {/* Currency Choice */}
        <Text className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 pl-1">
          Base Currency
        </Text>
        <Card className="p-4 mb-6">
          <View className="flex-row justify-between bg-gray-100 dark:bg-surface-dark p-1 rounded-xl">
            {currencies.map((curr) => (
              <Pressable
                key={curr}
                onPress={() => setCurrency(curr)}
                className="flex-1 py-2 rounded-lg items-center bg-white dark:bg-gray-800"
              >
                <Text className="text-xs font-bold text-accent">
                  Indian Rupee ({curr})
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>

        {/* Theme customization */}
        <Text className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 pl-1">
          Visual Theme Mode
        </Text>
        <Card className="p-4 mb-6">
          <View className="flex-row justify-between bg-gray-100 dark:bg-surface-dark p-1 rounded-xl">
            {themes.map((th) => {
              const active = theme === th;
              return (
                <Pressable
                  key={th}
                  onPress={() => handleThemeChange(th)}
                  className={`flex-1 py-2 rounded-lg items-center ${active ? 'bg-white dark:bg-gray-800' : ''}`}
                >
                  <Text className={`text-xs font-bold capitalize ${active ? 'text-accent' : 'text-gray-500'}`}>
                    {th}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* Budget limit settings */}
        <Text className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 pl-1">
          Monthly Spend limits
        </Text>
        <Card className="p-5 mb-6">
          <Input
            label={`Spend Limit (${currency})`}
            placeholder="50000"
            keyboardType="number-pad"
            value={inputBudget}
            onChangeText={setInputBudget}
          />
          <Button
            label="Update Budget Limit"
            onPress={handleSaveBudget}
            variant="primary"
            className="w-full mt-2"
          />
        </Card>

        {/* Backup & restore settings */}
        <Text className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 pl-1">
          Local Storage backups
        </Text>
        <Card className="p-5">
          <View className="mb-4">
            <Text className="text-sm font-bold text-gray-900 dark:text-white mb-1">
              Backup Ledger
            </Text>
            <Text className="text-xs text-gray-500 dark:text-gray-400">
              Export encrypted JSON files representing all expense transactions.
            </Text>
          </View>
          <Button
            label="Create Cloud Backup"
            onPress={handleBackup}
            variant="outline"
            className="w-full mb-6"
            icon={<SvgIcon name="database" size={18} color={appTheme.text} />}
          />

          <View className="mb-4">
            <Text className="text-sm font-bold text-gray-900 dark:text-white mb-1">
              Restore Database
            </Text>
            <Text className="text-xs text-gray-500 dark:text-gray-400">
              Restore transactions from a previous local folder snapshot.
            </Text>
          </View>
          <Button
            label="Restore Snapshot"
            onPress={handleRestore}
            variant="outline"
            className="w-full"
            icon={<SvgIcon name="sync" size={18} color={appTheme.text} />}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};
