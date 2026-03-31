/**
 * Prefetch Service
 * Kullanıcı login olduğunda tüm verileri arka planda yükle
 */

import { syncOrders } from './hybridDataService';
import { firebaseMonitor } from './firebaseMonitor';

interface PrefetchProgress {
  total: number;
  completed: number;
  current: string;
  errors: string[];
}

class PrefetchService {
  private isRunning = false;
  private progress: PrefetchProgress = {
    total: 0,
    completed: 0,
    current: '',
    errors: [],
  };
  private listeners: ((progress: PrefetchProgress) => void)[] = [];

  /**
   * Kullanıcı login olduğunda tüm verileri prefetch et
   */
  async prefetchUserData(
    userId: string,
    userRole: 'flowerist' | 'courier'
  ): Promise<void> {
    if (this.isRunning) {

      return;
    }

    this.isRunning = true;
    this.progress = {
      total: 3,
      completed: 0,
      current: 'Başlatılıyor...',
      errors: [],
    };
    this.notify();

    try {
      // 1. Orders
      await this.prefetchWithProgress('Siparişler yükleniyor...', async () => {
        await syncOrders(userId, userRole);
      });

      // 2. Notifications (if needed)
      await this.prefetchWithProgress('Bildirimler yükleniyor...', async () => {
        const { syncNotifications } = await import('./hybridDataService');
        await syncNotifications(userId);
      });

      // 3. Stats calculation
      await this.prefetchWithProgress('İstatistikler hesaplanıyor...', async () => {
        const { getOrderStats } = await import('./hybridDataService');
        await getOrderStats(userId, userRole, true); // Force refresh
      });

      this.progress.current = 'Tamamlandı';
      this.notify();
    } catch (error) {
      console.error('❌ Prefetch hatası:', error);
      this.progress.errors.push(error instanceof Error ? error.message : 'Unknown error');
      this.notify();
    } finally {
      this.isRunning = false;
    }
  }

  private async prefetchWithProgress(
    message: string,
    task: () => Promise<void>
  ): Promise<void> {
    this.progress.current = message;
    this.notify();

    try {
      await task();
      this.progress.completed++;
      this.notify();
    } catch (error) {
      console.error(`❌ ${message} failed:`, error);
      this.progress.errors.push(`${message}: ${error instanceof Error ? error.message : 'Unknown'}`);
      this.progress.completed++;
      this.notify();
    }
  }

  getProgress(): PrefetchProgress {
    return { ...this.progress };
  }

  isInProgress(): boolean {
    return this.isRunning;
  }

  onChange(listener: (progress: PrefetchProgress) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(listener => listener(this.getProgress()));
  }
}

export const prefetchService = new PrefetchService();
export type { PrefetchProgress };
