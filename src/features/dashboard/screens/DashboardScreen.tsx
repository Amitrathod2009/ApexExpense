import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Pressable, RefreshControl, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import Svg, { Path, Defs, LinearGradient, Circle, Stop } from 'react-native-svg';
import { useAuthStore, useSettingsStore, useSyncStore } from '../../../storage/store';
import { expenseRepository } from '../../expenses/data/expenseRepository';
import { ExpenseRecord, CategoryRecord } from '../../../storage/db';
import { Card } from '../../../components/Card';
import { SvgIcon } from '../../../components/SvgIcon';
import { Skeleton } from '../../../components/Skeleton';
import { useAppTheme } from '../../../theme/theme';
import { formatCurrency as formatMoney } from '../../../utils/currency';

const { width } = Dimensions.get('window');
const FlashListAny = FlashList as any;

export const DashboardScreen = ({ navigation }: any) => {
  const { user } = useAuthStore();
  const { currency, budgetLimit } = useSettingsStore();
  const { performSync, isSyncing } = useSyncStore();
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [syncQueueCount, setSyncQueueCount] = useState(0);

  // Financial aggregates
  const [totalSpend, setTotalSpend] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);

  const loadData = async () => {
    try {
      const dbExpenses = await expenseRepository.getExpenses();
      const dbCategories = await expenseRepository.getCategories();
      const count = await expenseRepository.getSyncQueueCount();

      setExpenses(dbExpenses);
      setCategories(dbCategories);
      setSyncQueueCount(count);

      // Compute aggregates for current month
      let spend = 0;
      let income = 0;
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();

      dbExpenses.forEach((e) => {
        const expenseDate = new Date(e.date);
        if (expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear) {
          if (e.amount > 0) {
            // Check category type if income/expense
            const cat = dbCategories.find((c) => c.id === e.category_id);
            if (cat?.type === 'income') {
              income += e.amount;
            } else {
              spend += e.amount;
            }
          }
        }
      });

      setTotalSpend(spend);
      setTotalIncome(income);
    } catch (e) {
      console.error('[Dashboard] Error loading dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData().catch((error) => {
        console.error('[Dashboard] Focus load failed:', error);
      });
    }, [])
  );

  const handleRefresh = async () => {
    try {
      await performSync();
      await loadData();
    } catch (error) {
      console.error('[Dashboard] Refresh failed:', error);
    }
  };

  const getCategoryDetails = (catId: string) => {
    return categories.find((c) => c.id === catId) || {
      name: 'Other',
      color: '#6B7280',
      icon: 'help-circle-outline',
    };
  };

  const formatCurrency = (val: number) => {
    return formatMoney(val, currency);
  };

  // Rendering chart coordinates
  const chartHeight = 110;
  const chartWidth = width - 48; // padding equivalent
  
  // Simulated chart data based on last 7 days of expenses
  const generateTrendPath = () => {
    if (expenses.length === 0) return { path: '', fillPath: '', points: [] };
    
    // Sort expenses chronologically (oldest first)
    const sorted = [...expenses].reverse().slice(-7);
    if (sorted.length < 2) return { path: '', fillPath: '', points: [] };

    const maxVal = Math.max(...sorted.map(e => e.amount), 50);
    const minVal = 0;

    const points = sorted.map((e, index) => {
      const x = (index / (sorted.length - 1)) * chartWidth;
      const y = chartHeight - ((e.amount - minVal) / (maxVal - minVal)) * (chartHeight - 20) - 10;
      return { x, y };
    });

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }

    const fillPath = `${path} L ${points[points.length - 1].x} ${chartHeight} L ${points[0].x} ${chartHeight} Z`;

    return { path, fillPath, points };
  };

  const trendData = generateTrendPath();

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 dark:bg-primary-dark px-6 py-6">
        <View className="flex-row items-center justify-between mb-8">
          <View>
            <Skeleton width={120} height={20} />
            <Skeleton width={80} height={14} className="mt-2" />
          </View>
          <Skeleton width={44} height={44} borderRadius={22} />
        </View>
        <Skeleton width="100%" height={170} borderRadius={20} className="mb-6" />
        <Skeleton width="100%" height={130} borderRadius={20} className="mb-6" />
        <Skeleton width={150} height={24} className="mb-4" />
        <Skeleton width="100%" height={60} borderRadius={12} className="mb-2" />
        <Skeleton width="100%" height={60} borderRadius={12} className="mb-2" />
      </SafeAreaView>
    );
  }

  const budgetProgress = budgetLimit > 0 ? Math.min(totalSpend / budgetLimit, 1) : 0;
  const isBudgetExceeded = totalSpend > budgetLimit;

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-primary-dark">
      {/* Top Header */}
      <View className="flex-row items-center justify-between px-6 py-4">
        <View className="flex-row items-center">
          <Pressable
            onPress={() => navigation.navigate('ProfileTab')}
            className="w-11 h-11 bg-accent rounded-full items-center justify-center mr-3"
            style={{
              shadowColor: '#2563EB',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 4,
            }}
          >
            <Text className="text-white font-bold text-base">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'AP'}
            </Text>
          </Pressable>
          <View>
            <Text className="text-gray-400 dark:text-gray-500 text-xs font-semibold uppercase tracking-wider">
              Welcome Back
            </Text>
            <Text className="text-lg font-bold text-gray-900 dark:text-white">
              {user?.name || 'Developer'}
            </Text>
          </View>
        </View>

        {/* Sync Indicator Badge */}
        <View className="flex-row items-center">
          <Pressable
            onPress={() => navigation.navigate('SyncTab')}
            className={`flex-row items-center px-3 py-1.5 rounded-full mr-3 ${
              syncQueueCount > 0
                ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50'
                : 'bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900/50'
            }`}
          >
            <View className={`w-2.5 h-2.5 rounded-full mr-2 ${
              syncQueueCount > 0 ? 'bg-amber-500 animate-pulse' : 'bg-green-500'
            }`} />
            <Text className={`text-xs font-semibold ${
              syncQueueCount > 0 ? 'text-amber-800 dark:text-amber-300' : 'text-green-800 dark:text-green-300'
            }`}>
              {syncQueueCount > 0 ? `${syncQueueCount} Pending` : 'Synced'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Notifications')}
            className="w-10 h-10 border border-gray-200 dark:border-border-dark bg-white dark:bg-surface-dark items-center justify-center rounded-full active:bg-gray-100 dark:active:bg-gray-800"
          >
            <SvgIcon name="bell" size={20} color={theme.text} />
          </Pressable>
        </View>
      </View>

      <FlashListAny
        data={expenses}
        estimatedItemSize={72}
        refreshControl={
          <RefreshControl refreshing={isSyncing} onRefresh={handleRefresh} tintColor="#2563EB" />
        }
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
        ListHeaderComponent={
          <Animated.View entering={FadeIn.duration(400)}>
            {/* Balance Overview Card */}
            <Card 
              className="p-6 bg-primary dark:bg-surface-card border-0 mb-6 relative overflow-hidden"
              style={{
                shadowColor: '#111827',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 12,
              }}
            >
              <View className="flex-row justify-between mb-4">
                <Text className="text-gray-400 text-sm font-semibold tracking-wide uppercase">
                  Remaining Budget
                </Text>
                <Text className="text-gray-400 text-xs font-mono">
                  {formatCurrency(totalSpend)} / {formatCurrency(budgetLimit)}
                </Text>
              </View>

              <Text className="text-3xl font-extrabold text-white mb-6">
                {formatCurrency(Math.max(budgetLimit - totalSpend, 0))}
              </Text>

              {/* Progress Bar */}
              <View className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden mb-6">
                <View
                  style={{ width: `${budgetProgress * 100}%` }}
                  className={`h-full rounded-full ${isBudgetExceeded ? 'bg-red-500' : 'bg-accent-light'}`}
                />
              </View>

              {/* Ledger Summary */}
              <View className="flex-row border-t border-white/5 pt-4 justify-between">
                <View className="flex-row items-center flex-1">
                  <View className="w-8 h-8 rounded-full bg-green-500/10 items-center justify-center mr-3">
                    <SvgIcon name="arrow-down-left" size={16} color="#22C55E" />
                  </View>
                  <View>
                    <Text className="text-gray-400 text-xxs font-semibold uppercase tracking-widest">Income</Text>
                    <Text className="text-green-400 text-sm font-bold">{formatCurrency(totalIncome)}</Text>
                  </View>
                </View>

                <View className="w-[1px] bg-white/5 h-8 mx-2" />

                <View className="flex-row items-center flex-1 justify-end">
                  <View className="w-8 h-8 rounded-full bg-red-500/10 items-center justify-center mr-3">
                    <SvgIcon name="arrow-up-right" size={16} color="#EF4444" />
                  </View>
                  <View>
                    <Text className="text-gray-400 text-xxs font-semibold uppercase tracking-widest">Expenses</Text>
                    <Text className="text-red-400 text-sm font-bold">{formatCurrency(totalSpend)}</Text>
                  </View>
                </View>
              </View>
            </Card>

            {/* Weekly Spending Trend Graph */}
            <Card className="p-5 mb-6">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-base font-bold text-gray-900 dark:text-white">
                  Spending Trend (7 Days)
                </Text>
                <Pressable onPress={() => navigation.navigate('ReportsTab')}>
                  <Text className="text-xs font-bold text-accent dark:text-accent-light">
                    Full Reports
                  </Text>
                </Pressable>
              </View>

              {expenses.length >= 2 && trendData.path ? (
                <View className="h-[120px] justify-end">
                  <Svg width={chartWidth} height={chartHeight}>
                    <Defs>
                      <LinearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0%" stopColor="#2563EB" stopOpacity="0.3" />
                        <Stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
                      </LinearGradient>
                    </Defs>
                    
                    {/* Area path */}
                    <Path d={trendData.fillPath} fill="url(#gradient)" />
                    
                    {/* Line path */}
                    <Path d={trendData.path} fill="none" stroke="#2563EB" strokeWidth="3" />
                    
                    {/* Highlight last node */}
                    {trendData.points.map((pt, i) => {
                      if (i === trendData.points.length - 1) {
                        return (
                          <Circle
                            key={i}
                            cx={pt.x}
                            cy={pt.y}
                            r="5"
                            fill="#2563EB"
                            stroke="#FFFFFF"
                            strokeWidth="2"
                          />
                        );
                      }
                      return null;
                    })}
                  </Svg>
                </View>
              ) : (
                <View className="h-[120px] items-center justify-center bg-gray-50 dark:bg-surface-dark/50 rounded-xl">
                  <Text className="text-gray-400 text-xs font-medium">
                    Not enough transaction history to map trends.
                  </Text>
                </View>
              )}
            </Card>

            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-bold text-gray-900 dark:text-white">
                Recent Ledger
              </Text>
              {expenses.length > 0 && (
                <Pressable onPress={() => navigation.navigate('ReportsTab')}>
                  <Text className="text-sm font-semibold text-accent dark:text-accent-light">
                    View All
                  </Text>
                </Pressable>
              )}
            </View>
          </Animated.View>
        }
        ListEmptyComponent={
          <Animated.View entering={FadeIn.delay(200)} className="py-12 items-center justify-center">
            <View className="w-16 h-16 bg-gray-100 dark:bg-surface-dark items-center justify-center rounded-full mb-4">
              <SvgIcon name="receipt" size={30} color={theme.textMuted} />
            </View>
            <Text className="text-gray-900 dark:text-white font-bold text-base mb-1">
              No Transactions Logged
            </Text>
            <Text className="text-gray-500 dark:text-gray-400 text-xs text-center px-8">
              Click the floating button below to instantly save your first expense.
            </Text>
          </Animated.View>
        }
        renderItem={({ item }: { item: ExpenseRecord }) => {
          const cat = getCategoryDetails(item.category_id);
          return (
            <Animated.View entering={SlideInDown.duration(300)}>
              <Card
                onPress={() => navigation.navigate('ExpenseDetails', { expenseId: item.id })}
                className="p-4 mb-3 flex-row items-center justify-between"
              >
                <View className="flex-row items-center flex-1">
                  {/* Category Color Icon Bubble */}
                  <View
                    style={{ backgroundColor: `${cat.color}15` }}
                    className="w-11 h-11 rounded-2xl items-center justify-center mr-4"
                  >
                    <SvgIcon name={cat.icon || 'receipt'} size={20} color={cat.color} />
                  </View>
                  
                  <View className="flex-1 mr-2">
                    <Text className="text-base font-bold text-gray-900 dark:text-white" numberOfLines={1}>
                      {item.description}
                    </Text>
                    <Text className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {cat.name} • {new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                </View>

                <View className="items-end">
                  <Text className="text-base font-extrabold text-gray-900 dark:text-white">
                    {formatCurrency(item.amount)}
                  </Text>
                  {item.sync_status !== 'synced' && (
                    <View className="flex-row items-center mt-1">
                      <View className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1" />
                      <Text className="text-xxs text-amber-500 font-semibold uppercase">Pending Sync</Text>
                    </View>
                  )}
                </View>
              </Card>
            </Animated.View>
          );
        }}
      />

      {/* Floating Action Button (FAB) */}
      <View
        className="absolute right-6"
        style={{ bottom: Math.max(insets.bottom + 86, 104) }}
      >
        <Pressable
          onPress={() => navigation.navigate('AddExpense')}
          className="w-14 h-14 bg-accent rounded-full items-center justify-center active:scale-95"
          style={{
            shadowColor: '#2563EB',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.4,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          <SvgIcon name="plus" size={30} color="#FFFFFF" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
};
