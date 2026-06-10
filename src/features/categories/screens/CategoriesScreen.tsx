import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { expenseRepository } from '../../expenses/data/expenseRepository';
import { CategoryRecord, db } from '../../../storage/db';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { Input } from '../../../components/Input';
import { Button } from '../../../components/Button';
import { SvgIcon } from '../../../components/SvgIcon';
import { useAppTheme } from '../../../theme/theme';
import { useToast } from '../../../components/Toast';

const AVAILABLE_COLORS = ['#EF4444', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899', '#F59E0B', '#06B6D4', '#6366F1', '#14B8A6', '#F43F5E'];
const AVAILABLE_ICONS = ['restaurant-outline', 'car-outline', 'home-outline', 'game-controller-outline', 'cart-outline', 'receipt-outline', 'heart-outline', 'cash-outline', 'trending-up-outline', 'help-circle-outline'];

export const CategoriesScreen = ({ navigation }: any) => {
  const { theme } = useAppTheme();
  const { showToast } = useToast();
  
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
  
  // Custom category form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVAILABLE_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState(AVAILABLE_ICONS[0]);

  const loadCategories = async () => {
    try {
      const dbCats = await expenseRepository.getCategories();
      setCategories(dbCats);
    } catch (e) {
      console.error('Failed to load categories list', e);
    }
  };

  useEffect(() => {
    loadCategories().catch((error) => {
      console.error('Failed to initialize categories screen', error);
    });
  }, []);

  const handleCreateCategory = async () => {
    if (!name.trim()) {
      showToast({
        type: 'error',
        title: 'Category name required',
        message: 'Add a name before saving.',
      });
      return;
    }

    try {
      const newCat: CategoryRecord = {
        id: `cat-custom-${Date.now()}`,
        name: name.trim(),
        icon: selectedIcon,
        color: selectedColor,
        type: activeTab,
        sync_status: 'pending_create',
        updated_at: Date.now(),
      };

      // Write directly to local SQL Database and Sync queue
      await db.runTransaction(async (tx) => {
        tx.executeSql(
          `INSERT INTO categories (id, name, icon, color, type, sync_status, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?);`,
          [newCat.id, newCat.name, newCat.icon, newCat.color, newCat.type, newCat.sync_status, newCat.updated_at]
        );

        tx.executeSql(
          `INSERT INTO sync_queue (action, table_name, record_id, payload, created_at)
           VALUES ('CREATE', 'categories', ?, ?, ?);`,
          [newCat.id, JSON.stringify(newCat), newCat.updated_at]
        );
      });

      showToast({
        type: 'success',
        title: 'Category created',
        message: 'Custom category saved locally.',
      });
      
      // Reset state
      setName('');
      setShowAddForm(false);
      await loadCategories();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Save failed',
        message: 'Failed to save custom category.',
      });
    }
  };

  const filteredCategories = categories.filter((c) => c.type === activeTab);

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-primary-dark">
      <Header title="Manage Categories" showBack onBackPress={() => navigation.goBack()} />

      {/* Tabs */}
      <View className="flex-row px-6 py-4">
        <Pressable
          onPress={() => setActiveTab('expense')}
          className={`flex-1 py-2 rounded-xl items-center border ${
            activeTab === 'expense'
              ? 'bg-primary dark:bg-surface border-transparent'
              : 'bg-white dark:bg-surface-dark border-gray-100 dark:border-border-dark'
          }`}
        >
          <Text className={`text-xs font-bold ${activeTab === 'expense' ? 'text-white dark:text-gray-900' : 'text-gray-500'}`}>
            Expenses
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab('income')}
          className={`flex-1 py-2 ml-3 rounded-xl items-center border ${
            activeTab === 'income'
              ? 'bg-primary dark:bg-surface border-transparent'
              : 'bg-white dark:bg-surface-dark border-gray-100 dark:border-border-dark'
          }`}
        >
          <Text className={`text-xs font-bold ${activeTab === 'income' ? 'text-white dark:text-gray-900' : 'text-gray-500'}`}>
            Income Sources
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} className="px-6">
        {/* Creator panel toggle */}
        {!showAddForm ? (
          <Button
            label="Add Custom Category"
            onPress={() => setShowAddForm(true)}
            variant="outline"
            className="w-full mb-6 border-dashed"
            icon={<SvgIcon name="plus" size={18} color={theme.text} />}
          />
        ) : (
          <Card className="p-5 mb-6 border border-accent/25">
            <Text className="text-base font-bold text-gray-900 dark:text-white mb-4">
              New Custom Category
            </Text>

            <Input
              label="Category Name"
              placeholder="e.g. Subscriptions"
              value={name}
              onChangeText={setName}
            />

            {/* Colors picker list */}
            <Text className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">Select Badge Color</Text>
            <View className="flex-row flex-wrap mb-4">
              {AVAILABLE_COLORS.map((color) => {
                const active = selectedColor === color;
                return (
                  <Pressable
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    style={{ backgroundColor: color }}
                    className={`w-8 h-8 rounded-full mr-2.5 mb-2.5 items-center justify-center border-2 ${
                      active ? 'border-gray-900 dark:border-whiteScale' : 'border-transparent'
                    }`}
                  >
                    {active && <SvgIcon name="check" size={14} color="#FFFFFF" />}
                  </Pressable>
                );
              })}
            </View>

            {/* Icons picker list */}
            <Text className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">Select Icon</Text>
            <View className="flex-row flex-wrap mb-6">
              {AVAILABLE_ICONS.map((icon) => {
                const active = selectedIcon === icon;
                return (
                  <Pressable
                    key={icon}
                    onPress={() => setSelectedIcon(icon)}
                    style={{ backgroundColor: active ? `${selectedColor}15` : '#F9FAFB' }}
                    className={`w-10 h-10 rounded-xl mr-2.5 mb-2.5 border items-center justify-center ${
                      active ? 'border-accent' : 'border-gray-100'
                    }`}
                  >
                    <SvgIcon name={icon} size={20} color={active ? selectedColor : '#6B7280'} />
                  </Pressable>
                );
              })}
            </View>

            <View className="flex-row justify-between">
              <Button
                label="Cancel"
                onPress={() => setShowAddForm(false)}
                variant="ghost"
                className="flex-1 mr-2"
              />
              <Button
                label="Save Category"
                onPress={handleCreateCategory}
                variant="accent"
                className="flex-1 ml-2"
              />
            </View>
          </Card>
        )}

        {/* Existing Categories List */}
        <Text className="text-base font-bold text-gray-900 dark:text-white mb-3">
          Available Categories
        </Text>
        <Card className="p-4">
          {filteredCategories.map((cat) => (
            <View key={cat.id} className="flex-row items-center justify-between py-3 border-b border-gray-100 dark:border-border-dark last:border-b-0">
              <View className="flex-row items-center">
                <View
                  style={{ backgroundColor: `${cat.color}15` }}
                  className="w-10 h-10 rounded-xl items-center justify-center mr-4"
                >
                  <SvgIcon name={cat.icon} size={18} color={cat.color} />
                </View>
                <Text className="text-base font-bold text-gray-800 dark:text-gray-200">
                  {cat.name}
                </Text>
              </View>
              <View className="flex-row items-center">
                {cat.sync_status !== 'synced' && (
                  <View className="mr-3 bg-amber-50 px-2 py-0.5 rounded-md">
                    <Text className="text-[10px] text-amber-500 font-bold uppercase">Pending Sync</Text>
                  </View>
                )}
                <View style={{ backgroundColor: cat.color }} className="w-4 h-4 rounded-full" />
              </View>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};
