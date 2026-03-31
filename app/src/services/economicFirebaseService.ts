/**
 * Economic Firebase Service
 * Firebase kullanımını minimize eden ultra-ekonomik servis
 */

import { db } from '@/lib/firebase';
import { 
  canUseFirebase, 
  trackRead, 
  trackWrite,
  batchWriter 
} from './firebaseOptimizationService';
import {
  putData,
  getData,
  getAllData,
  getDataByIndex,
  setCache,
  getCache,
  STORES,
} from '@/lib/indexedDB';

const isFirebaseAvailable = !!db;

/**
 * Economic Read Strategy
 * 1. Cache (1ms)
 * 2. IndexedDB (5ms)
 * 3. Firebase (200ms) - sadece gerekirse
 */
export const economicRead = async <T>(
  cacheKey: string,
  indexedDBStore: string,
  indexedDBKey: string,
  firebaseQuery: () => Promise<T>,
  cacheTTL: number = 300000 // 5 minutes
): Promise<T> => {
  // 1. Cache'den dene
  const cached = await getCache<T>(cacheKey);
  if (cached) {
    return cached;
  }

  // 2. IndexedDB'den dene
  const local = await getData<T>(indexedDBStore, indexedDBKey);
  if (local) {
    // Cache'e kaydet
    await setCache(cacheKey, local, cacheTTL);
    return local;
  }

  // 3. Firebase'den oku (son çare)
  if (!isFirebaseAvailable || !canUseFirebase('read')) {
    throw new Error('Firebase kullanılamıyor ve local veri yok');
  }
  const data = await firebaseQuery();
  trackRead();

  // IndexedDB ve cache'e kaydet
  await putData(indexedDBStore, data);
  await setCache(cacheKey, data, cacheTTL);

  return data;
};

/**
 * Economic Write Strategy
 * 1. IndexedDB'ye hemen yaz (5ms)
 * 2. Firebase'e batch yaz (arka planda)
 */
export const economicWrite = async <T extends { id: string }>(
  indexedDBStore: string,
  data: T,
  firebaseCollection: string,
  immediate: boolean = false
): Promise<void> => {
  // 1. IndexedDB'ye hemen yaz
  await putData(indexedDBStore, data);
  // 2. Firebase'e yaz
  if (!isFirebaseAvailable || !canUseFirebase('write')) {
    return;
  }

  if (immediate) {
    // Kritik veriler için hemen yaz
    trackWrite();
    // Actual Firebase write would go here
  } else {
    // Kritik olmayan veriler için batch'e ekle
    batchWriter.add(firebaseCollection, data, data.id);
  }
};

/**
 * Economic Query Strategy
 * Sadece IndexedDB'den sorgula, Firebase'e hiç gitme
 */
export const economicQuery = async <T>(
  indexedDBStore: string,
  filter?: (item: T) => boolean
): Promise<T[]> => {
  const allData = await getAllData<T>(indexedDBStore);
  const filtered = filter ? allData.filter(filter) : allData;
  return filtered;
};

/**
 * Economic Sync Strategy
 * Sadece değişen verileri sync et
 */
export const economicSync = async <T extends { id: string; updatedAt?: Date }>(
  indexedDBStore: string,
  firebaseQuery: () => Promise<T[]>,
  lastSyncKey: string
): Promise<void> => {
  if (!isFirebaseAvailable || !canUseFirebase('read')) {
    return;
  }

  // Son sync zamanını kontrol et
  const lastSync = await getCache<Date>(lastSyncKey);
  const now = new Date();

  // 5 dakikadan önce sync yapma
  if (lastSync && (now.getTime() - lastSync.getTime()) < 300000) {
    return;
  }
  const firebaseData = await firebaseQuery();
  trackRead(firebaseData.length);

  // Sadece değişen verileri güncelle
  const localData = await getAllData<T>(indexedDBStore);
  const localMap = new Map(localData.map(item => [item.id, item]));

  let updated = 0;
  for (const item of firebaseData) {
    const local = localMap.get(item.id);
    
    // Yeni veri veya güncellenmiş veri
    if (!local || (item.updatedAt && local.updatedAt && item.updatedAt > local.updatedAt)) {
      await putData(indexedDBStore, item);
      updated++;
    }
  }

  // Son sync zamanını kaydet
  await setCache(lastSyncKey, now, 3600000); // 1 hour
};

/**
 * Economic Delete Strategy
 * Soft delete (IndexedDB'de işaretle, Firebase'den periyodik sil)
 */
export const economicDelete = async <T extends { id: string; deleted?: boolean }>(
  indexedDBStore: string,
  itemId: string,
  firebaseCollection: string,
  immediate: boolean = false
): Promise<void> => {
  // IndexedDB'de soft delete
  const item = await getData<T>(indexedDBStore, itemId);
  if (item) {
    const deletedItem = { ...item, deleted: true };
    await putData(indexedDBStore, deletedItem);
  }

  // Firebase'den sil (opsiyonel)
  if (immediate && isFirebaseAvailable && canUseFirebase('write')) {
    // Actual Firebase delete would go here
  }
};

/**
 * Economic Pagination
 * IndexedDB'den sayfalama (Firebase'e sorgu yok)
 */
export const economicPaginate = async <T>(
  indexedDBStore: string,
  page: number,
  pageSize: number,
  sortBy?: keyof T,
  sortOrder: 'asc' | 'desc' = 'desc'
): Promise<{ items: T[]; total: number; hasMore: boolean }> => {
  const allData = await getAllData<T>(indexedDBStore);
  
  // Sort
  if (sortBy) {
    allData.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }
  
  // Paginate
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const items = allData.slice(start, end);
  return {
    items,
    total: allData.length,
    hasMore: end < allData.length,
  };
};

/**
 * Economic Aggregation
 * IndexedDB'de hesapla (Firebase'e sorgu yok)
 */
export const economicAggregate = async <T>(
  indexedDBStore: string,
  aggregations: {
    count?: boolean;
    sum?: keyof T;
    avg?: keyof T;
    min?: keyof T;
    max?: keyof T;
  }
): Promise<{
  count?: number;
  sum?: number;
  avg?: number;
  min?: number;
  max?: number;
}> => {
  const allData = await getAllData<T>(indexedDBStore);
  const result: any = {};
  
  if (aggregations.count) {
    result.count = allData.length;
  }
  
  if (aggregations.sum && allData.length > 0) {
    result.sum = allData.reduce((sum, item) => sum + (Number(item[aggregations.sum!]) || 0), 0);
  }
  
  if (aggregations.avg && allData.length > 0) {
    const sum = allData.reduce((sum, item) => sum + (Number(item[aggregations.avg!]) || 0), 0);
    result.avg = sum / allData.length;
  }
  
  if (aggregations.min && allData.length > 0) {
    result.min = Math.min(...allData.map(item => Number(item[aggregations.min!]) || 0));
  }
  
  if (aggregations.max && allData.length > 0) {
    result.max = Math.max(...allData.map(item => Number(item[aggregations.max!]) || 0));
  }
  return result;
};

/**
 * Economic Search
 * IndexedDB'de ara (Firebase'e sorgu yok)
 */
export const economicSearch = async <T>(
  indexedDBStore: string,
  searchTerm: string,
  searchFields: (keyof T)[]
): Promise<T[]> => {
  const allData = await getAllData<T>(indexedDBStore);
  const lowerSearchTerm = searchTerm.toLowerCase();
  
  const results = allData.filter(item => {
    return searchFields.some(field => {
      const value = String(item[field] || '').toLowerCase();
      return value.includes(lowerSearchTerm);
    });
  });
  return results;
};

/**
 * Economic Batch Operations
 * Toplu işlemler için optimize edilmiş
 */
export const economicBatchWrite = async <T extends { id: string }>(
  indexedDBStore: string,
  items: T[],
  firebaseCollection: string
): Promise<void> => {
  // IndexedDB'ye hemen yaz
  for (const item of items) {
    await putData(indexedDBStore, item);
  }
  // Firebase'e batch yaz (arka planda)
  if (isFirebaseAvailable && canUseFirebase('write')) {
    items.forEach(item => {
      batchWriter.add(firebaseCollection, item, item.id);
    });
  }
};

/**
 * Get usage statistics
 */
export const getEconomicStats = async (): Promise<{
  cacheHits: number;
  indexedDBHits: number;
  firebaseReads: number;
  firebaseWrites: number;
  savings: number;
}> => {
  // Bu istatistikler localStorage'da tutulabilir
  const stats = {
    cacheHits: 0,
    indexedDBHits: 0,
    firebaseReads: 0,
    firebaseWrites: 0,
    savings: 0,
  };
  
  // Calculate savings
  const totalReads = stats.cacheHits + stats.indexedDBHits + stats.firebaseReads;
  if (totalReads > 0) {
    stats.savings = ((stats.cacheHits + stats.indexedDBHits) / totalReads) * 100;
  }
  
  return stats;
};

export default {
  read: economicRead,
  write: economicWrite,
  query: economicQuery,
  sync: economicSync,
  delete: economicDelete,
  paginate: economicPaginate,
  aggregate: economicAggregate,
  search: economicSearch,
  batchWrite: economicBatchWrite,
  getStats: getEconomicStats,
};
