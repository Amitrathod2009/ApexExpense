import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { expenseRepository } from '../data/expenseRepository';
import { ExpenseRecord, CategoryRecord } from '../../../storage/db';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { Button } from '../../../components/Button';
import { SvgIcon } from '../../../components/SvgIcon';
import { useSettingsStore } from '../../../storage/store';
import { useAppTheme } from '../../../theme/theme';
import { useToast } from '../../../components/Toast';
import { formatCurrency as formatMoney } from '../../../utils/currency';

export const ExpenseDetailsScreen = ({ route, navigation }: any) => {
  const { expenseId } = route.params;
  const { currency } = useSettingsStore();
  const { theme } = useAppTheme();
  const { showToast } = useToast();
  
  const [expense, setExpense] = useState<ExpenseRecord | null>(null);
  const [category, setCategory] = useState<CategoryRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const loadExpense = async () => {
    try {
      const record = await expenseRepository.getExpenseById(expenseId);
      if (record) {
        setExpense(record);
        const dbCats = await expenseRepository.getCategories();
        const cat = dbCats.find((c) => c.id === record.category_id);
        if (cat) setCategory(cat);
      }
    } catch (e) {
      console.error('Failed to load expense details:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpense().catch((error) => {
      console.error('Failed to initialize expense details screen', error);
    });
  }, [expenseId]);

  const handleDelete = () => {
    Alert.alert(
      'Delete Ledger Item',
      'Are you sure you want to delete this transaction permanently from this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await expenseRepository.deleteExpense(expenseId);
              showToast({
                type: 'success',
                title: 'Ledger item deleted',
                message: 'The transaction was removed locally.',
              });
              navigation.goBack();
            } catch (err) {
              showToast({
                type: 'error',
                title: 'Delete failed',
                message: 'Failed to delete ledger item.',
              });
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white dark:bg-primary-dark justify-center items-center">
        <Text className="text-gray-400">Loading details...</Text>
      </SafeAreaView>
    );
  }

  if (!expense) {
    return (
      <SafeAreaView className="flex-1 bg-white dark:bg-primary-dark">
        <Header title="Expense Details" showBack onBackPress={() => navigation.goBack()} />
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-gray-500 font-bold text-center">Ledger item not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const formatCurrency = (val: number) => {
    return formatMoney(val, currency);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-primary-dark">
      <Header
        title="Transaction Details"
        showBack
        onBackPress={() => navigation.goBack()}
        rightElement={
          <Pressable
            onPress={() => navigation.navigate('AddExpense', { expenseId: expense.id })}
            className="p-2 mr-1 rounded-full active:bg-gray-100 dark:active:bg-gray-800"
          >
            <SvgIcon name="edit" size={20} color={theme.text} />
          </Pressable>
        }
      />

      <ScrollView className="px-6 py-6">
        <View className="items-center py-6">
          {/* Category Icon Badge */}
          <View
            style={{ backgroundColor: `${category?.color || '#3B82F6'}15` }}
            className="w-16 h-16 rounded-3xl items-center justify-center mb-4"
          >
            <SvgIcon name={category?.icon || 'receipt'} size={32} color={category?.color || '#3B82F6'} />
          </View>
          <Text className="text-base text-gray-500 dark:text-gray-400 font-semibold mb-1">
            {category?.name || 'Uncategorized'}
          </Text>
          <Text className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
            {formatCurrency(expense.amount)}
          </Text>
          
          {/* Sync Pill status */}
          <View className="flex-row items-center bg-white dark:bg-surface-dark border border-gray-100 dark:border-border-dark px-3 py-1 rounded-full">
            <View className={`w-2 h-2 rounded-full mr-2 ${expense.sync_status === 'synced' ? 'bg-green-500' : 'bg-amber-500'}`} />
            <Text className="text-xxs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
              {expense.sync_status === 'synced' ? 'Synced with cloud' : 'Stored locally'}
            </Text>
          </View>
        </View>

        <Card className="p-6 mb-6">
          {/* Description */}
          <View className="mb-4 pb-4 border-b border-gray-100 dark:border-border-dark">
            <Text className="text-xxs font-bold text-gray-400 uppercase tracking-wider mb-1">Merchant / Vendor</Text>
            <Text className="text-base font-semibold text-gray-900 dark:text-white">{expense.description}</Text>
          </View>

          {/* Date */}
          <View className="mb-4 pb-4 border-b border-gray-100 dark:border-border-dark">
            <Text className="text-xxs font-bold text-gray-400 uppercase tracking-wider mb-1">Date Logged</Text>
            <Text className="text-base font-semibold text-gray-900 dark:text-white">
              {new Date(expense.date).toLocaleString(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>

          {/* Tags */}
          {expense.tags ? (
            <View className="mb-4 pb-4 border-b border-gray-100 dark:border-border-dark">
              <Text className="text-xxs font-bold text-gray-400 uppercase tracking-wider mb-1.5">Tags</Text>
              <View className="flex-row flex-wrap">
                {expense.tags.split(',').map((tag) => (
                  <View key={tag} className="bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-lg mr-1.5 mb-1">
                    <Text className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      #{tag.trim()}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Notes */}
          {expense.notes ? (
            <View className="mb-4 pb-4 border-b border-gray-100 dark:border-border-dark">
              <Text className="text-xxs font-bold text-gray-400 uppercase tracking-wider mb-1">Memo Notes</Text>
              <Text className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{expense.notes}</Text>
            </View>
          ) : null}

          {/* Recurring details */}
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-xxs font-bold text-gray-400 uppercase tracking-wider mb-1">Recurrence State</Text>
              <Text className="text-base font-semibold text-gray-900 dark:text-white">
                {expense.is_recurring ? `Recurring (${expense.recurrence_interval})` : 'One-Time Payment'}
              </Text>
            </View>
            <SvgIcon name="calendar" size={24} color={theme.textMuted} />
          </View>
        </Card>

        {/* Scan Invoice Preview card */}
        {expense.receipt_uri ? (
          <Card className="p-4 mb-8">
            <Text className="text-xxs font-bold text-gray-400 uppercase tracking-wider mb-2">Attached Receipt Scan</Text>
            <View className="h-44 bg-gray-100 dark:bg-gray-800 rounded-xl items-center justify-center border border-dashed border-gray-200 dark:border-border-dark overflow-hidden">
              <SvgIcon name="receipt" size={48} color={theme.textMuted} />
              <Text className="text-xs font-semibold text-gray-500 dark:text-gray-400 mt-2">
                {expense.receipt_uri}
              </Text>
            </View>
          </Card>
        ) : null}

        <Button
          label="Delete Ledger Record"
          onPress={handleDelete}
          variant="danger"
          className="w-full mb-12"
          icon={<SvgIcon name="trash" size={20} color="#FFFFFF" />}
        />
      </ScrollView>
    </SafeAreaView>
  );
};
