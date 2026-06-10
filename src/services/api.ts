import { ExpenseRecord, CategoryRecord } from '../storage/db';

export interface SyncPayload {
  lastSyncTimestamp: number;
  changes: {
    expenses: {
      created: ExpenseRecord[];
      updated: ExpenseRecord[];
      deleted: string[];
    };
    categories: {
      created: CategoryRecord[];
      updated: CategoryRecord[];
      deleted: string[];
    };
  };
}

export interface SyncResponse {
  success: boolean;
  timestamp: number;
  changes: {
    expenses: {
      created: ExpenseRecord[];
      updated: ExpenseRecord[];
      deleted: string[];
    };
    categories: {
      created: CategoryRecord[];
      updated: CategoryRecord[];
      deleted: string[];
    };
  };
}

// Simulated cloud database
let mockServerExpenses: ExpenseRecord[] = [];
let mockServerCategories: CategoryRecord[] = [];
const mockUsers = new Map<string, { id: string; email: string; name: string; password: string }>();
let isNetworkAvailable = true;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(() => resolve(), ms));

export const api = {
  setNetworkStatus: (available: boolean) => {
    isNetworkAvailable = available;
  },

  getNetworkStatus: () => {
    return isNetworkAvailable;
  },

  login: async (email: string, password: string) => {
    console.log('[API LOGIN] Attempting login for email:', email);
    console.log('[API LOGIN] Provided password:', password);
    await sleep(1000);
    if (!isNetworkAvailable) throw new Error('Network unavailable');

    if (!email || password.length < 6) {
      console.log('[API LOGIN] Failed: email or password too short');
      throw new Error('Enter a valid email and at least 6 password characters.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    console.log('[API LOGIN] Normalized email:', normalizedEmail);
    const existingUser = mockUsers.get(normalizedEmail);
    console.log('[API LOGIN] Existing user found:', !!existingUser, existingUser);
    
    if (!existingUser) {
      console.log('[API LOGIN] No user found for email');
      throw new Error('No account found. Please sign up first.');
    }

    // Check password
    console.log('[API LOGIN] Checking password...');
    console.log('[API LOGIN] Stored password:', existingUser.password);
    console.log('[API LOGIN] Provided password matches stored:', existingUser.password === password);
    if (existingUser.password !== password) {
      console.log('[API LOGIN] Password mismatch');
      throw new Error('Incorrect password. Please try again.');
    }
    console.log('[API LOGIN] Password correct');
    return {
      token: 'mock-jwt-token-xyz',
      user: { id: existingUser.id, email: existingUser.email, name: existingUser.name },
    };
  },

  signup: async (email: string, name: string, password: string) => {
    console.log('[API SIGNUP] Attempting signup for email:', email, 'name:', name, 'password:', password);
    await sleep(1000);
    if (!isNetworkAvailable) throw new Error('Network unavailable');

    const normalizedEmail = email.trim().toLowerCase();
    const user = {
      id: `usr-${normalizedEmail}`,
      email: normalizedEmail,
      name: name || normalizedEmail.split('@')[0] || 'Apex User',
      password,
    };

    mockUsers.set(normalizedEmail, user);
    console.log('[API SIGNUP] New user stored, mockUsers now has', mockUsers.size, 'users, stored user:', user);

    return {
      token: 'mock-jwt-token-xyz',
      user: { id: user.id, email: user.email, name: user.name },
    };
  },

  // Primary offline-first sync endpoint
  sync: async (payload: SyncPayload): Promise<SyncResponse> => {
    await sleep(1500); // Simulate network roundtrip
    if (!isNetworkAvailable) {
      throw new Error('Sync failed: Network is offline');
    }

    const serverTimestamp = Date.now();

    // 1. Process client uploads (Created / Updated / Deleted)
    const clientExpenses = payload.changes.expenses;
    
    // Process Deleted
    if (clientExpenses.deleted.length > 0) {
      mockServerExpenses = mockServerExpenses.filter(
        (e) => !clientExpenses.deleted.includes(e.id)
      );
    }
    
    // Process Created & Updated
    // Simple mock server database upsert
    [...clientExpenses.created, ...clientExpenses.updated].forEach((clientExpense) => {
      const index = mockServerExpenses.findIndex((e) => e.id === clientExpense.id);
      const serverRecord = { ...clientExpense, sync_status: 'synced' as const, updated_at: serverTimestamp };
      if (index >= 0) {
        mockServerExpenses[index] = serverRecord;
      } else {
        mockServerExpenses.push(serverRecord);
      }
    });

    // Same for categories
    const clientCategories = payload.changes.categories;
    if (clientCategories.deleted.length > 0) {
      mockServerCategories = mockServerCategories.filter(
        (c) => !clientCategories.deleted.includes(c.id)
      );
    }
    [...clientCategories.created, ...clientCategories.updated].forEach((clientCat) => {
      const index = mockServerCategories.findIndex((c) => c.id === clientCat.id);
      const serverRecord = { ...clientCat, sync_status: 'synced' as const, updated_at: serverTimestamp };
      if (index >= 0) {
        mockServerCategories[index] = serverRecord;
      } else {
        mockServerCategories.push(serverRecord);
      }
    });

    // 2. Fetch server changes since lastSyncTimestamp
    const lastSync = payload.lastSyncTimestamp;
    
    const serverCreatedExpenses = mockServerExpenses.filter(
      (e) => e.updated_at > lastSync && !payload.changes.expenses.created.map((c) => c.id).includes(e.id)
    );
    // Since we don't have separate deleted tables, we assume deletions are client-driven in mock
    
    const serverCreatedCategories = mockServerCategories.filter(
      (c) => c.updated_at > lastSync && !payload.changes.categories.created.map((cl) => cl.id).includes(c.id)
    );

    return {
      success: true,
      timestamp: serverTimestamp,
      changes: {
        expenses: {
          created: serverCreatedExpenses,
          updated: [],
          deleted: [],
        },
        categories: {
          created: serverCreatedCategories,
          updated: [],
          deleted: [],
        },
      },
    };
  },
};
