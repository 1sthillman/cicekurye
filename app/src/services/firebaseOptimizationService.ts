/**
 * Firebase Optimization Service
 * Firebase kullanımını optimize eder ve limitlerde kalmayı sağlar
 */

import { db } from '@/lib/firebase';

interface UsageStats {
  reads: number;
  writes: number;
  deletes: number;
  date: string;
}

const USAGE_KEY = 'firebase_usage_stats';
const DAILY_READ_LIMIT = 45000; // 50k limit, 45k'da uyar
const DAILY_WRITE_LIMIT = 18000; // 20k limit, 18k'da uyar

/**
 * Get today's usage stats
 */
const getTodayStats = (): UsageStats => {
  const today = new Date().toISOString().split('T')[0];
  const stored = localStorage.getItem(USAGE_KEY);
  
  if (stored) {
    const stats: UsageStats = JSON.parse(stored);
    if (stats.date === today) {
      return stats;
    }
  }
  
  // New day, reset stats
  const newStats: UsageStats = {
    reads: 0,
    writes: 0,
    deletes: 0,
    date: today,
  };
  
  localStorage.setItem(USAGE_KEY, JSON.stringify(newStats));
  return newStats;
};

/**
 * Update usage stats
 */
const updateStats = (type: 'read' | 'write' | 'delete', count: number = 1): void => {
  const stats = getTodayStats();
  
  if (type === 'read') stats.reads += count;
  else if (type === 'write') stats.writes += count;
  else if (type === 'delete') stats.deletes += count;
  
  localStorage.setItem(USAGE_KEY, JSON.stringify(stats));
  
  // Check limits
  checkLimits(stats);
};

/**
 * Check if approaching limits
 */
const checkLimits = (stats: UsageStats): void => {
  if (stats.reads >= DAILY_READ_LIMIT) {
    console.warn('⚠️ Firebase read limit yaklaşıyor! IndexedDB kullanılacak.');
  }
  
  if (stats.writes >= DAILY_WRITE_LIMIT) {
    console.warn('⚠️ Firebase write limit yaklaşıyor! Batch işlemler kullanılacak.');
  }
};

/**
 * Check if can use Firebase
 */
export const canUseFirebase = (operation: 'read' | 'write' | 'delete'): boolean => {
  if (!db) return false;
  
  const stats = getTodayStats();
  
  if (operation === 'read' && stats.reads >= DAILY_READ_LIMIT) {
    console.warn('Firebase read limiti aşıldı, IndexedDB kullanılıyor');
    return false;
  }
  
  if (operation === 'write' && stats.writes >= DAILY_WRITE_LIMIT) {
    console.warn('Firebase write limiti aşıldı, batch işlem bekliyor');
    return false;
  }
  
  return true;
};

/**
 * Track Firebase read
 */
export const trackRead = (count: number = 1): void => {
  updateStats('read', count);
};

/**
 * Track Firebase write
 */
export const trackWrite = (count: number = 1): void => {
  updateStats('write', count);
};

/**
 * Track Firebase delete
 */
export const trackDelete = (count: number = 1): void => {
  updateStats('delete', count);
};

/**
 * Get usage statistics
 */
export const getUsageStats = (): UsageStats & {
  readPercentage: number;
  writePercentage: number;
  canRead: boolean;
  canWrite: boolean;
} => {
  const stats = getTodayStats();
  
  return {
    ...stats,
    readPercentage: (stats.reads / DAILY_READ_LIMIT) * 100,
    writePercentage: (stats.writes / DAILY_WRITE_LIMIT) * 100,
    canRead: stats.reads < DAILY_READ_LIMIT,
    canWrite: stats.writes < DAILY_WRITE_LIMIT,
  };
};

/**
 * Batch write optimization
 * Birden fazla write işlemini toplar ve tek seferde yapar
 */
class BatchWriter {
  private queue: Array<{ collection: string; data: any; id?: string }> = [];
  private timeout: number | null = null;
  private readonly BATCH_SIZE = 500; // Firestore batch limit
  private readonly BATCH_DELAY = 2000; // 2 seconds

  add(collection: string, data: any, id?: string): void {
    this.queue.push({ collection, data, id });
    
    if (this.queue.length >= this.BATCH_SIZE) {
      this.flush();
    } else {
      this.scheduleFlush();
    }
  }

  private scheduleFlush(): void {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
    
    this.timeout = setTimeout(() => {
      this.flush();
    }, this.BATCH_DELAY);
  }

  private async flush(): Promise<void> {
    if (this.queue.length === 0) return;
    
    const items = this.queue.splice(0, this.BATCH_SIZE);
    
    try {
      // Batch write implementation would go here
      trackWrite(items.length);
    } catch (error) {
      console.error('Batch write error:', error);
      // Re-queue failed items
      this.queue.unshift(...items);
    }
  }

  async forceFlush(): Promise<void> {
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }
    await this.flush();
  }
}

export const batchWriter = new BatchWriter();

/**
 * Query optimization helpers
 */
export const optimizeQuery = {
  /**
   * Use cache-first strategy
   */
  shouldUseCache: (lastFetch?: Date, maxAge: number = 300000): boolean => {
    if (!lastFetch) return false;
    return Date.now() - lastFetch.getTime() < maxAge;
  },

  /**
   * Limit query results
   */
  getOptimalLimit: (requestedLimit?: number): number => {
    const stats = getTodayStats();
    const remaining = DAILY_READ_LIMIT - stats.reads;
    
    if (!requestedLimit) return Math.min(50, remaining);
    return Math.min(requestedLimit, remaining);
  },

  /**
   * Should use pagination
   */
  shouldPaginate: (totalItems: number): boolean => {
    return totalItems > 100;
  },
};

/**
 * Data retention policy
 * Eski verileri Firebase'den sil, sadece IndexedDB'de tut
 */
export const applyRetentionPolicy = async (): Promise<void> => {
  // Bu fonksiyon periyodik olarak çalıştırılmalı
  // Örnek: 30 günden eski completed orders'ı Firebase'den sil
  // Implementation would go here
  // - Query old completed orders
  // - Delete from Firebase
  // - Keep in IndexedDB
};

/**
 * Cost estimation
 */
export const estimateMonthlyCost = (): {
  reads: number;
  writes: number;
  storage: number;
  total: number;
} => {
  const stats = getTodayStats();
  
  // Günlük kullanımdan aylık tahmini
  const monthlyReads = stats.reads * 30;
  const monthlyWrites = stats.writes * 30;
  
  // Firebase pricing (approximate)
  const readCost = Math.max(0, (monthlyReads - 50000) / 100000) * 0.06;
  const writeCost = Math.max(0, (monthlyWrites - 20000) / 100000) * 0.18;
  const storageCost = 0; // 1GB free, unlikely to exceed
  
  return {
    reads: readCost,
    writes: writeCost,
    storage: storageCost,
    total: readCost + writeCost + storageCost,
  };
};

/**
 * Get optimization recommendations
 */
export const getOptimizationRecommendations = (): string[] => {
  const stats = getUsageStats();
  const recommendations: string[] = [];
  
  if (stats.readPercentage > 80) {
    recommendations.push('Read kullanımı yüksek. Daha fazla cache kullanın.');
    recommendations.push('IndexedDB\'den daha fazla veri okuyun.');
  }
  
  if (stats.writePercentage > 80) {
    recommendations.push('Write kullanımı yüksek. Batch işlemler kullanın.');
    recommendations.push('Gereksiz güncellemeleri azaltın.');
  }
  
  if (stats.reads > stats.writes * 10) {
    recommendations.push('Çok fazla okuma yapılıyor. Cache stratejisini gözden geçirin.');
  }
  
  const cost = estimateMonthlyCost();
  if (cost.total > 0) {
    recommendations.push(`Tahmini aylık maliyet: $${cost.total.toFixed(2)}`);
  }
  
  return recommendations;
};

/**
 * Initialize optimization service
 */
export const initOptimizationService = (): void => {
  const stats = getUsageStats();
  
  // Check recommendations
  const recommendations = getOptimizationRecommendations();
  if (recommendations.length > 0) {
  }
};
