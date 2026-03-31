/**
 * Firebase Usage Monitor
 * Firebase kullanımını gerçek zamanlı izle
 */

interface FirebaseUsage {
  reads: number;
  writes: number;
  deletes: number;
  cacheHits: number;
  cacheMisses: number;
  indexedDBHits: number;
  startTime: number;
}

class FirebaseMonitor {
  private usage: FirebaseUsage = {
    reads: 0,
    writes: 0,
    deletes: 0,
    cacheHits: 0,
    cacheMisses: 0,
    indexedDBHits: 0,
    startTime: Date.now(),
  };

  private listeners: ((usage: FirebaseUsage) => void)[] = [];

  trackRead(count: number = 1) {
    this.usage.reads += count;
    this.notify();
  }

  trackWrite(count: number = 1) {
    this.usage.writes += count;
    this.notify();
  }

  trackDelete(count: number = 1) {
    this.usage.deletes += count;
    this.notify();
  }

  trackCacheHit() {
    this.usage.cacheHits++;
    this.notify();
  }

  trackCacheMiss() {
    this.usage.cacheMisses++;
    this.notify();
  }

  trackIndexedDBHit() {
    this.usage.indexedDBHits++;
    this.notify();
  }

  getUsage(): FirebaseUsage {
    return { ...this.usage };
  }

  getCacheHitRate(): number {
    const total = this.usage.cacheHits + this.usage.cacheMisses;
    return total > 0 ? (this.usage.cacheHits / total) * 100 : 0;
  }

  getUptime(): number {
    return Date.now() - this.usage.startTime;
  }

  reset() {
    this.usage = {
      reads: 0,
      writes: 0,
      deletes: 0,
      cacheHits: 0,
      cacheMisses: 0,
      indexedDBHits: 0,
      startTime: Date.now(),
    };
    this.notify();
  }

  onChange(listener: (usage: FirebaseUsage) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(listener => listener(this.getUsage()));
  }

  getSummary(): string {
    const uptime = Math.floor(this.getUptime() / 1000 / 60);
    const cacheRate = this.getCacheHitRate().toFixed(1);
    
    return `
📊 Firebase Kullanım Özeti (${uptime} dakika)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📖 Okuma: ${this.usage.reads}
✍️ Yazma: ${this.usage.writes}
🗑️ Silme: ${this.usage.deletes}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Cache Hit: ${this.usage.cacheHits} (${cacheRate}%)
❌ Cache Miss: ${this.usage.cacheMisses}
💾 IndexedDB Hit: ${this.usage.indexedDBHits}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💰 Tahmini Maliyet: $${this.estimateCost()}
    `;
  }

  private estimateCost(): string {
    // Firebase pricing: $0.06 per 100,000 reads, $0.18 per 100,000 writes
    const readCost = (this.usage.reads / 100000) * 0.06;
    const writeCost = (this.usage.writes / 100000) * 0.18;
    const deleteCost = (this.usage.deletes / 100000) * 0.02;
    const total = readCost + writeCost + deleteCost;
    
    return total < 0.01 ? '< $0.01' : total.toFixed(2);
  }
}

export const firebaseMonitor = new FirebaseMonitor();
export type { FirebaseUsage };
