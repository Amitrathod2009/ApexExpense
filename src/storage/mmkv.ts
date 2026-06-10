import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV({
  id: 'apex-expense-storage',
  encryptionKey: 'apex_secret_key_encryption', // Simple key-value store encryption key
});

export const StorageKeys = {
  AUTH_TOKEN: 'auth_token',
  USER_PROFILE: 'user_profile',
  BIOMETRIC_USER_PROFILE: 'biometric_user_profile',
  IS_BIOMETRICS_ENABLED: 'is_biometrics_enabled',
  APP_THEME: 'app_theme', // 'light' | 'dark' | 'system'
  SELECTED_CURRENCY: 'selected_currency',
  LAST_SYNC_TIME: 'last_sync_time',
};

export const kvStorage = {
  setString: (key: string, value: string) => {
    storage.set(key, value);
  },
  getString: (key: string): string | undefined => {
    return storage.getString(key);
  },
  setNumber: (key: string, value: number) => {
    storage.set(key, value);
  },
  getNumber: (key: string): number | undefined => {
    return storage.getNumber(key);
  },
  setBoolean: (key: string, value: boolean) => {
    storage.set(key, value);
  },
  getBoolean: (key: string): boolean | undefined => {
    return storage.getBoolean(key);
  },
  delete: (key: string) => {
    storage.remove(key);
  },
  clearAll: () => {
    storage.clearAll();
  },
};
