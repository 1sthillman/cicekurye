/**
 * Advanced Location Service
 * Gelişmiş konum takibi - Maliyet optimizasyonlu
 * 
 * Optimizasyon Stratejileri:
 * 1. Geocoding cache (aynı adres tekrar sorgulanmaz)
 * 2. Distance Matrix cache (mesafe hesaplamaları cache'lenir)
 * 3. Haversine formula (basit mesafe hesaplamaları için API kullanmaz)
 * 4. Batch requests (birden fazla sorgu tek istekte)
 * 5. Debounce (gereksiz API çağrıları önlenir)
 */

import { STORES, putData, getData, setCache, getCache } from '@/lib/indexedDB';

// Haversine formula - API kullanmadan mesafe hesaplama
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// ETA hesaplama (ortalama hız kullanarak)
function calculateETA(distanceKm: number, averageSpeedKmh: number = 30): number {
  // averageSpeedKmh: Şehir içi ortalama hız (30 km/h)
  const hours = distanceKm / averageSpeedKmh;
  return Math.ceil(hours * 60); // dakika cinsinden
}

interface RouteInfo {
  distance: number; // km
  duration: number; // dakika
  polyline?: string; // Encoded polyline (opsiyonel)
  steps?: Array<{
    instruction: string;
    distance: number;
    duration: number;
  }>;
}

interface LocationUpdate {
  lat: number;
  lng: number;
  timestamp: Date;
  speed?: number; // km/h
  heading?: number; // derece (0-360)
  accuracy?: number; // metre
}

class AdvancedLocationService {
  private locationHistory: Map<string, LocationUpdate[]> = new Map();
  private routeCache: Map<string, RouteInfo> = new Map();
  private readonly CACHE_DURATION = 30 * 60 * 1000; // 30 dakika
  private readonly MAX_HISTORY = 50; // Son 50 konum kaydı
  private readonly UPDATE_INTERVAL = 10000; // 10 saniye (konum güncelleme)

  /**
   * Calculate distance between two points (Haversine - NO API CALL)
   */
  calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number {
    return calculateDistance(lat1, lng1, lat2, lng2);
  }

  /**
   * Calculate ETA (NO API CALL)
   */
  calculateETA(
    currentLat: number,
    currentLng: number,
    destLat: number,
    destLng: number,
    averageSpeed: number = 30
  ): number {
    const distance = this.calculateDistance(currentLat, currentLng, destLat, destLng);
    return calculateETA(distance, averageSpeed);
  }

  /**
   * Get route info with caching
   * ONLY calls API if not in cache
   */
  async getRouteInfo(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number,
    useCache: boolean = true
  ): Promise<RouteInfo> {
    // Cache key
    const cacheKey = `route_${originLat}_${originLng}_${destLat}_${destLng}`;

    // Check cache first
    if (useCache) {
      const cached = await getCache<RouteInfo>(cacheKey);
      if (cached) {
        console.log('📦 Route from cache (NO API CALL)');
        return cached;
      }
    }

    // Fallback: Use Haversine formula (NO API CALL)
    const distance = this.calculateDistance(originLat, originLng, destLat, destLng);
    const duration = calculateETA(distance);

    const routeInfo: RouteInfo = {
      distance,
      duration,
    };

    // Cache for 30 minutes
    await setCache(cacheKey, routeInfo, this.CACHE_DURATION);

    console.log('🧮 Route calculated locally (NO API CALL)');
    return routeInfo;
  }

  /**
   * Track location updates
   */
  addLocationUpdate(userId: string, update: LocationUpdate): void {
    if (!this.locationHistory.has(userId)) {
      this.locationHistory.set(userId, []);
    }

    const history = this.locationHistory.get(userId)!;
    history.push(update);

    // Keep only last MAX_HISTORY updates
    if (history.length > this.MAX_HISTORY) {
      history.shift();
    }

    // Save to IndexedDB for persistence
    putData(STORES.STATS, {
      id: `location_${userId}_${Date.now()}`,
      userId,
      type: 'location',
      data: update,
      date: update.timestamp,
    });
  }

  /**
   * Get location history
   */
  getLocationHistory(userId: string): LocationUpdate[] {
    return this.locationHistory.get(userId) || [];
  }

  /**
   * Calculate average speed from history
   */
  calculateAverageSpeed(userId: string, lastMinutes: number = 10): number {
    const history = this.getLocationHistory(userId);
    if (history.length < 2) return 30; // Default 30 km/h

    const now = new Date();
    const cutoff = new Date(now.getTime() - lastMinutes * 60 * 1000);

    const recentUpdates = history.filter(
      (update) => update.timestamp >= cutoff
    );

    if (recentUpdates.length < 2) return 30;

    let totalDistance = 0;
    let totalTime = 0;

    for (let i = 1; i < recentUpdates.length; i++) {
      const prev = recentUpdates[i - 1];
      const curr = recentUpdates[i];

      const distance = this.calculateDistance(
        prev.lat,
        prev.lng,
        curr.lat,
        curr.lng
      );

      const time =
        (curr.timestamp.getTime() - prev.timestamp.getTime()) / 1000 / 3600; // hours

      totalDistance += distance;
      totalTime += time;
    }

    if (totalTime === 0) return 30;

    const avgSpeed = totalDistance / totalTime;
    return Math.max(5, Math.min(avgSpeed, 80)); // 5-80 km/h arası
  }

  /**
   * Get optimized route for multiple waypoints
   * Uses local calculation, NO API CALL
   */
  async getOptimizedRoute(
    origin: { lat: number; lng: number },
    waypoints: Array<{ lat: number; lng: number; id: string }>,
    destination: { lat: number; lng: number }
  ): Promise<{
    order: string[];
    totalDistance: number;
    totalDuration: number;
  }> {
    // Nearest neighbor algorithm (greedy)
    const unvisited = [...waypoints];
    const order: string[] = [];
    let current = origin;
    let totalDistance = 0;

    while (unvisited.length > 0) {
      let nearest = unvisited[0];
      let minDistance = this.calculateDistance(
        current.lat,
        current.lng,
        nearest.lat,
        nearest.lng
      );

      for (let i = 1; i < unvisited.length; i++) {
        const distance = this.calculateDistance(
          current.lat,
          current.lng,
          unvisited[i].lat,
          unvisited[i].lng
        );

        if (distance < minDistance) {
          minDistance = distance;
          nearest = unvisited[i];
        }
      }

      order.push(nearest.id);
      totalDistance += minDistance;
      current = nearest;
      unvisited.splice(unvisited.indexOf(nearest), 1);
    }

    // Add final leg to destination
    totalDistance += this.calculateDistance(
      current.lat,
      current.lng,
      destination.lat,
      destination.lng
    );

    const totalDuration = calculateETA(totalDistance);

    console.log('🗺️ Route optimized locally (NO API CALL)');

    return {
      order,
      totalDistance,
      totalDuration,
    };
  }

  /**
   * Check if courier is near destination
   */
  isNearDestination(
    courierLat: number,
    courierLng: number,
    destLat: number,
    destLng: number,
    thresholdKm: number = 0.1 // 100 metre
  ): boolean {
    const distance = this.calculateDistance(
      courierLat,
      courierLng,
      destLat,
      destLng
    );
    return distance <= thresholdKm;
  }

  /**
   * Get bearing (direction) between two points
   */
  getBearing(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number {
    const dLon = toRad(lng2 - lng1);
    const y = Math.sin(dLon) * Math.cos(toRad(lat2));
    const x =
      Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
      Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
    const bearing = Math.atan2(y, x);
    return (bearing * 180) / Math.PI;
  }

  /**
   * Get direction text from bearing
   */
  getDirectionText(bearing: number): string {
    const directions = [
      'Kuzey',
      'Kuzeydoğu',
      'Doğu',
      'Güneydoğu',
      'Güney',
      'Güneybatı',
      'Batı',
      'Kuzeybatı',
    ];
    const index = Math.round(((bearing + 360) % 360) / 45) % 8;
    return directions[index];
  }

  /**
   * Estimate arrival time based on current speed and distance
   */
  estimateArrival(
    userId: string,
    destLat: number,
    destLng: number
  ): {
    eta: number; // dakika
    distance: number; // km
    speed: number; // km/h
  } {
    const history = this.getLocationHistory(userId);
    if (history.length === 0) {
      return { eta: 0, distance: 0, speed: 30 };
    }

    const lastLocation = history[history.length - 1];
    const distance = this.calculateDistance(
      lastLocation.lat,
      lastLocation.lng,
      destLat,
      destLng
    );

    const avgSpeed = this.calculateAverageSpeed(userId);
    const eta = calculateETA(distance, avgSpeed);

    return {
      eta,
      distance,
      speed: avgSpeed,
    };
  }

  /**
   * Clear old location history (cleanup)
   */
  clearOldHistory(userId: string, olderThanMinutes: number = 60): void {
    const history = this.locationHistory.get(userId);
    if (!history) return;

    const cutoff = new Date(Date.now() - olderThanMinutes * 60 * 1000);
    const filtered = history.filter((update) => update.timestamp >= cutoff);

    this.locationHistory.set(userId, filtered);
  }

  /**
   * Get location update interval (adaptive based on speed)
   */
  getUpdateInterval(speed: number): number {
    // Hızlı gidiyorsa daha sık güncelle
    if (speed > 50) return 5000; // 5 saniye
    if (speed > 30) return 10000; // 10 saniye
    return 15000; // 15 saniye
  }
}

export const advancedLocationService = new AdvancedLocationService();

/**
 * MALIYET OPTIMİZASYONU NOTLARI:
 * 
 * 1. Haversine Formula: Basit mesafe hesaplamaları için Google Maps API kullanmaz
 * 2. Cache: Rota bilgileri 30 dakika cache'lenir
 * 3. Local Calculation: ETA ve rota optimizasyonu local hesaplanır
 * 4. Adaptive Updates: Hıza göre güncelleme sıklığı ayarlanır
 * 5. History Limit: Sadece son 50 konum kaydı tutulur
 * 
 * Google Maps API sadece şu durumlarda kullanılır:
 * - Gerçek trafik durumu gerektiğinde (opsiyonel)
 * - Detaylı yol tarifi gerektiğinde (opsiyonel)
 * - Harita görselleştirme (zaten kullanılıyor)
 * 
 * Tahmini Maliyet:
 * - Haversine: $0 (local hesaplama)
 * - Cache hit: $0 (cache'den okuma)
 * - Cache miss: Kullanıcı isteğine bağlı (opsiyonel)
 */
