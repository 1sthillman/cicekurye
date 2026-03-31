/**
 * Analytics Service
 * Uygulama kullanım istatistiklerini topla ve analiz et
 */

import { getCache, setCache } from '@/lib/indexedDB';

interface AnalyticsEvent {
  type: string;
  timestamp: number;
  data?: any;
}

interface PerformanceMetrics {
  cacheHitRate: number;
  averageLoadTime: number;
  firebaseReads: number;
  firebaseWrites: number;
  offlineTime: number;
  syncQueueSize: number;
}

class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private loadTimes: number[] = [];
  private maxEvents = 1000;

  async trackEvent(type: string, data?: any) {
    const event: AnalyticsEvent = {
      type,
      timestamp: Date.now(),
      data,
    };

    this.events.push(event);

    // Keep only last 1000 events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }

    // Save to cache
    await setCache('analytics_events', this.events, 7 * 24 * 60 * 60 * 1000);
  }

  trackLoadTime(duration: number) {
    this.loadTimes.push(duration);
    
    // Keep only last 100 load times
    if (this.loadTimes.length > 100) {
      this.loadTimes = this.loadTimes.slice(-100);
    }
  }

  async getPerformanceMetrics(): Promise<PerformanceMetrics> {
    const { firebaseMonitor } = await import('./firebaseMonitor');
    const { syncEngine } = await import('./syncEngine');
    
    const usage = firebaseMonitor.getUsage();
    const cacheHitRate = firebaseMonitor.getCacheHitRate();
    const syncState = syncEngine.getState();
    
    const averageLoadTime = this.loadTimes.length > 0
      ? this.loadTimes.reduce((a, b) => a + b, 0) / this.loadTimes.length
      : 0;

    return {
      cacheHitRate,
      averageLoadTime,
      firebaseReads: usage.reads,
      firebaseWrites: usage.writes,
      offlineTime: 0, // TODO: Track offline time
      syncQueueSize: syncState.pendingCount,
    };
  }

  async getEventsByType(type: string): Promise<AnalyticsEvent[]> {
    return this.events.filter(e => e.type === type);
  }

  async getEventsInRange(start: number, end: number): Promise<AnalyticsEvent[]> {
    return this.events.filter(e => e.timestamp >= start && e.timestamp <= end);
  }

  async getSummary(): Promise<string> {
    const metrics = await this.getPerformanceMetrics();
    const uptime = Math.floor((Date.now() - (this.events[0]?.timestamp || Date.now())) / 1000 / 60);
    
    return `
📊 Uygulama Performans Özeti
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏱️ Ortalama Yükleme: ${metrics.averageLoadTime.toFixed(0)}ms
✅ Cache Hit Rate: ${metrics.cacheHitRate.toFixed(1)}%
📖 Firebase Okuma: ${metrics.firebaseReads}
✍️ Firebase Yazma: ${metrics.firebaseWrites}
📦 Sync Kuyruğu: ${metrics.syncQueueSize}
⏰ Çalışma Süresi: ${uptime} dakika
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📈 Toplam Event: ${this.events.length}
    `;
  }

  async clear() {
    this.events = [];
    this.loadTimes = [];
    await setCache('analytics_events', [], 7 * 24 * 60 * 60 * 1000);
  }

  async loadFromCache() {
    const cached = await getCache<AnalyticsEvent[]>('analytics_events');
    if (cached) {
      this.events = cached;
    }
  }
}

export const analyticsService = new AnalyticsService();
export type { AnalyticsEvent, PerformanceMetrics };
