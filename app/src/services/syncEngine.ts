/**
 * Advanced Sync Engine
 * Güçlü senkronizasyon motoru
 * 
 * Özellikler:
 * - Conflict resolution (çakışma çözümü)
 * - Delta sync (sadece değişenleri sync)
 * - Priority queue (öncelikli kuyruk)
 * - Retry with exponential backoff
 * - Bandwidth optimization
 * - Background sync API
 */

import { 
  putData, 
  getData, 
  getAllData, 
  STORES,
  setCache,
  getCache,
} from '@/lib/indexedDB';
import { registerServiceWorker, requestBackgroundSync } from '@/lib/serviceWorker';
import { compressObject, decompressObject, getCompressionRatio, formatBytes, getByteSize } from '@/lib/compression';

// Sync durumu
export type SyncStatus = 'idle' | 'syncing' | 'error' | 'success';

// Sync priority
export type SyncPriority = 'critical' | 'high' | 'normal' | 'low';

// Sync item
interface SyncItem {
  id: string;
  type: 'create' | 'update' | 'delete';
  collection: string;
  data: any;
  priority: SyncPriority;
  timestamp: number;
  retries: number;
  lastError?: string;
  version: number; // Conflict resolution için
}

// Sync state
interface SyncState {
  status: SyncStatus;
  lastSync: number;
  pendingCount: number;
  errorCount: number;
  successCount: number;
}

class SyncEngine {
  private queue: SyncItem[] = [];
  private state: SyncState = {
    status: 'idle',
    lastSync: 0,
    pendingCount: 0,
    errorCount: 0,
    successCount: 0,
  };
  private syncInProgress = false;
  private listeners: ((state: SyncState) => void)[] = [];
  private syncInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.loadQueue();
    this.setupEventListeners();
    this.startPeriodicSync();
    this.initServiceWorker();
  }

  /**
   * Service Worker başlat
   */
  private lastBackgroundSync = 0;
  
  private async initServiceWorker() {
    try {
      await registerServiceWorker();
      
      // Background sync event dinle (throttled)
      window.addEventListener('background-sync', () => {
        const now = Date.now();
        if (now - this.lastBackgroundSync < 5000) {
          return;
        }
        
        this.lastBackgroundSync = now;
        this.sync();
      });
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * Event listeners kurulumu
   */
  private setupEventListeners() {
    // Online/offline events
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());

    // Visibility change (tab aktif olunca sync)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && navigator.onLine) {
        this.sync();
      }
    });

    // Background Sync API (PWA için)
    if ('serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
      this.registerBackgroundSync();
    }
  }

  /**
   * Background Sync API kaydı (throttled)
   */
  private lastSyncRequest = 0;
  private syncThrottleMs = 60000; // 1 dakika minimum aralık

  private async registerBackgroundSync() {
    try {
      const now = Date.now();
      if (now - this.lastSyncRequest < this.syncThrottleMs) {
        return;
      }
      
      this.lastSyncRequest = now;
      await requestBackgroundSync('sync-data');
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * Periyodik sync başlat (her 5 dakika)
   */
  private startPeriodicSync() {
    this.syncInterval = setInterval(() => {
      if (navigator.onLine && !this.syncInProgress && this.queue.length > 0) {
        this.sync();
      }
    }, 5 * 60 * 1000); // 5 dakika
  }

  /**
   * Kuyruğu yükle (decompress)
   */
  private async loadQueue() {
    try {
      const compressed = await getCache<string>('sync_queue_compressed');
      if (compressed) {
        const decompressed = this.decompressData<SyncItem[]>(compressed);
        if (decompressed) {
          this.queue = decompressed;
          this.updateState({ pendingCount: this.queue.length });
          return;
        }
      }
      
      const saved = await getCache<SyncItem[]>('sync_queue');
      if (saved) {
        this.queue = saved;
        this.updateState({ pendingCount: this.queue.length });
      }
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * Kuyruğu kaydet (compressed)
   */
  private async saveQueue() {
    try {
      const { compressed, ratio } = this.compressData(this.queue);
      await setCache('sync_queue_compressed', compressed, 30 * 24 * 60 * 60 * 1000);
      await setCache('sync_state', this.state, 30 * 24 * 60 * 60 * 1000);
    } catch (error) {
      // Silent fail
    }
  }

  /**
   * State güncelle ve listeners'ı bilgilendir
   */
  private updateState(updates: Partial<SyncState>) {
    this.state = { ...this.state, ...updates };
    this.listeners.forEach(listener => listener(this.state));
    this.saveQueue();
  }

  /**
   * State listener ekle
   */
  public onStateChange(listener: (state: SyncState) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Kuyruğa ekle (priority ile)
   */
  public async add(
    type: 'create' | 'update' | 'delete',
    collection: string,
    data: any,
    priority: SyncPriority = 'normal'
  ): Promise<string> {
    const item: SyncItem = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      collection,
      data,
      priority,
      timestamp: Date.now(),
      retries: 0,
      version: data.version || 1,
    };

    // Priority'ye göre sırala
    const priorityOrder = { critical: 0, high: 1, normal: 2, low: 3 };
    const insertIndex = this.queue.findIndex(
      q => priorityOrder[q.priority] > priorityOrder[priority]
    );

    if (insertIndex === -1) {
      this.queue.push(item);
    } else {
      this.queue.splice(insertIndex, 0, item);
    }

    this.updateState({ pendingCount: this.queue.length });
    await this.saveQueue();

    // Online ise hemen sync (throttled)
    if (navigator.onLine && this.queue.length === 1) {
      this.sync();
    }

    return item.id;
  }

  /**
   * Online olunca
   */
  private async handleOnline() {

    await this.sync();
  }

  /**
   * Offline olunca
   */
  private handleOffline() {

    this.updateState({ status: 'idle' });
  }

  /**
   * Sync işlemi (exponential backoff ile)
   */
  public async sync(): Promise<void> {
    if (this.syncInProgress || this.queue.length === 0 || !navigator.onLine) {
      return;
    }

    this.syncInProgress = true;
    this.updateState({ status: 'syncing' });

    const processed: string[] = [];
    let successCount = 0;
    let errorCount = 0;

    // Batch processing (10'ar 10'ar)
    const batchSize = 10;
    for (let i = 0; i < this.queue.length; i += batchSize) {
      const batch = this.queue.slice(i, i + batchSize);

      await Promise.allSettled(
        batch.map(async (item) => {
          try {
            // Conflict check
            const hasConflict = await this.checkConflict(item);
            if (hasConflict) {
              const resolved = await this.resolveConflict(item);
              if (!resolved) {
                throw new Error('Conflict resolution failed');
              }
            }

            // Firebase'e gönder
            await this.sendToFirebase(item);

            processed.push(item.id);
            successCount++;

          } catch (error: any) {
            console.error(`❌ Sync failed: ${item.id}`, error);
            item.retries++;
            item.lastError = error.message;
            errorCount++;

            // Exponential backoff: 3, 5, 10 deneme
            const maxRetries = item.priority === 'critical' ? 10 : 5;
            if (item.retries >= maxRetries) {
              processed.push(item.id);
              console.warn(`⚠️ Removed after ${maxRetries} retries: ${item.id}`);
            } else {
              // Retry delay (exponential backoff)
              const delay = Math.min(1000 * Math.pow(2, item.retries), 30000);
            }
          }
        })
      );

      // Rate limiting (100ms delay between batches)
      if (i + batchSize < this.queue.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    // İşlenenleri kaldır
    this.queue = this.queue.filter(item => !processed.includes(item.id));

    this.updateState({
      status: errorCount > 0 ? 'error' : 'success',
      lastSync: Date.now(),
      pendingCount: this.queue.length,
      errorCount,
      successCount,
    });

    await this.saveQueue();
    this.syncInProgress = false;

  }

  /**
   * Conflict kontrolü
   */
  private async checkConflict(item: SyncItem): Promise<boolean> {
    try {
      // Firebase'den son versiyonu al
      const { getDocument } = await import('@/lib/firebase');
      const remoteData = await getDocument(item.collection, item.data.id) as any;

      if (!remoteData) return false;

      // Version karşılaştır
      const remoteVersion = remoteData.version || 1;
      const localVersion = item.version;

      return remoteVersion > localVersion;
    } catch (error) {
      return false;
    }
  }

  /**
   * Conflict çözümü (Last Write Wins stratejisi)
   */
  private async resolveConflict(item: SyncItem): Promise<boolean> {
    try {
      // Firebase'den son versiyonu al
      const { getDocument } = await import('@/lib/firebase');
      const remoteData = await getDocument(item.collection, item.data.id) as any;

      if (!remoteData) return true;

      // Timestamp karşılaştır (Last Write Wins)
      const remoteTimestamp = remoteData.updatedAt?.toMillis ? remoteData.updatedAt.toMillis() : 0;
      const localTimestamp = item.timestamp;

      if (localTimestamp > remoteTimestamp) {
        // Local daha yeni, version'ı artır
        item.data.version = (remoteData.version || 1) + 1;

        return true;
      } else {
        // Remote daha yeni, local'i güncelle
        await putData(STORES[item.collection.toUpperCase() as keyof typeof STORES], remoteData);

        return false; // Bu item'ı sync etme
      }
    } catch (error) {
      console.error('Conflict resolution error:', error);
      return false;
    }
  }

  /**
   * Firebase'e gönder
   */
  private async sendToFirebase(item: SyncItem): Promise<void> {
    const { createDocument, updateDocument, deleteDocument } = await import('@/lib/firebase');

    // undefined field'ları temizle
    const cleanData = this.removeUndefinedFields(item.data);

    switch (item.type) {
      case 'create':
        await createDocument(item.collection, cleanData);
        break;
      case 'update':
        await updateDocument(item.collection, cleanData.id, cleanData);
        break;
      case 'delete':
        await deleteDocument(item.collection, cleanData.id);
        break;
    }
  }

  /**
   * undefined field'ları temizle (Firebase bunları kabul etmiyor)
   */
  private removeUndefinedFields(obj: any): any {
    if (obj === null || obj === undefined) return obj;
    if (typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(item => this.removeUndefinedFields(item));

    const cleaned: any = {};
    for (const key in obj) {
      if (obj[key] !== undefined) {
        cleaned[key] = this.removeUndefinedFields(obj[key]);
      }
    }
    return cleaned;
  }

  /**
   * Delta sync - sadece değişenleri sync et
   */
  public async deltaSync(collection: string, lastSyncTime: number): Promise<void> {
    try {
      const { queryDocuments } = await import('@/lib/firebase');

      // Son sync'ten sonra değişenleri al
      const changes = await queryDocuments(
        collection,
        [{ field: 'updatedAt', operator: '>', value: new Date(lastSyncTime) }]
      );

      // IndexedDB'ye kaydet
      for (const change of changes) {
        await putData(STORES[collection.toUpperCase() as keyof typeof STORES], change);
      }
    } catch (error) {
      console.error('Delta sync error:', error);
    }
  }

  /**
   * Bandwidth optimization - sıkıştırma
   */
  private compressData(data: any): { compressed: string; originalSize: number; compressedSize: number; ratio: number } {
    const original = JSON.stringify(data);
    const compressed = compressObject(data);
    
    const originalSize = getByteSize(original);
    const compressedSize = getByteSize(compressed);
    const ratio = parseFloat(getCompressionRatio(original, compressed));
    
    return { compressed, originalSize, compressedSize, ratio };
  }

  /**
   * Decompress data
   */
  private decompressData<T>(compressed: string): T | null {
    return decompressObject<T>(compressed);
  }

  /**
   * Temizlik
   */
  public destroy() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
    window.removeEventListener('online', () => this.handleOnline());
    window.removeEventListener('offline', () => this.handleOffline());
  }

  /**
   * Sync state'i al
   */
  public getState(): SyncState {
    return { ...this.state };
  }

  /**
   * Kuyruğu temizle
   */
  public async clearQueue(): Promise<void> {
    this.queue = [];
    this.updateState({ pendingCount: 0 });
    await this.saveQueue();

  }

  /**
   * Belirli bir item'ı kaldır
   */
  public async removeItem(id: string): Promise<void> {
    this.queue = this.queue.filter(item => item.id !== id);
    this.updateState({ pendingCount: this.queue.length });
    await this.saveQueue();
  }

  /**
   * Kuyruğu al (debug için)
   */
  public getQueue(): SyncItem[] {
    return [...this.queue];
  }
}

// Singleton instance
export const syncEngine = new SyncEngine();

// Export types
export type { SyncItem, SyncState };
