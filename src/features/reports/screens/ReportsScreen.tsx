import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';
import { useFocusEffect } from '@react-navigation/native';
import { expenseRepository } from '../../expenses/data/expenseRepository';
import { ExpenseRecord, CategoryRecord } from '../../../storage/db';
import { exporter } from '../../../services/exporter';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { Button } from '../../../components/Button';
import { SvgIcon } from '../../../components/SvgIcon';
import { useSettingsStore } from '../../../storage/store';
import { useAppTheme } from '../../../theme/theme';
import { formatCurrency as formatMoney } from '../../../utils/currency';

const { width } = Dimensions.get('window');

interface CategoryTotal {
  id: string;
  name: string;
  amount: number;
  percentage: number;
  color: string;
  icon: string;
}

export const ReportsScreen = ({ navigation }: any) => {
  const { theme } = useAppTheme();
  const { currency } = useSettingsStore();

  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'year'>('month');
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [categoryTotals, setCategoryTotals] = useState<CategoryTotal[]>([]);
  const [totalSpend, setTotalSpend] = useState(0);

  const loadReportData = async () => {
    try {
      const dbCats = await expenseRepository.getCategories();
      setCategories(dbCats);

      // Fetch expenses based on timeframe filter
      let startDate = new Date();
      if (timeframe === 'week') {
        startDate.setDate(startDate.getDate() - 7);
      } else if (timeframe === 'month') {
        startDate.setMonth(startDate.getMonth() - 1);
      } else if (timeframe === 'year') {
        startDate.setFullYear(startDate.getFullYear() - 1);
      }

      const dbExpenses = await expenseRepository.getExpenses({
        startDate: startDate.toISOString(),
      });

      // Filter only expense types (ignore incomes for reports breakdown)
      const expenseList = dbExpenses.filter((e) => {
        const cat = dbCats.find((c) => c.id === e.category_id);
        return cat?.type !== 'income';
      });

      setExpenses(expenseList);

      // Calculate category breakdowns
      const totals: { [id: string]: number } = {};
      let total = 0;

      expenseList.forEach((e) => {
        totals[e.category_id] = (totals[e.category_id] || 0) + e.amount;
        total += e.amount;
      });

      setTotalSpend(total);

      const calculatedTotals: CategoryTotal[] = Object.keys(totals).map((catId) => {
        const cat = dbCats.find((c) => c.id === catId) || {
          name: 'Other',
          color: '#6B7280',
          icon: 'help-circle-outline',
        };
        const amt = totals[catId];
        return {
          id: catId,
          name: cat.name,
          amount: amt,
          percentage: total > 0 ? (amt / total) * 100 : 0,
          color: cat.color,
          icon: cat.icon,
        };
      }).sort((a, b) => b.amount - a.amount);

      setCategoryTotals(calculatedTotals);
    } catch (e) {
      console.error('[Reports] Error generating reports:', e);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadReportData().catch((error) => {
        console.error('[Reports] Focus load failed:', error);
      });
    }, [timeframe])
  );

  const formatCurrency = (val: number) => {
    return formatMoney(val, currency);
  };

  const handleExportCSV = async () => {
    try {
      await exporter.exportToCSV(expenses, categories);
    } catch (error) {
      console.error('[Reports] CSV export failed:', error);
    }
  };

  const handleExportPDF = async () => {
    try {
      await exporter.exportToPDF(expenses, categories);
    } catch (error) {
      console.error('[Reports] PDF export failed:', error);
    }
  };

  const handleExportWord = async () => {
    try {
      await exporter.exportToWord(expenses, categories);
    } catch (error) {
      console.error('[Reports] Word export failed:', error);
    }
  };

  // SVG Donut Circle Dimensions
  const radius = 60;
  const strokeWidth = 16;
  const circumference = 2 * Math.PI * radius;

  // Track dash offsets for cumulative ring drawing
  let accumulatedPercentage = 0;

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-primary-dark">
      <Header title="Financial Ledger Reports" />

      {/* Timeframe Selector */}
      <View className="flex-row justify-between px-6 py-4">
        {['week', 'month', 'year'].map((t) => {
          const active = timeframe === t;
          return (
            <Pressable
              key={t}
              onPress={() => setTimeframe(t as any)}
              className={`flex-1 py-2.5 mx-1 rounded-xl items-center border ${
                active
                  ? 'bg-primary dark:bg-surface border-transparent'
                  : 'bg-white dark:bg-surface-dark border-gray-100 dark:border-border-dark'
              }`}
            >
              <Text
                className={`text-xs font-bold capitalize ${
                  active ? 'text-white dark:text-gray-900' : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                Last {t === 'week' ? '7 Days' : t === 'month' ? '30 Days' : '12 Months'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} className="px-6">
        {/* Total Ledger Aggregation Card */}
        <Card className="p-6 mb-6 items-center">
          <Text className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
            Total Spend
          </Text>
          <Text className="text-3xl font-black text-gray-900 dark:text-white mb-6">
            {formatCurrency(totalSpend)}
          </Text>

          {/* SVG Pie Donut Chart */}
          {categoryTotals.length > 0 ? (
            <View className="items-center justify-center relative w-48 h-48 mb-4">
              <Svg width="180" height="180" viewBox="0 0 180 180" className="rotate-[-90deg]">
                <Circle cx="90" cy="90" r={radius} fill="transparent" stroke={theme.border} strokeWidth={strokeWidth} />
                {categoryTotals.map((item) => {
                  const strokeDashoffset = circumference - (circumference * item.percentage) / 100;
                  const rotation = (accumulatedPercentage / 100) * 360;
                  accumulatedPercentage += item.percentage;
                  
                  return (
                    <G key={item.id} origin="90, 90" rotation={rotation}>
                      <Circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="transparent"
                        stroke={item.color}
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                      />
                    </G>
                  );
                })}
              </Svg>
              <View className="absolute items-center">
                <Text className="text-xxs text-gray-400 font-bold uppercase tracking-widest">Expenses</Text>
                <Text className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                  {expenses.length} Items
                </Text>
              </View>
            </View>
          ) : (
            <View className="w-40 h-40 rounded-full bg-gray-100 dark:bg-surface-dark items-center justify-center mb-6">
              <Text className="text-gray-400 text-xs font-medium">No Data Available</Text>
            </View>
          )}
        </Card>

        {/* Categories Breakdown List */}
        <Text className="text-base font-bold text-gray-900 dark:text-white mb-3">
          Category Distribution
        </Text>
        <Card className="p-4 mb-6">
          {categoryTotals.length > 0 ? (
            categoryTotals.map((item) => (
              <View key={item.id} className="mb-4">
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center">
                    <View
                      style={{ backgroundColor: `${item.color}15` }}
                      className="w-8 h-8 rounded-lg items-center justify-center mr-3"
                    >
                      <SvgIcon name={item.icon} size={16} color={item.color} />
                    </View>
                    <Text className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {item.name}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-sm font-bold text-gray-900 dark:text-white">
                      {formatCurrency(item.amount)}
                    </Text>
                    <Text className="text-xxs text-gray-400 font-mono mt-0.5">
                      {item.percentage.toFixed(1)}%
                    </Text>
                  </View>
                </View>
                {/* Visual horizontal bar indicator */}
                <View className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <View
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: item.color,
                    }}
                    className="h-full rounded-full"
                  />
                </View>
              </View>
            ))
          ) : (
            <View className="py-6 items-center">
              <Text className="text-gray-400 text-xs">No records tracked inside this range.</Text>
            </View>
          )}
        </Card>

        {/* Data Exporter Actions Card */}
        <Text className="text-base font-bold text-gray-900 dark:text-white mb-3">
          Export Document Ledgers
        </Text>
        <Card className="p-5">
          <View className="flex-row justify-between mb-3">
            <Button
              label="Export PDF"
              onPress={handleExportPDF}
              variant="outline"
              className="flex-1 mr-2"
              icon={<SvgIcon name="receipt" size={18} color={theme.text} />}
            />
            <Button
              label="Export Word"
              onPress={handleExportWord}
              variant="outline"
              className="flex-1 ml-2"
              icon={<SvgIcon name="document-text" size={18} color={theme.text} />}
            />
          </View>
          <Button
            label="Export CSV Sheet"
            onPress={handleExportCSV}
            variant="outline"
            icon={<SvgIcon name="database" size={18} color={theme.text} />}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};
