/**
 * IndexedDB Wrapper
 * Local veri saklama için - Firebase limitlerini aşmamak için
 */

const DB_NAME = 'CicekKuryeDB';
const DB_VERSION = 5; // Version artırıldı - payment stores için

// Store names
export const STORES = {
  ORDERS: 'orders',
  BIDS: 'bids',
  PRODUCTS: 'products',
  NOTIFICATIONS: 'notifications',
  MESSAGES: 'messages',
  CONVERSATIONS: 'conversations',
  STATS: 'stats',
  REVIEWS: 'reviews',
  PAYMENTS: 'payments',
  TRANSACTIONS: 'transactions',
  PAYMENT_CARDS: 'payment_cards',
  CACHE: 'cache',
} as const;

let db: IDBDatabase | null = null;

/**
 * Initialize IndexedDB
 */
export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;

      // Orders store
      if (!database.objectStoreNames.contains(STORES.ORDERS)) {
        const ordersStore = database.createObjectStore(STORES.ORDERS, { keyPath: 'id' });
        ordersStore.createIndex('id', 'id', { unique: true }); // ID index ekle
        ordersStore.createIndex('floweristId', 'floweristId', { unique: false });
        ordersStore.createIndex('courierId', 'courierId', { unique: false });
        ordersStore.createIndex('status', 'status', { unique: false });
        ordersStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // Bids store
      if (!database.objectStoreNames.contains(STORES.BIDS)) {
        const bidsStore = database.createObjectStore(STORES.BIDS, { keyPath: 'id' });
        bidsStore.createIndex('id', 'id', { unique: true });
        bidsStore.createIndex('orderId', 'orderId', { unique: false });
        bidsStore.createIndex('courierId', 'courierId', { unique: false });
      }

      // Products store
      if (!database.objectStoreNames.contains(STORES.PRODUCTS)) {
        const productsStore = database.createObjectStore(STORES.PRODUCTS, { keyPath: 'id' });
        productsStore.createIndex('floweristId', 'floweristId', { unique: false });
        productsStore.createIndex('status', 'status', { unique: false });
      }

      // Notifications store
      if (!database.objectStoreNames.contains(STORES.NOTIFICATIONS)) {
        const notificationsStore = database.createObjectStore(STORES.NOTIFICATIONS, { keyPath: 'id' });
        notificationsStore.createIndex('id', 'id', { unique: true });
        notificationsStore.createIndex('userId', 'userId', { unique: false });
        notificationsStore.createIndex('isRead', 'isRead', { unique: false });
        notificationsStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // Messages store
      if (!database.objectStoreNames.contains(STORES.MESSAGES)) {
        const messagesStore = database.createObjectStore(STORES.MESSAGES, { keyPath: 'id' });
        messagesStore.createIndex('id', 'id', { unique: true });
        messagesStore.createIndex('conversationId', 'conversationId', { unique: false });
        messagesStore.createIndex('senderId', 'senderId', { unique: false });
        messagesStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // Conversations store
      if (!database.objectStoreNames.contains(STORES.CONVERSATIONS)) {
        const conversationsStore = database.createObjectStore(STORES.CONVERSATIONS, { keyPath: 'id' });
        conversationsStore.createIndex('id', 'id', { unique: true });
        conversationsStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // Stats store (for reports and analytics)
      if (!database.objectStoreNames.contains(STORES.STATS)) {
        const statsStore = database.createObjectStore(STORES.STATS, { keyPath: 'id' });
        statsStore.createIndex('userId', 'userId', { unique: false });
        statsStore.createIndex('type', 'type', { unique: false });
        statsStore.createIndex('date', 'date', { unique: false });
      }

      // Reviews store
      if (!database.objectStoreNames.contains(STORES.REVIEWS)) {
        const reviewsStore = database.createObjectStore(STORES.REVIEWS, { keyPath: 'id' });
        reviewsStore.createIndex('id', 'id', { unique: true });
        reviewsStore.createIndex('orderId', 'orderId', { unique: false });
        reviewsStore.createIndex('reviewerId', 'reviewerId', { unique: false });
        reviewsStore.createIndex('reviewedId', 'reviewedId', { unique: false });
        reviewsStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // Payments store (payment intents)
      if (!database.objectStoreNames.contains(STORES.PAYMENTS)) {
        const paymentsStore = database.createObjectStore(STORES.PAYMENTS, { keyPath: 'id' });
        paymentsStore.createIndex('id', 'id', { unique: true });
        paymentsStore.createIndex('orderId', 'orderId', { unique: false });
        paymentsStore.createIndex('customerId', 'customerId', { unique: false });
        paymentsStore.createIndex('status', 'status', { unique: false });
        paymentsStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // Transactions store
      if (!database.objectStoreNames.contains(STORES.TRANSACTIONS)) {
        const transactionsStore = database.createObjectStore(STORES.TRANSACTIONS, { keyPath: 'id' });
        transactionsStore.createIndex('id', 'id', { unique: true });
        transactionsStore.createIndex('orderId', 'orderId', { unique: false });
        transactionsStore.createIndex('fromUserId', 'fromUserId', { unique: false });
        transactionsStore.createIndex('toUserId', 'toUserId', { unique: false });
        transactionsStore.createIndex('status', 'status', { unique: false });
        transactionsStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // Payment Cards store
      if (!database.objectStoreNames.contains(STORES.PAYMENT_CARDS)) {
        const cardsStore = database.createObjectStore(STORES.PAYMENT_CARDS, { keyPath: 'id' });
        cardsStore.createIndex('id', 'id', { unique: true });
        cardsStore.createIndex('userId', 'userId', { unique: false });
        cardsStore.createIndex('isDefault', 'isDefault', { unique: false });
      }

      // Cache store (for temporary data)
      if (!database.objectStoreNames.contains(STORES.CACHE)) {
        database.createObjectStore(STORES.CACHE, { keyPath: 'key' });
      }
    };
  });
};

/**
 * Add or update data
 */
export const putData = async <T>(storeName: string, data: T): Promise<void> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(data);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

/**
 * Add multiple items
 */
export const putBulkData = async <T>(storeName: string, items: T[]): Promise<void> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);

    let completed = 0;
    const total = items.length;

    items.forEach((item) => {
      const request = store.put(item);
      request.onsuccess = () => {
        completed++;
        if (completed === total) resolve();
      };
      request.onerror = () => reject(request.error);
    });

    if (total === 0) resolve();
  });
};

/**
 * Get data by key
 */
export const getData = async <T>(storeName: string, key: string): Promise<T | null> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(key);

    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Get all data from store
 */
export const getAllData = async <T>(storeName: string): Promise<T[]> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Get data by index
 */
export const getDataByIndex = async <T>(
  storeName: string,
  indexName: string,
  value: any
): Promise<T[]> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const index = store.index(indexName);
    const request = index.getAll(value);

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Delete data by key
 */
export const deleteData = async (storeName: string, key: string): Promise<void> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(key);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

/**
 * Clear all data from store
 */
export const clearStore = async (storeName: string): Promise<void> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

/**
 * Query data with filters
 */
export const queryData = async <T>(
  storeName: string,
  filter?: (item: T) => boolean
): Promise<T[]> => {
  const allData = await getAllData<T>(storeName);
  return filter ? allData.filter(filter) : allData;
};

/**
 * Count items in store
 */
export const countData = async (storeName: string): Promise<number> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.count();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Cache helpers
 */
export const setCache = async (key: string, value: any, ttl?: number): Promise<void> => {
  const cacheData = {
    key,
    value,
    timestamp: Date.now(),
    ttl: ttl || 3600000, // Default 1 hour
  };
  await putData(STORES.CACHE, cacheData);
};

export const getCache = async <T>(key: string): Promise<T | null> => {
  const cacheData = await getData<any>(STORES.CACHE, key);
  
  if (!cacheData) return null;
  
  // Check if expired
  if (Date.now() - cacheData.timestamp > cacheData.ttl) {
    await deleteData(STORES.CACHE, key);
    return null;
  }
  
  return cacheData.value;
};

/**
 * Sync data from Firebase to IndexedDB
 */
export const syncFromFirebase = async <T>(
  storeName: string,
  firebaseData: T[]
): Promise<void> => {
  await putBulkData(storeName, firebaseData);
};

/**
 * Get database size (approximate)
 */
export const getDatabaseSize = async (): Promise<number> => {
  if (!navigator.storage || !navigator.storage.estimate) {
    return 0;
  }
  
  const estimate = await navigator.storage.estimate();
  return estimate.usage || 0;
};

/**
 * Clear old data (older than X days)
 */
export const clearOldData = async (storeName: string, daysOld: number): Promise<void> => {
  const cutoffDate = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
  const allData = await getAllData<any>(storeName);
  
  const database = await initDB();
  const transaction = database.transaction([storeName], 'readwrite');
  const store = transaction.objectStore(storeName);
  
  allData.forEach((item) => {
    const itemDate = item.createdAt instanceof Date 
      ? item.createdAt.getTime() 
      : new Date(item.createdAt).getTime();
    
    if (itemDate < cutoffDate) {
      store.delete(item.id);
    }
  });
};
