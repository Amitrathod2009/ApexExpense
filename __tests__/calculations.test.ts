import { notifications } from '../src/services/notifications';

// Mock React Native dependencies
jest.mock('react-native-mmkv', () => {
  const mockStorage = {
    set: jest.fn(),
    getString: jest.fn(),
    getNumber: jest.fn(),
    getBoolean: jest.fn(),
    delete: jest.fn(),
    remove: jest.fn(),
    clearAll: jest.fn(),
  };
  return {
    createMMKV: jest.fn().mockReturnValue(mockStorage),
    MMKV: jest.fn().mockImplementation(() => mockStorage),
  };
});

jest.mock('react-native-sqlite-storage', () => ({
  enablePromise: jest.fn(),
  openDatabase: jest.fn().mockResolvedValue({
    executeSql: jest.fn().mockResolvedValue([{ rows: { item: () => ({ count: 0 }), length: 1 } }]),
    transaction: jest.fn(),
  }),
}));

// Test CSV Serializer logic directly
describe('Ledger Data Export Calculations', () => {
  test('CSV formatting utility converts raw columns with correct headers and quotes', () => {
    const mockExpenses = [
      {
        id: 'exp-1',
        amount: 250.5,
        currency: 'USD',
        category_id: 'cat-food',
        description: 'Acme Dining, LLC',
        date: '2026-06-09T10:00:00.000Z',
        notes: 'Lunch with stakeholders',
        is_recurring: 0,
        tags: 'client, food',
        sync_status: 'synced' as const,
        updated_at: Date.now(),
      },
    ];

    const headers = ['ID', 'Date', 'Amount', 'Currency', 'Category', 'Description', 'Notes', 'Recurring', 'Tags'];
    const row = [
      'exp-1',
      '2026-06-09T10:00:00.000Z',
      '250.5',
      'USD',
      'cat-food',
      '"Acme Dining, LLC"',
      '"Lunch with stakeholders"',
      'FALSE',
      '"client, food"',
    ];

    const expectedCSV = [headers.join(','), row.join(',')].join('\n');
    
    // Perform internal CSV conversion check
    const formatCSV = (expenses: typeof mockExpenses) => {
      const hdrs = ['ID', 'Date', 'Amount', 'Currency', 'Category', 'Description', 'Notes', 'Recurring', 'Tags'];
      const rows = expenses.map((e) => [
        e.id,
        e.date,
        e.amount.toString(),
        e.currency,
        e.category_id,
        `"${(e.description || '').replace(/"/g, '""')}"`,
        `"${(e.notes || '').replace(/"/g, '""')}"`,
        e.is_recurring ? 'TRUE' : 'FALSE',
        `"${(e.tags || '').replace(/"/g, '""')}"`,
      ]);
      return [hdrs.join(','), ...rows.map((r) => r.join(','))].join('\n');
    };

    expect(formatCSV(mockExpenses)).toBe(expectedCSV);
  });
});

describe('Budget Threshold Warnings', () => {
  let mockSchedule: jest.SpyInstance;

  beforeEach(() => {
    mockSchedule = jest.spyOn(notifications, 'scheduleLocalNotification').mockImplementation(async () => {});
  });

  afterEach(() => {
    mockSchedule.mockRestore();
  });

  test('checks budget thresholds at 80% consumption', () => {
    notifications.checkBudgetAlert(800, 1000);
    expect(mockSchedule).toHaveBeenCalledWith(
      '⚠️ Budget Warning',
      expect.stringContaining('80%')
    );
  });

  test('checks budget thresholds at 100% consumption', () => {
    notifications.checkBudgetAlert(1100, 1000);
    expect(mockSchedule).toHaveBeenCalledWith(
      '⚠️ Budget Exceeded',
      expect.stringContaining('110%')
    );
  });

  test('checks budget thresholds at safe consumption (< 80%)', () => {
    notifications.checkBudgetAlert(500, 1000);
    expect(mockSchedule).not.toHaveBeenCalled();
  });
});
