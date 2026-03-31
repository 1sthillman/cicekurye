/**
 * Hybrid Data Service - ENHANCED VERSION
 * Firebase + IndexedDB hibrit veri yönetimi
 * 
 * Özellikler:
 * - Offline queue sistemi
 * - Akıllı cache stratejisi
 * - Background sync
 * - Otomatik veri temizleme
 * - Draft/taslak desteği
 * - Performans optimizasyonu
 */

import type { Order, CourierBid, Notification } from '@/types';
import { 
  db, 
  queryDocuments, 
  subscribeToCollection,
  convertTimestamp 
} from '@/lib/firebase';
import {
  initDB,
  STORES,
  putData,
  putBulkData,
  getAllData,
  getDataByIndex,
  queryData,
  clearOldData,
  setCache,
  getCache,
  deleteData,
} from '@/lib/indexedDB';
import { firebaseMonitor } from './firebaseMonitor';

// Firebase kullanılabilir mi?
const isFirebaseAvailable = !!db;

// Aktif veri süresi (7 gün)
const ACTIVE_DATA_DAYS = 7;

// Cache süreleri
const CACHE_DURATIONS = {
  STATS: 5 * 60 * 1000,      // 5 dakika
  ORDERS: 2 * 60 * 1000,     // 2 dakika
  REPORTS: 10 * 60 * 1000,   // 10 dakika
  NOTIFICATIONS: 1 * 60 * 1000, // 1 dakika
  BIDS: 1 * 60 * 1000,       // 1 dakika
};

// Offline queue
interface QueueItem {
  id: string;
  type: 'create' | 'update' | 'delete';
  collection: string;
  data: any;
  timestamp: number;
  retries: number;
}

const offlineQueue: QueueItem[] = [];
let syncInProgress = false;

/**
 * Initialize hybrid system - ENHANCED
 */
export const initHybridSystem = async (): Promise<void> => {
  await initDB();
  
  // Eski verileri temizle (90 günden eski)
  await clearOldData(STORES.ORDERS, 90);
  await clearOldData(STORES.NOTIFICATIONS, 90);
  await clearOldData(STORES.MESSAGES, 90);
  
  // Offline queue'yu yükle
  await loadOfflineQueue();
  
  // Online olunca otomatik sync
  window.addEventListener('online', handleOnline);
  
  // Periyodik temizlik (her 1 saatte)
  setInterval(async () => {
    await clearOldData(STORES.ORDERS, 90);
    await clearExpiredCache();
  }, 60 * 60 * 1000);

};

/**
 * Online olunca çalışır
 */
const handleOnline = async () => {

  await processOfflineQueue();
  await syncAllData();
};

/**
 * Offline queue'yu yükle
 */
const loadOfflineQueue = async (): Promise<void> => {
  try {
    const queue = await getCache<QueueItem[]>('offline_queue');
    if (queue) {
      offlineQueue.push(...queue);

    }
  } catch (error) {
    // Silent fail
  }
};

/**
 * Offline queue'yu kaydet
 */
const saveOfflineQueue = async (): Promise<void> => {
  try {
    await setCache('offline_queue', offlineQueue, 7 * 24 * 60 * 60 * 1000); // 7 gün
  } catch (error) {
    // Silent fail
  }
};

/**
 * Offline queue'ya ekle
 */
export const addToOfflineQueue = async (
  type: 'create' | 'update' | 'delete',
  collection: string,
  data: any
): Promise<void> => {
  const item: QueueItem = {
    id: `${Date.now()}_${Math.random()}`,
    type,
    collection,
    data,
    timestamp: Date.now(),
    retries: 0,
  };
  
  offlineQueue.push(item);
  await saveOfflineQueue();

  // Online ise hemen işle
  if (navigator.onLine) {
    await processOfflineQueue();
  }
};

/**
 * Offline queue'yu işle
 */
export const processOfflineQueue = async (): Promise<void> => {
  if (syncInProgress || offlineQueue.length === 0 || !navigator.onLine) {
    return;
  }
  
  syncInProgress = true;

  const processed: string[] = [];
  
  for (const item of offlineQueue) {
    try {
      // Firebase'e gönder
      // Bu kısım orderService, bidService vb. ile entegre edilmeli

      processed.push(item.id);
    } catch (error) {
      console.error(`❌ Failed to process: ${item.id}`, error);
      item.retries++;
      
      // 3 denemeden sonra sil
      if (item.retries >= 3) {
        processed.push(item.id);
        console.warn(`⚠️ Removed after 3 retries: ${item.id}`);
      }
    }
  }
  
  // İşlenenleri kaldır
  offlineQueue.splice(0, offlineQueue.length, 
    ...offlineQueue.filter(item => !processed.includes(item.id))
  );
  
  await saveOfflineQueue();
  syncInProgress = false;

};

/**
 * Tüm verileri senkronize et
 */
export const syncAllData = async (): Promise<void> => {
  if (!navigator.onLine || !isFirebaseAvailable) return;

  // Bu fonksiyon kullanıcı login olduğunda çağrılmalı
  // Şimdilik sadece log
};

/**
 * Süresi dolmuş cache'leri temizle
 */
const clearExpiredCache = async (): Promise<void> => {
  try {
    const allCache = await getAllData<any>(STORES.CACHE);
    const now = Date.now();
    
    for (const item of allCache) {
      if (item.timestamp + item.ttl < now) {
        await deleteData(STORES.CACHE, item.key);
      }
    }

  } catch (error) {
    // Silent fail
  }
};

/**
 * Draft sipariş kaydet
 */
export const saveDraft = async (
  userId: string,
  draftType: 'order' | 'product',
  data: any
): Promise<void> => {
  const draft = {
    id: `draft_${userId}_${draftType}_${Date.now()}`,
    userId,
    type: draftType,
    data,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  await putData(STORES.CACHE, { key: draft.id, value: draft, timestamp: Date.now(), ttl: 7 * 24 * 60 * 60 * 1000 });

};

/**
 * Draft'ları getir
 */
export const getDrafts = async (
  userId: string,
  draftType?: 'order' | 'product'
): Promise<any[]> => {
  const allCache = await getAllData<any>(STORES.CACHE);
  
  return allCache
    .filter(item => {
      if (!item.key.startsWith(`draft_${userId}`)) return false;
      if (draftType && !item.key.includes(draftType)) return false;
      return true;
    })
    .map(item => item.value)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
};

/**
 * Draft sil
 */
export const deleteDraft = async (draftId: string): Promise<void> => {
  await deleteData(STORES.CACHE, draftId);

};

/**
 * Sync orders from Firebase to IndexedDB - ENHANCED with Delta Sync
 */
export const syncOrders = async (userId: string, userRole: 'flowerist' | 'courier'): Promise<void> => {
  if (!isFirebaseAvailable || !navigator.onLine) {

    return;
  }

  try {
    // Get last sync time
    const lastSyncKey = `last_sync_orders_${userId}_${userRole}`;
    const lastSyncTime = await getCache<number>(lastSyncKey);
    
    const field = userRole === 'flowerist' ? 'floweristId' : 'courierId';
    
    // Delta sync: only get changes since last sync
    const filters: any[] = [{ field, operator: '==', value: userId }];
    
    // NOT: updatedAt filtresini Firebase'de kullanmıyoruz (index gerektirir)
    // Bunun yerine tüm siparişleri çekip client-side filtreliyoruz
    
    const orders = await queryDocuments(
      'orders',
      filters,
      'createdAt',
      'desc'
    );

    // Track Firebase reads
    firebaseMonitor.trackRead(orders.length);

    // Format dates
    let formattedOrders = orders.map(order => ({
      ...order,
      createdAt: convertTimestamp(order.createdAt) || new Date(),
      updatedAt: convertTimestamp(order.updatedAt) || new Date(),
      deliveryDate: convertTimestamp(order.deliveryDate) || new Date(),
      pickedUpAt: order.pickedUpAt ? convertTimestamp(order.pickedUpAt) : undefined,
      deliveredAt: order.deliveredAt ? convertTimestamp(order.deliveredAt) : undefined,
      version: order.version || 1,
    }));

    // Client-side delta filter (sadece değişenleri al)
    if (lastSyncTime) {
      const lastSync = new Date(lastSyncTime);
      formattedOrders = formattedOrders.filter(order => 
        order.updatedAt && order.updatedAt > lastSync
      );
    }

    // IndexedDB'ye kaydet (merge with existing)
    if (formattedOrders.length > 0) {
      await putBulkData(STORES.ORDERS, formattedOrders);

    } else {

    }
    
    // Cache'i güncelle
    const allOrders = await getDataByIndex<Order>(STORES.ORDERS, field, userId);
    await setCache(`orders_${userId}_${userRole}`, allOrders, CACHE_DURATIONS.ORDERS);
    
    // Update last sync time
    await setCache(lastSyncKey, Date.now(), 30 * 24 * 60 * 60 * 1000);
    
  } catch (error) {
    // Silent fail
  }
};

/**
 * Get orders (hybrid: Cache > IndexedDB > Firebase) - ENHANCED
 */
export const getOrders = async (
  userId: string,
  userRole: 'flowerist' | 'courier',
  options?: {
    includeOld?: boolean;
    status?: string;
    limit?: number;
    forceRefresh?: boolean;
  }
): Promise<Order[]> => {
  // 1. Cache'den dene (en hızlı)
  if (!options?.forceRefresh) {
    const cacheKey = `orders_${userId}_${userRole}`;
    const cached = await getCache<Order[]>(cacheKey);
    if (cached) {
      firebaseMonitor.trackCacheHit();

      let orders = cached;
      
      if (options?.status) {
        orders = orders.filter(o => o.status === options.status);
      }
      
      if (options?.limit) {
        orders = orders.slice(0, options.limit);
      }
      
      return orders;
    } else {
      firebaseMonitor.trackCacheMiss();
    }
  }
  
  // 2. IndexedDB'den al
  firebaseMonitor.trackIndexedDBHit();
  const indexName = userRole === 'flowerist' ? 'floweristId' : 'courierId';
  let orders = await getDataByIndex<Order>(STORES.ORDERS, indexName, userId);
  
  // Filter by status if provided
  if (options?.status) {
    orders = orders.filter(o => o.status === options.status);
  }
  
  // Sort by date (newest first)
  orders.sort((a, b) => {
    const dateA = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
    const dateB = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
    return dateB.getTime() - dateA.getTime();
  });
  
  // Limit if provided
  if (options?.limit) {
    orders = orders.slice(0, options.limit);
  }
  
  // Cache'e kaydet
  await setCache(`orders_${userId}_${userRole}`, orders, CACHE_DURATIONS.ORDERS);

  return orders;
};

/**
 * Get order statistics (from cache/IndexedDB - no Firebase reads) - ENHANCED
 */
export const getOrderStats = async (
  userId: string,
  userRole: 'flowerist' | 'courier',
  forceRefresh: boolean = false
): Promise<{
  total: number;
  pending: number;
  completed: number;
  cancelled: number;
  revenue: number;
  todayCount: number;
  weekCount: number;
  monthCount: number;
  averageDeliveryTime: number;
  completionRate: number;
}> => {
  // Check cache first
  const cacheKey = `stats_${userId}_${userRole}`;
  
  if (!forceRefresh) {
    const cached = await getCache<any>(cacheKey);
    if (cached) {

      return cached;
    }
  }

  const indexName = userRole === 'flowerist' ? 'floweristId' : 'courierId';
  const orders = await getDataByIndex<Order>(STORES.ORDERS, indexName, userId);
  
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const completedOrders = orders.filter(o => o.status === 'delivered');
  
  // Calculate average delivery time
  let totalDeliveryTime = 0;
  let deliveryTimeCount = 0;
  
  completedOrders.forEach(order => {
    if (order.deliveredAt && order.createdAt) {
      const delivered = order.deliveredAt instanceof Date ? order.deliveredAt : new Date(order.deliveredAt);
      const created = order.createdAt instanceof Date ? order.createdAt : new Date(order.createdAt);
      totalDeliveryTime += delivered.getTime() - created.getTime();
      deliveryTimeCount++;
    }
  });
  
  const averageDeliveryTime = deliveryTimeCount > 0 
    ? Math.round(totalDeliveryTime / deliveryTimeCount / (1000 * 60)) // minutes
    : 0;
  
  const completionRate = orders.length > 0
    ? Math.round((completedOrders.length / orders.length) * 100)
    : 0;
  
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    completed: completedOrders.length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
    revenue: completedOrders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0),
    todayCount: orders.filter(o => {
      const date = o.createdAt instanceof Date ? o.createdAt : new Date(o.createdAt);
      return date >= today;
    }).length,
    weekCount: orders.filter(o => {
      const date = o.createdAt instanceof Date ? o.createdAt : new Date(o.createdAt);
      return date >= weekAgo;
    }).length,
    monthCount: orders.filter(o => {
      const date = o.createdAt instanceof Date ? o.createdAt : new Date(o.createdAt);
      return date >= monthAgo;
    }).length,
    averageDeliveryTime,
    completionRate,
  };
  
  // Cache for 5 minutes
  await setCache(cacheKey, stats, CACHE_DURATIONS.STATS);

  return stats;
};

/**
 * Get daily revenue report (from IndexedDB)
 */
export const getDailyRevenueReport = async (
  userId: string,
  userRole: 'flowerist' | 'courier',
  days: number = 30
): Promise<{ date: string; revenue: number; count: number }[]> => {
  const indexName = userRole === 'flowerist' ? 'floweristId' : 'courierId';
  const orders = await getDataByIndex<Order>(STORES.ORDERS, indexName, userId);
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  // Filter completed orders in date range
  const completedOrders = orders.filter(o => {
    if (o.status !== 'delivered') return false;
    const date = o.deliveredAt instanceof Date ? o.deliveredAt : new Date(o.deliveredAt || o.createdAt);
    return date >= cutoffDate;
  });
  
  // Group by date
  const dailyData: Record<string, { revenue: number; count: number }> = {};
  
  completedOrders.forEach(order => {
    const date = order.deliveredAt instanceof Date ? order.deliveredAt : new Date(order.deliveredAt || order.createdAt);
    const dateKey = date.toISOString().split('T')[0];
    
    if (!dailyData[dateKey]) {
      dailyData[dateKey] = { revenue: 0, count: 0 };
    }
    
    dailyData[dateKey].revenue += order.deliveryFee || 0;
    dailyData[dateKey].count += 1;
  });
  
  // Convert to array and sort
  return Object.entries(dailyData)
    .map(([date, data]) => ({ date, ...data }))
    .sort((a, b) => a.date.localeCompare(b.date));
};

/**
 * Subscribe to active orders (Firebase real-time)
 */
export const subscribeToActiveOrders = (
  userId: string,
  userRole: 'flowerist' | 'courier',
  callback: (orders: Order[]) => void
): (() => void) => {
  if (!isFirebaseAvailable) {
    // Fallback to IndexedDB
    getOrders(userId, userRole, { limit: 50 }).then(callback);
    return () => {};
  }

  const field = userRole === 'flowerist' ? 'floweristId' : 'courierId';
  
  return subscribeToCollection(
    'orders',
    async (orders) => {
      const formattedOrders = orders.map(order => ({
        ...order,
        createdAt: convertTimestamp(order.createdAt) || new Date(),
        updatedAt: convertTimestamp(order.updatedAt) || new Date(),
        deliveryDate: convertTimestamp(order.deliveryDate) || new Date(),
        pickedUpAt: order.pickedUpAt ? convertTimestamp(order.pickedUpAt) : undefined,
        deliveredAt: order.deliveredAt ? convertTimestamp(order.deliveredAt) : undefined,
      })) as Order[];
      
      // Save to IndexedDB for offline access
      await putBulkData(STORES.ORDERS, formattedOrders);
      
      callback(formattedOrders);
    },
    [{ field, operator: '==', value: userId }]
  );
};

/**
 * Sync notifications
 */
export const syncNotifications = async (userId: string): Promise<void> => {
  if (!isFirebaseAvailable) return;

  try {
    const notifications = await queryDocuments(
      'notifications',
      [{ field: 'userId', operator: '==', value: userId }],
      'createdAt',
      'desc',
      100 // Last 100 notifications
    );

    const formattedNotifications = notifications.map(notif => ({
      ...notif,
      createdAt: convertTimestamp(notif.createdAt) || new Date(),
    }));

    await putBulkData(STORES.NOTIFICATIONS, formattedNotifications);

  } catch (error) {
    // Silent fail
  }
};

/**
 * Get notifications (from IndexedDB)
 */
export const getNotifications = async (userId: string): Promise<Notification[]> => {
  const notifications = await getDataByIndex<Notification>(STORES.NOTIFICATIONS, 'userId', userId);
  
  // Sort by date (newest first)
  return notifications.sort((a, b) => {
    const dateA = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
    const dateB = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
    return dateB.getTime() - dateA.getTime();
  });
};

/**
 * Clear all local data
 */
export const clearAllLocalData = async (): Promise<void> => {
  const stores = Object.values(STORES);
  for (const store of stores) {
    await clearOldData(store, 0); // Clear all
  }

};

/**
 * Get storage usage
 */
export const getStorageUsage = async (): Promise<{
  used: number;
  quota: number;
  percentage: number;
}> => {
  if (!navigator.storage || !navigator.storage.estimate) {
    return { used: 0, quota: 0, percentage: 0 };
  }
  
  const estimate = await navigator.storage.estimate();
  const used = estimate.usage || 0;
  const quota = estimate.quota || 0;
  const percentage = quota > 0 ? (used / quota) * 100 : 0;
  
  return { used, quota, percentage };
};
