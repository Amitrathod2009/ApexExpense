import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Switch, Alert } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { expenseRepository } from '../data/expenseRepository';
import { useSettingsStore } from '../../../storage/store';
import { CategoryRecord } from '../../../storage/db';
import { Input } from '../../../components/Input';
import { Button } from '../../../components/Button';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { SvgIcon } from '../../../components/SvgIcon';
import { useAppTheme } from '../../../theme/theme';
import { useToast } from '../../../components/Toast';

const expenseSchema = z.object({
  amount: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Amount must be a positive number',
  }),
  description: z.string().min(1, 'Description is required'),
  category_id: z.string().min(1, 'Please select a category'),
  notes: z.string().optional(),
  tags: z.string().optional(),
  is_recurring: z.boolean().default(false),
  recurrence_interval: z.string().optional(),
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

export const AddExpenseScreen = ({ route, navigation }: any) => {
  const { theme } = useAppTheme();
  const { showToast } = useToast();
  const { currency } = useSettingsStore();
  const insets = useSafeAreaInsets();
  const expenseId = route.params?.expenseId; // If edit mode
  
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [receiptUri, setReceiptUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(expenseSchema) as any,
    defaultValues: {
      amount: '',
      description: '',
      category_id: '',
      notes: '',
      tags: '',
      is_recurring: false,
      recurrence_interval: 'monthly',
    },
  });

  const isRecurring = watch('is_recurring');

  useEffect(() => {
    const loadInit = async () => {
      try {
        const dbCats = await expenseRepository.getCategories();
        setCategories(dbCats);

        if (expenseId) {
          const expense = await expenseRepository.getExpenseById(expenseId);
          if (expense) {
            setValue('amount', expense.amount.toString());
            setValue('description', expense.description);
            setValue('category_id', expense.category_id);
            setSelectedCat(expense.category_id);
            setValue('notes', expense.notes || '');
            setValue('tags', expense.tags || '');
            setValue('is_recurring', expense.is_recurring === 1);
            setValue('recurrence_interval', expense.recurrence_interval || 'monthly');
            setReceiptUri(expense.receipt_uri || null);
          }
        } else if (dbCats.length > 0) {
          // Default to first category
          setValue('category_id', dbCats[0].id);
          setSelectedCat(dbCats[0].id);
        }
      } catch (e) {
        console.error('Failed to load add-expense initial state', e);
      }
    };
    loadInit().catch((error) => {
      console.error('Failed to initialize add expense screen', error);
    });
  }, [expenseId, setValue]);

  const onSubmit = async (data: ExpenseFormData) => {
    setSubmitting(true);
    try {
      const payload = {
        id: expenseId || `exp-${Date.now()}`,
        amount: Number(data.amount),
        currency,
        category_id: data.category_id,
        description: data.description,
        date: new Date().toISOString(),
        receipt_uri: receiptUri,
        notes: data.notes || '',
        is_recurring: data.is_recurring ? 1 : 0,
        recurrence_interval: data.is_recurring ? data.recurrence_interval : null,
        tags: data.tags || '',
      };

      if (expenseId) {
        await expenseRepository.updateExpense(payload);
        showToast({
          type: 'success',
          title: 'Expense updated',
          message: 'Ledger item saved locally.',
        });
      } else {
        await expenseRepository.addExpense(payload);
        showToast({
          type: 'success',
          title: 'Expense saved',
          message: 'Ledger item saved locally.',
        });
      }

      navigation.goBack();
    } catch (e) {
      showToast({
        type: 'error',
        title: 'Database error',
        message: 'Failed to save expense locally.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const attachReceiptMock = () => {
    Alert.alert(
      'Attach Receipt',
      'Select source to scan receipt',
      [
        { text: 'Scan Camera', onPress: () => setReceiptUri('mock-receipt-camera-capture.png') },
        { text: 'Choose Gallery', onPress: () => setReceiptUri('mock-receipt-gallery-selection.png') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-primary-dark">
      <Header
        title={expenseId ? 'Edit Ledger Item' : 'Log Expense'}
        showBack
        onBackPress={() => navigation.goBack()}
      />
      
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6 py-6">
        <View className="mb-6">
          <Controller
            control={control}
            name="amount"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={`Amount (${currency})`}
                placeholder="0.00"
                keyboardType="decimal-pad"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.amount?.message?.toString()}
                className="text-2xl font-black text-center"
              />
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Merchant / Description"
                placeholder="e.g. Acme Corp Inc"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.description?.message?.toString()}
              />
            )}
          />

          {/* Category Select Panel */}
          <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2.5">
            Select Category
          </Text>
          <View className="flex-row flex-wrap mb-4">
            {categories.map((cat) => {
              const active = selectedCat === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => {
                    setSelectedCat(cat.id);
                    setValue('category_id', cat.id);
                  }}
                  style={{
                    backgroundColor: active ? `${cat.color}20` : '#F9FAFB',
                    borderColor: active ? cat.color : '#E5E7EB',
                  }}
                  className="px-3.5 py-2 rounded-xl border flex-row items-center mr-2 mb-2"
                >
                  <View className="mr-2.5">
                    <SvgIcon name={cat.icon} size={16} color={cat.color} />
                  </View>
                  <Text
                    style={{ color: active ? cat.color : '#4B5563' }}
                    className="text-xs font-semibold"
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.category_id && (
            <Text className="text-xs text-red-500 mb-4 font-medium">
              {errors.category_id.message?.toString()}
            </Text>
          )}

          <Controller
            control={control}
            name="tags"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Tags (Comma separated)"
                placeholder="business, travel, software"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.tags?.message?.toString()}
              />
            )}
          />

          <Controller
            control={control}
            name="notes"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Transaction Notes"
                placeholder="Enter memo remarks..."
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.notes?.message?.toString()}
                multiline
                numberOfLines={3}
              />
            )}
          />

          {/* Receipt Scans */}
          <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Receipt Scan Attachment
          </Text>
          <Card onPress={attachReceiptMock} className="p-4 mb-6 flex-row items-center border-dashed">
            <View className="w-10 h-10 bg-accent/10 items-center justify-center rounded-xl mr-4">
              <SvgIcon name="receipt" size={20} color="#2563EB" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-bold text-gray-900 dark:text-white">
                {receiptUri ? 'Receipt Scanned' : 'Upload Receipt Scan'}
              </Text>
              <Text className="text-xs text-gray-500 dark:text-gray-400 mt-0.5" numberOfLines={1}>
                {receiptUri ? receiptUri : 'Capture invoice picture to attach to ledger'}
              </Text>
            </View>
            {receiptUri && (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  setReceiptUri(null);
                }}
                className="p-1 rounded-full bg-red-100"
              >
                <SvgIcon name="trash" size={16} color="#DC2626" />
              </Pressable>
            )}
          </Card>

          {/* Recurring Toggles */}
          <Card className="p-4 mb-8 flex-row items-center">
            <View className="flex-1 pr-4">
              <Text className="text-sm font-bold text-gray-900 dark:text-white">
                Recurring Expense
              </Text>
              <Text className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-4" numberOfLines={2}>
                Automatically repeat this transaction weekly/monthly
              </Text>
            </View>
            <View className="w-16 items-end justify-center">
              <Controller
                control={control}
                name="is_recurring"
                render={({ field: { onChange, value } }) => (
                  <Switch
                    value={value}
                    onValueChange={onChange}
                    trackColor={{ false: '#D1D5DB', true: '#2563EB' }}
                    thumbColor="#FFFFFF"
                  />
                )}
              />
            </View>
          </Card>

          {isRecurring && (
            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Recurrence Cycle
              </Text>
              <Controller
                control={control}
                name="recurrence_interval"
                render={({ field: { onChange, value } }) => (
                  <View className="flex-row justify-between bg-gray-100 dark:bg-surface-dark p-1 rounded-xl">
                    {['weekly', 'monthly', 'yearly'].map((cycle) => {
                      const active = value === cycle;
                      return (
                        <Pressable
                          key={cycle}
                          onPress={() => onChange(cycle)}
                          className={`flex-1 py-2 rounded-lg items-center ${active ? 'bg-white dark:bg-gray-800' : ''}`}
                        >
                          <Text className={`text-xs font-bold capitalize ${active ? 'text-accent' : 'text-gray-500'}`}>
                            {cycle}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              />
            </View>
          )}

          <View style={{ paddingBottom: Math.max(insets.bottom + 24, 48) }}>
            <Button
              label={expenseId ? 'Save Updates' : 'Add to Ledger'}
              onPress={handleSubmit(onSubmit)}
              variant="accent"
              loading={submitting}
              className="w-full mt-2"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
