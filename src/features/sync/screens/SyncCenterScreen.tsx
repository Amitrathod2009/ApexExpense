import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useSyncStore } from '../../../storage/store';
import { db } from '../../../storage/db';
import { Header } from '../../../components/Header';
import { Card } from '../../../components/Card';
import { Button } from '../../../components/Button';
import { SvgIcon } from '../../../components/SvgIcon';
import { useAppTheme } from '../../../theme/theme';
import { useToast } from '../../../components/Toast';

export const SyncCenterScreen = () => {
  const { theme } = useAppTheme();
  const { showToast } = useToast();
  const {
    isSyncing,
    lastSyncTime,
    syncLogs,
    isOnline,
    setOnline,
    performSync,
    fetchLogs,
  } = useSyncStore();

  const [queueCount, setQueueCount] = useState(0);
  const [queueItems, setQueueItems] = useState<any[]>([]);

  const loadQueueDetails = async () => {
    try {
      const countResult = await db.executeQuery('SELECT COUNT(*) as count FROM sync_queue;');
      setQueueCount(countResult[0]?.count || 0);

      const items = await db.executeQuery('SELECT * FROM sync_queue ORDER BY created_at DESC LIMIT 10;');
      setQueueItems(items);
    } catch (e) {
      console.error('Failed to load sync queue count', e);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchLogs().catch((error) => {
        console.error('Failed to load sync logs', error);
      });
      loadQueueDetails().catch((error) => {
        console.error('Failed to load sync queue details', error);
      });
    }, [fetchLogs])
  );

  const handleSyncNow = async () => {
    try {
      const success = await performSync();
      if (success) {
        showToast({
          type: 'success',
          title: 'Sync complete',
          message: 'All local modifications synced.',
        });
      } else {
        showToast({
          type: 'error',
          title: 'Sync skipped or failed',
          message: 'Check network connectivity or sync logs.',
        });
      }
      await loadQueueDetails();
    } catch (error) {
      console.error('Sync action failed', error);
      showToast({
        type: 'error',
        title: 'Sync failed',
        message: 'Something went wrong while syncing.',
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-primary-dark">
      <Header title="Sync & Offline Status" />

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} className="px-6 py-6">
        {/* Connection status card */}
        <Card className="p-5 mb-6 flex-row items-center">
          <View className="flex-row items-center flex-1 min-w-0 pr-3">
            <View className={`w-10 h-10 rounded-xl items-center justify-center mr-4 ${isOnline ? 'bg-green-100' : 'bg-red-100'}`}>
              <SvgIcon name="database" size={20} color={isOnline ? '#10B981' : '#EF4444'} />
            </View>
            <View className="flex-1 min-w-0">
              <Text className="text-sm font-bold text-gray-900 dark:text-white" numberOfLines={1}>
                Network connection
              </Text>
              <Text className={`text-xs font-semibold mt-0.5 ${isOnline ? 'text-green-600' : 'text-red-500'}`} numberOfLines={1}>
                {isOnline ? 'Cloud Sync Online' : 'Local Offline Mode Active'}
              </Text>
            </View>
          </View>
          
          {/* Simulated Offline Toggle */}
          <View className="flex-row items-center shrink-0">
            <Text className="text-[10px] text-gray-400 font-bold uppercase mr-2" numberOfLines={2}>
              Simulate{'\n'}Offline
            </Text>
            <Switch
              value={!isOnline}
              onValueChange={(val) => setOnline(!val)}
              trackColor={{ false: '#D1D5DB', true: '#EF4444' }}
              thumbColor="#c0a8a8ff"
            />
          </View>
        </Card>

        {/* Sync Summary Card */}
        <Card className="p-6 mb-6">
          <View className="flex-row mb-4">
            <View className="flex-1 min-w-0 pr-3">
              <Text className="text-[10px] font-bold text-gray-400 uppercase mb-0.5" numberOfLines={2}>
                Last Successful Sync
              </Text>
              <Text className="text-base font-bold text-gray-900 dark:text-white">
                {lastSyncTime > 0 ? new Date(lastSyncTime).toLocaleTimeString() : 'Never'}
              </Text>
            </View>
            <View className="flex-1 min-w-0 items-end pl-3">
              <Text className="text-[10px] font-bold text-gray-400 uppercase mb-0.5 text-right" numberOfLines={2}>
                Local Queue Size
              </Text>
              <Text className="text-base font-extrabold text-accent dark:text-accent-light">
                {queueCount} Items
              </Text>
            </View>
          </View>

          <Button
            label={isSyncing ? 'Synchronizing...' : 'Force Sync Data'}
            onPress={handleSyncNow}
            variant="accent"
            loading={isSyncing}
            className="w-full"
            icon={<SvgIcon name="sync" size={20} color="#FFFFFF" />}
          />
        </Card>

        {/* Sync Queue Item Details */}
        {queueCount > 0 && (
          <View className="mb-6">
            <Text className="text-base font-bold text-gray-900 dark:text-white mb-3">
              Unsynced Operations Queue
            </Text>
            <Card className="p-4">
              {queueItems.map((item) => {
                let desc = `Record ID: ${item.record_id}`;
                try {
                  const payload = JSON.parse(item.payload);
                  if (payload.description) desc = `${payload.description} ($${payload.amount})`;
                  else if (payload.name) desc = `Category: ${payload.name}`;
                } catch(e) {}
                
                return (
                  <View key={item.id} className="flex-row justify-between items-center py-2.5 border-b border-gray-100 dark:border-border-dark last:border-b-0">
                    <View className="flex-1 mr-2">
                      <Text className="text-xs font-bold text-gray-800 dark:text-gray-200" numberOfLines={1}>
                        {desc}
                      </Text>
                      <Text className="text-[10px] text-gray-400 font-semibold uppercase mt-0.5">
                        Table: {item.table_name}
                      </Text>
                    </View>
                    <View className="bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                      <Text className="text-[9px] text-amber-500 font-bold uppercase">{item.action}</Text>
                    </View>
                  </View>
                );
              })}
            </Card>
          </View>
        )}

        {/* Sync Logs list */}
        <Text className="text-base font-bold text-gray-900 dark:text-white mb-3">
          Synchronization Audit Logs
        </Text>
        <Card className="p-4">
          {syncLogs.length > 0 ? (
            syncLogs.map((log) => (
              <View key={log.id} className="flex-row items-start py-3 border-b border-gray-100 dark:border-border-dark last:border-b-0">
                <View className={`w-6 h-6 rounded-full items-center justify-center mr-3 mt-0.5 ${
                  log.status === 'success' ? 'bg-green-50' : 'bg-red-50'
                }`}>
                  <SvgIcon
                    name={log.status === 'success' ? 'check' : 'database'}
                    size={14}
                    color={log.status === 'success' ? '#10B981' : '#EF4444'}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    {log.message}
                  </Text>
                  <Text className="text-[10px] text-gray-400 font-medium mt-0.5">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View className="py-6 items-center">
              <Text className="text-gray-400 text-xs">No synchronization audits recorded.</Text>
            </View>
          )}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};
