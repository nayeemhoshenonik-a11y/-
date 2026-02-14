
const DB_NAME = 'BaharatBusinessDB';
const DB_VERSION = 1;

export interface DBStore {
  products: any[];
  sales: any[];
  transactions: any[];
  customers: any[];
}

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('appData')) {
        db.createObjectStore('appData');
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const saveData = async (key: keyof DBStore, data: any) => {
  const db = await initDB();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(['appData'], 'readwrite');
    const store = transaction.objectStore('appData');
    const request = store.put(data, key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const loadData = async <T>(key: keyof DBStore): Promise<T | null> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['appData'], 'readonly');
    const store = transaction.objectStore('appData');
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
};

export const clearAllData = async () => {
  const db = await initDB();
  const transaction = db.transaction(['appData'], 'readwrite');
  transaction.objectStore('appData').clear();
};
