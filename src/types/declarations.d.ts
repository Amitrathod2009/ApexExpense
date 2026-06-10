declare module 'react-native-sqlite-storage' {
  export interface SQLiteDatabase {
    executeSql(statement: string, params?: any[]): Promise<[ResultSet]>;
    transaction(
      callback: (tx: Transaction) => void,
      errorCallback?: (error: any) => void,
      successCallback?: () => void
    ): void;
  }

  export interface ResultSet {
    insertId: number;
    rowsAffected: number;
    rows: {
      length: number;
      item(index: number): any;
    };
  }

  export interface Transaction {
    executeSql(
      statement: string,
      params?: any[],
      successCallback?: (tx: Transaction, results: ResultSet) => void,
      errorCallback?: (tx: Transaction, error: any) => void
    ): void;
  }

  export function openDatabase(
    params: {
      name: string;
      location?: string;
      createFromLocation?: string;
    },
    success?: () => void,
    error?: (err: any) => void
  ): Promise<SQLiteDatabase>;

  export function enablePromise(val: boolean): void;

  const SQLite: {
    openDatabase: typeof openDatabase;
    enablePromise: typeof enablePromise;
  };

  export default SQLite;
}
