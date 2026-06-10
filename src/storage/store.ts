import { create } from 'zustand';
import { kvStorage, StorageKeys } from './mmkv';
import { api, SyncPayload } from '../services/api';
import { db, SyncLogRecord, ExpenseRecord, CategoryRecord } from './db';

// --- AUTH STORE ---
interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  biometricsEnabled: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  setBiometricsEnabled: (enabled: boolean) => void;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  biometricsEnabled: false,
  isLoading: true,
  isAuthenticated: false,
  login: (token, user) => {
    kvStorage.setString(StorageKeys.AUTH_TOKEN, token);
    kvStorage.setString(StorageKeys.USER_PROFILE, JSON.stringify(user));
    if (get().biometricsEnabled) {
      kvStorage.setString(StorageKeys.BIOMETRIC_USER_PROFILE, JSON.stringify(user));
    }
    set({ token, user, isAuthenticated: true });
  },
  logout: async () => {
    console.log('[AuthStore] Logging out - clearing all data');
    
    // Clear auth data
    kvStorage.delete(StorageKeys.AUTH_TOKEN);
    kvStorage.delete(StorageKeys.USER_PROFILE);
    
    // Clear sync data
    kvStorage.delete(StorageKeys.LAST_SYNC_TIME);
    
    // Clear settings (reset to defaults)
    kvStorage.delete(StorageKeys.APP_THEME);
    kvStorage.delete(StorageKeys.SELECTED_CURRENCY);
    kvStorage.delete('budget_limit');
    
    // Clear local database
    await db.clearAllData();
    
    // Reset stores
    set({ token: null, user: null, isAuthenticated: false });
    
    // Reset settings store
    useSettingsStore.getState().initializeSettings();
    
    console.log('[AuthStore] Logout complete');
  },
  setBiometricsEnabled: (enabled) => {
    kvStorage.setBoolean(StorageKeys.IS_BIOMETRICS_ENABLED, enabled);
    if (enabled && get().user) {
      kvStorage.setString(StorageKeys.BIOMETRIC_USER_PROFILE, JSON.stringify(get().user));
    }
    if (!enabled) {
      kvStorage.delete(StorageKeys.BIOMETRIC_USER_PROFILE);
    }
    set({ biometricsEnabled: enabled });
  },
  initializeAuth: () => {
    const token = kvStorage.getString(StorageKeys.AUTH_TOKEN) || null;
    const userStr = kvStorage.getString(StorageKeys.USER_PROFILE);
    const biometricsEnabled = kvStorage.getBoolean(StorageKeys.IS_BIOMETRICS_ENABLED) || false;
    let user: User | null = null;
    
    if (userStr) {
      try {
        user = JSON.parse(userStr);
      } catch (e) {
        console.error('Failed to parse user profile', e);
      }
    }
    
    set({ token, user, biometricsEnabled, isLoading: false });
  },
}));

// --- SETTINGS STORE ---
interface SettingsState {
  theme: 'light' | 'dark' | 'system';
  currency: string;
  budgetLimit: number;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setCurrency: (currency: string) => void;
  setBudgetLimit: (limit: number) => void;
  initializeSettings: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  theme: 'system',
  currency: 'INR',
  budgetLimit: 50000,
  setTheme: (theme) => {
    kvStorage.setString(StorageKeys.APP_THEME, theme);
    set({ theme });
  },
  setCurrency: (currency) => {
    kvStorage.setString(StorageKeys.SELECTED_CURRENCY, currency);
    set({ currency });
  },
  setBudgetLimit: (limit) => {
    kvStorage.setNumber('budget_limit', limit);
    set({ budgetLimit: limit });
  },
  initializeSettings: () => {
    const theme = (kvStorage.getString(StorageKeys.APP_THEME) || 'system') as any;
    const storedCurrency = kvStorage.getString(StorageKeys.SELECTED_CURRENCY);
    const currency = storedCurrency === 'INR' ? storedCurrency : 'INR';
    if (storedCurrency !== 'INR') {
      kvStorage.setString(StorageKeys.SELECTED_CURRENCY, 'INR');
    }
    const budgetLimit = kvStorage.getNumber('budget_limit') ?? 50000;
    set({ theme, currency, budgetLimit });
  },
}));

// --- SYNC STORE ---
interface SyncState {
  isSyncing: boolean;
  lastSyncTime: number;
  syncLogs: SyncLogRecord[];
  isOnline: boolean;
  setOnline: (online: boolean) => void;
  addLog: (status: 'success' | 'failure', message: string) => Promise<void>;
  fetchLogs: () => Promise<void>;
  performSync: () => Promise<boolean>;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  isSyncing: false,
  lastSyncTime: 0,
  syncLogs: [],
  isOnline: true,
  setOnline: (online) => {
    api.setNetworkStatus(online);
    set({ isOnline: online });
  },
  addLog: async (status, message) => {
    const timestamp = Date.now();
    await db.executeMutation(
      'INSERT INTO sync_logs (timestamp, status, message) VALUES (?, ?, ?);',
      [timestamp, status, message]
    );
    await get().fetchLogs();
  },
  fetchLogs: async () => {
    const logs = await db.executeQuery('SELECT * FROM sync_logs ORDER BY timestamp DESC LIMIT 30;');
    set({ syncLogs: logs });
  },
  performSync: async () => {
    if (get().isSyncing) return false;
    
    // Check if network online
    if (!api.getNetworkStatus()) {
      await get().addLog('failure', 'Sync skipped: Device is offline');
      return false;
    }

    set({ isSyncing: true });
    await get().addLog('success', 'Sync started');

    try {
      // 1. Retrieve all items from sync_queue
      const queueItems = await db.executeQuery('SELECT * FROM sync_queue ORDER BY created_at ASC;');
      
      const expensesCreated: ExpenseRecord[] = [];
      const expensesUpdated: ExpenseRecord[] = [];
      const expensesDeleted: string[] = [];

      const categoriesCreated: CategoryRecord[] = [];
      const categoriesUpdated: CategoryRecord[] = [];
      const categoriesDeleted: string[] = [];

      // Organize queue changes
      for (const item of queueItems) {
        const payloadObj = JSON.parse(item.payload);
        if (item.table_name === 'expenses') {
          if (item.action === 'CREATE') expensesCreated.push(payloadObj);
          else if (item.action === 'UPDATE') expensesUpdated.push(payloadObj);
          else if (item.action === 'DELETE') expensesDeleted.push(item.record_id);
        } else if (item.table_name === 'categories') {
          if (item.action === 'CREATE') categoriesCreated.push(payloadObj);
          else if (item.action === 'UPDATE') categoriesUpdated.push(payloadObj);
          else if (item.action === 'DELETE') categoriesDeleted.push(item.record_id);
        }
      }

      const lastSyncTimestamp = kvStorage.getNumber(StorageKeys.LAST_SYNC_TIME) || 0;

      const syncPayload: SyncPayload = {
        lastSyncTimestamp,
        changes: {
          expenses: {
            created: expensesCreated,
            updated: expensesUpdated,
            deleted: expensesDeleted,
          },
          categories: {
            created: categoriesCreated,
            updated: categoriesUpdated,
            deleted: categoriesDeleted,
          },
        },
      };

      // 2. Call API Sync endpoint
      const response = await api.sync(syncPayload);

      if (response.success) {
        // 3. Sync succeeded - Process response changes (if server had new entries)
        const serverExpenses = response.changes.expenses.created;
        const serverCategories = response.changes.categories.created;

        await db.runTransaction(async (tx) => {
          // Write incoming server categories
          for (const cat of serverCategories) {
            tx.executeSql(
              `INSERT OR REPLACE INTO categories (id, name, icon, color, type, sync_status, updated_at)
               VALUES (?, ?, ?, ?, ?, 'synced', ?);`,
              [cat.id, cat.name, cat.icon, cat.color, cat.type, cat.updated_at]
            );
          }

          // Write incoming server expenses
          for (const exp of serverExpenses) {
            tx.executeSql(
              `INSERT OR REPLACE INTO expenses (id, amount, currency, category_id, description, date, receipt_uri, notes, is_recurring, recurrence_interval, tags, sync_status, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?);`,
              [
                exp.id,
                exp.amount,
                exp.currency,
                exp.category_id,
                exp.description,
                exp.date,
                exp.receipt_uri || null,
                exp.notes || null,
                exp.is_recurring,
                exp.recurrence_interval || null,
                exp.tags || null,
                exp.updated_at,
              ]
            );
          }

          // Clear successfully synced items from queue
          tx.executeSql('DELETE FROM sync_queue;');
          
          // Mark all local items as synced
          tx.executeSql("UPDATE expenses SET sync_status = 'synced';");
          tx.executeSql("UPDATE categories SET sync_status = 'synced';");
        });

        // Update last sync time
        kvStorage.setNumber(StorageKeys.LAST_SYNC_TIME, response.timestamp);
        set({ lastSyncTime: response.timestamp });
        await get().addLog('success', `Sync completed successfully. Synced ${queueItems.length} local edits.`);
        set({ isSyncing: false });
        return true;
      } else {
        throw new Error('API Sync returned failure');
      }
    } catch (error: any) {
      console.error('[SyncStore] Sync failed:', error);
      await get().addLog('failure', `Sync failed: ${error.message || 'Unknown network error'}`);
      set({ isSyncing: false });
      return false;
    }
  },
}));
