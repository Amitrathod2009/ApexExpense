import { db, ExpenseRecord, CategoryRecord } from '../../../storage/db';

export const expenseRepository = {
  getExpenses: async (filters?: {
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    tag?: string;
    searchQuery?: string;
  }): Promise<ExpenseRecord[]> => {
    let query = 'SELECT * FROM expenses WHERE 1=1';
    const params: any[] = [];

    if (filters?.startDate) {
      query += ' AND date >= ?';
      params.push(filters.startDate);
    }
    if (filters?.endDate) {
      query += ' AND date <= ?';
      params.push(filters.endDate);
    }
    if (filters?.categoryId) {
      query += ' AND category_id = ?';
      params.push(filters.categoryId);
    }
    if (filters?.tag) {
      query += ' AND tags LIKE ?';
      params.push(`%${filters.tag}%`);
    }
    if (filters?.searchQuery) {
      query += ' AND (description LIKE ? OR notes LIKE ?)';
      params.push(`%${filters.searchQuery}%`, `%${filters.searchQuery}%`);
    }

    query += ' ORDER BY date DESC;';
    return (await db.executeQuery(query, params)) as ExpenseRecord[];
  },

  getExpenseById: async (id: string): Promise<ExpenseRecord | null> => {
    const results = await db.executeQuery('SELECT * FROM expenses WHERE id = ? LIMIT 1;', [id]);
    return (results[0] as ExpenseRecord) || null;
  },

  getCategories: async (): Promise<CategoryRecord[]> => {
    return (await db.executeQuery('SELECT * FROM categories ORDER BY name ASC;')) as CategoryRecord[];
  },

  addExpense: async (expense: Omit<ExpenseRecord, 'sync_status' | 'updated_at'>): Promise<void> => {
    const updated_at = Date.now();
    const sync_status = 'pending_create';
    
    await db.runTransaction(async (tx) => {
      // 1. Insert into SQLite local database
      tx.executeSql(
        `INSERT INTO expenses (id, amount, currency, category_id, description, date, receipt_uri, notes, is_recurring, recurrence_interval, tags, sync_status, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          expense.id,
          expense.amount,
          expense.currency,
          expense.category_id,
          expense.description,
          expense.date,
          expense.receipt_uri || null,
          expense.notes || null,
          expense.is_recurring,
          expense.recurrence_interval || null,
          expense.tags || null,
          sync_status,
          updated_at,
        ]
      );

      // 2. Enqueue in offline sync queue
      const payload = JSON.stringify({ ...expense, sync_status, updated_at });
      tx.executeSql(
        `INSERT INTO sync_queue (action, table_name, record_id, payload, created_at)
         VALUES ('CREATE', 'expenses', ?, ?, ?);`,
        [expense.id, payload, updated_at]
      );
    });
  },

  updateExpense: async (expense: Omit<ExpenseRecord, 'sync_status' | 'updated_at'>): Promise<void> => {
    const updated_at = Date.now();
    const sync_status = 'pending_update';

    await db.runTransaction(async (tx) => {
      // 1. Update local DB record
      tx.executeSql(
        `UPDATE expenses
         SET amount = ?, currency = ?, category_id = ?, description = ?, date = ?, receipt_uri = ?, notes = ?, is_recurring = ?, recurrence_interval = ?, tags = ?, sync_status = ?, updated_at = ?
         WHERE id = ?;`,
        [
          expense.amount,
          expense.currency,
          expense.category_id,
          expense.description,
          expense.date,
          expense.receipt_uri || null,
          expense.notes || null,
          expense.is_recurring,
          expense.recurrence_interval || null,
          expense.tags || null,
          sync_status,
          updated_at,
          expense.id,
        ]
      );

      // 2. Add or update sync queue entry
      // Remove any pending creation or updates for the same ID to prevent duplication
      tx.executeSql("DELETE FROM sync_queue WHERE record_id = ? AND table_name = 'expenses' AND action = 'UPDATE';", [expense.id]);

      const payload = JSON.stringify({ ...expense, sync_status, updated_at });
      tx.executeSql(
        `INSERT INTO sync_queue (action, table_name, record_id, payload, created_at)
         VALUES ('UPDATE', 'expenses', ?, ?, ?);`,
        [expense.id, payload, updated_at]
      );
    });
  },

  deleteExpense: async (id: string): Promise<void> => {
    const updated_at = Date.now();
    
    await db.runTransaction(async (tx) => {
      // 1. Delete local record or mark as pending deletion for servers
      tx.executeSql('DELETE FROM expenses WHERE id = ?;', [id]);

      // 2. Remove previous queue tasks for same record
      tx.executeSql("DELETE FROM sync_queue WHERE record_id = ? AND table_name = 'expenses';", [id]);

      // 3. Enqueue DELETE command for sync
      tx.executeSql(
        `INSERT INTO sync_queue (action, table_name, record_id, payload, created_at)
         VALUES ('DELETE', 'expenses', ?, '{}', ?);`,
        [id, updated_at]
      );
    });
  },

  getSyncQueueCount: async (): Promise<number> => {
    const results = await db.executeQuery('SELECT COUNT(*) as count FROM sync_queue;');
    return results[0]?.count || 0;
  },
};
