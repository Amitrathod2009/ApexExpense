import React, { useState } from 'react';
import { View, Text, ScrollView, Switch, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { SvgIcon } from '../../../components/SvgIcon';
import { useAppTheme } from '../../../theme/theme';

export const NotificationsScreen = ({ navigation }: any) => {
  const { theme } = useAppTheme();
  
  // Notification configs
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(true);
  const [syncAlerts, setSyncAlerts] = useState(false);

  // Mock Notifications List
  const mockNotifications = [
    {
      id: '1',
      title: '⚠️ Budget Threshold Reached',
      body: 'You have reached 80% of your INR 50,000 monthly spend limit.',
      time: '2 hours ago',
      type: 'warning',
    },
    {
      id: '2',
      title: '🔄 Offline Sync Complete',
      body: 'Successfully synced 3 transactions to cloud database.',
      time: 'Yesterday',
      type: 'info',
    },
    {
      id: '3',
      title: '💡 Monthly Summary Available',
      body: 'Your financial spending breakdown for last month is ready to view.',
      time: '3 days ago',
      type: 'summary',
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-primary-dark">
      <Header title="Notifications & Alerts" showBack onBackPress={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} className="px-6 py-6">
        {/* Alerts Config */}
        <Text className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 pl-1">
          Notification Preferences
        </Text>
        <Card className="p-4 mb-6">
          <View className="flex-row items-center justify-between py-3 border-b border-gray-100 dark:border-border-dark">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-bold text-gray-800 dark:text-gray-200">Budget Limit Warnings</Text>
              <Text className="text-xxs text-gray-400 mt-0.5">Notify when spending exceeds 80% and 100% of limits</Text>
            </View>
            <Switch
              value={budgetAlerts}
              onValueChange={setBudgetAlerts}
              trackColor={{ false: '#D1D5DB', true: '#2563EB' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View className="flex-row items-center justify-between py-3 border-b border-gray-100 dark:border-border-dark">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-bold text-gray-800 dark:text-gray-200">Weekly Summary Insights</Text>
              <Text className="text-xxs text-gray-400 mt-0.5">Weekly ledger breakdowns and average trends alerts</Text>
            </View>
            <Switch
              value={weeklyReports}
              onValueChange={setWeeklyReports}
              trackColor={{ false: '#D1D5DB', true: '#2563EB' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View className="flex-row items-center justify-between py-3 last:border-b-0">
            <View className="flex-1 mr-2">
              <Text className="text-sm font-bold text-gray-800 dark:text-gray-200">Background Sync Reports</Text>
              <Text className="text-xxs text-gray-400 mt-0.5">Get notified when offline queues finish syncing in the background</Text>
            </View>
            <Switch
              value={syncAlerts}
              onValueChange={setSyncAlerts}
              trackColor={{ false: '#D1D5DB', true: '#2563EB' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </Card>

        {/* Fired Notifications Logs */}
        <Text className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 pl-1">
          Recent Notifications
        </Text>
        {mockNotifications.map((notif) => {
          let icon = 'bell';
          let iconColor = '#2563EB';
          if (notif.type === 'warning') {
            icon = 'settings';
            iconColor = '#F59E0B';
          } else if (notif.type === 'info') {
            icon = 'sync';
            iconColor = '#10B981';
          }

          return (
            <Card key={notif.id} className="p-4 mb-3 flex-row items-start">
              <View
                style={{ backgroundColor: `${iconColor}15` }}
                className="w-9 h-9 rounded-xl items-center justify-center mr-4 mt-0.5"
              >
                <SvgIcon name={icon} size={18} color={iconColor} />
              </View>
              <View className="flex-1">
                <View className="flex-row justify-between items-center mb-1">
                  <Text className="text-sm font-bold text-gray-900 dark:text-white flex-1 mr-2" numberOfLines={1}>
                    {notif.title}
                  </Text>
                  <Text className="text-[10px] text-gray-400 font-medium">
                    {notif.time}
                  </Text>
                </View>
                <Text className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  {notif.body}
                </Text>
              </View>
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};
