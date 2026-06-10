import SQLite from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

const DATABASE_NAME = 'ApexExpense.db';

export interface ExpenseRecord {
  id: string;
  amount: number;
  currency: string;
  category_id: string;
  description: string;
  date: string;
  receipt_uri?: string | null;
  notes?: string | null;
  is_recurring: number; // 0 or 1
  recurrence_interval?: string | null; // 'daily' | 'weekly' | 'monthly' | 'yearly'
  tags?: string | null; // comma-separated tags
  sync_status: 'synced' | 'pending_create' | 'pending_update' | 'pending_delete';
  updated_at: number;
}

export interface CategoryRecord {
  id: string;
  name: string;
  icon: string; // Vector icon name
  color: string; // Hex color code
  type: 'expense' | 'income';
  sync_status: 'synced' | 'pending_create' | 'pending_update' | 'pending_delete';
  updated_at: number;
}

export interface SyncQueueRecord {
  id?: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  table_name: 'expenses' | 'categories';
  record_id: string;
  payload: string; // JSON string representation
  created_at: number;
}

export interface SyncLogRecord {
  id?: number;
  timestamp: number;
  status: 'success' | 'failure';
  message: string;
}

class Database {
  private db: any = null;

  async init(): Promise<any> {
    if (this.db) {
      return this.db;
    }

    try {
      this.db = await SQLite.openDatabase({
        name: DATABASE_NAME,
        location: 'default',
      });

      await this.createTables();
      await this.seedCategories();

      console.log('[SQLite DB] Database initialized successfully');
      return this.db;
    } catch (error) {
      console.error('[SQLite DB] Database initialization failed:', error);
      throw error;
    }
  }

  private async createTables() {
    if (!this.db) return;

    // Table creation queries
    const queries = [
      `CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        icon TEXT NOT NULL,
        color TEXT NOT NULL,
        type TEXT CHECK(type IN ('expense', 'income')) NOT NULL,
        sync_status TEXT CHECK(sync_status IN ('synced', 'pending_create', 'pending_update', 'pending_delete')) NOT NULL DEFAULT 'synced',
        updated_at INTEGER NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        amount REAL NOT NULL,
        currency TEXT NOT NULL,
        category_id TEXT NOT NULL,
        description TEXT NOT NULL,
        date TEXT NOT NULL,
        receipt_uri TEXT,
        notes TEXT,
        is_recurring INTEGER CHECK(is_recurring IN (0, 1)) NOT NULL DEFAULT 0,
        recurrence_interval TEXT,
        tags TEXT,
        sync_status TEXT CHECK(sync_status IN ('synced', 'pending_create', 'pending_update', 'pending_delete')) NOT NULL DEFAULT 'synced',
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (category_id) REFERENCES categories (id)
      );`,
      `CREATE TABLE IF NOT EXISTS sync_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        action TEXT CHECK(action IN ('CREATE', 'UPDATE', 'DELETE')) NOT NULL,
        table_name TEXT CHECK(table_name IN ('expenses', 'categories')) NOT NULL,
        record_id TEXT NOT NULL,
        payload TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS sync_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp INTEGER NOT NULL,
        status TEXT CHECK(status IN ('success', 'failure')) NOT NULL,
        message TEXT NOT NULL
      );`
    ];

    for (const query of queries) {
      await this.db.executeSql(query);
    }
  }

  private async seedCategories() {
    if (!this.db) return;

    // Check if categories exist
    const [results] = await this.db.executeSql('SELECT COUNT(*) as count FROM categories;');
    const count = results.rows.item(0).count;

    if (count > 0) {
      return; // Already seeded
    }

    console.log('[SQLite DB] Seeding default categories...');

    const defaultCategories: Omit<CategoryRecord, 'sync_status'>[] = [
      { id: 'cat-food', name: 'Food & Dining', icon: 'restaurant-outline', color: '#EF4444', type: 'expense', updated_at: Date.now() },
      { id: 'cat-transport', name: 'Transport', icon: 'car-outline', color: '#3B82F6', type: 'expense', updated_at: Date.now() },
      { id: 'cat-housing', name: 'Rent & Housing', icon: 'home-outline', color: '#10B981', type: 'expense', updated_at: Date.now() },
      { id: 'cat-entertainment', name: 'Entertainment', icon: 'game-controller-outline', color: '#8B5CF6', type: 'expense', updated_at: Date.now() },
      { id: 'cat-shopping', name: 'Shopping', icon: 'cart-outline', color: '#EC4899', type: 'expense', updated_at: Date.now() },
      { id: 'cat-utilities', name: 'Bills & Utilities', icon: 'receipt-outline', color: '#F59E0B', type: 'expense', updated_at: Date.now() },
      { id: 'cat-health', name: 'Health & Fitness', icon: 'heart-outline', color: '#06B6D4', type: 'expense', updated_at: Date.now() },
      { id: 'cat-salary', name: 'Salary', icon: 'cash-outline', color: '#10B981', type: 'income', updated_at: Date.now() },
      { id: 'cat-investment', name: 'Investments', icon: 'trending-up-outline', color: '#6366F1', type: 'income', updated_at: Date.now() },
      { id: 'cat-other', name: 'Other', icon: 'help-circle-outline', color: '#6B7280', type: 'expense', updated_at: Date.now() },
    ];

    for (const cat of defaultCategories) {
      await this.db.executeSql(
        `INSERT INTO categories (id, name, icon, color, type, sync_status, updated_at)
         VALUES (?, ?, ?, ?, ?, 'synced', ?);`,
        [cat.id, cat.name, cat.icon, cat.color, cat.type, cat.updated_at]
      );
    }
  }

  async executeQuery(query: string, params: any[] = []): Promise<any[]> {
    const db = await this.init();
    try {
      const [results] = await db.executeSql(query, params);
      const rows = [];
      for (let i = 0; i < results.rows.length; i++) {
        rows.push(results.rows.item(i));
      }
      return rows;
    } catch (error) {
      console.error(`[SQLite DB] Error executing query: ${query}`, error);
      throw error;
    }
  }

  async executeMutation(query: string, params: any[] = []): Promise<any> {
    const db = await this.init();
    try {
      const [results] = await db.executeSql(query, params);
      return results;
    } catch (error) {
      console.error(`[SQLite DB] Error executing mutation: ${query}`, error);
      throw error;
    }
  }

  // Database helper transaction structure
  async runTransaction(operations: (tx: any) => Promise<void> | void): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: any) => {
          try {
            const result = operations(tx);
            if (result && typeof result.catch === 'function') {
              result.catch(reject);
            }
          } catch (err) {
            reject(err);
          }
        },
        (error: any) => {
          console.error('[SQLite DB] Transaction failed:', error);
          reject(error);
        },
        () => {
          resolve();
        },
      );
    });
  }

  async clearAllData(): Promise<void> {
    console.log('[SQLite DB] Clearing all user data...');
    const db = await this.init();
    await this.runTransaction(async (tx) => {
      tx.executeSql('DELETE FROM expenses;');
      tx.executeSql('DELETE FROM categories;');
      tx.executeSql('DELETE FROM sync_queue;');
      tx.executeSql('DELETE FROM sync_logs;');
    });
    // Re-seed default categories after clearing
    await this.seedCategories();
    console.log('[SQLite DB] All user data cleared and categories re-seeded');
  }
}

export const db = new Database();
