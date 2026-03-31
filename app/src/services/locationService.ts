// Location tracking service with continuous background tracking
class LocationService {
  private watchId: number | null = null;
  private currentPosition: GeolocationPosition | null = null;
  private callbacks: Set<(position: GeolocationPosition) => void> = new Set();
  private permissionStatus: PermissionStatus | null = null;
  private isTracking: boolean = false;

  // Request location permission with detailed feedback
  async requestLocationPermission(courierId?: string): Promise<{
    granted: boolean;
    message: string;
  }> {
    if (!navigator.geolocation) {
      return {
        granted: false,
        message: 'Tarayıcınız konum özelliğini desteklemiyor'
      };
    }

    try {
      // Önce düşük timeout ile hızlı konum al
      const position = await this.getQuickPosition();
      this.currentPosition = position;

      // Otomatik olarak sürekli takibi başlat (courierId ile)
      this.startContinuousTracking(courierId);

      return {
        granted: true,
        message: 'Konum izni başarıyla alındı'
      };
    } catch (error: any) {
      
      let message = 'Konum izni alınamadı';
      if (error.code === 1) {
        message = 'Konum izni reddedildi. Lütfen tarayıcı ayarlarından izin verin.';
      } else if (error.code === 2) {
        message = 'Konum bilgisi alınamadı. GPS açık mı kontrol edin.';
      } else if (error.code === 3) {
        message = 'Konum isteği zaman aşımına uğradı. Tekrar deneyin.';
      }

      return {
        granted: false,
        message
      };
    }
  }

  // Hızlı konum al (düşük timeout, cached konum kabul et)
  private async getQuickPosition(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        resolve,
        reject,
        {
          enableHighAccuracy: false, // Hızlı sonuç için
          timeout: 5000, // 5 saniye
          maximumAge: 30000, // 30 saniye önce alınmış konum kabul
        }
      );
    });
  }

  // Start continuous background tracking with Firebase updates
  private startContinuousTracking(courierId?: string): void {
    if (this.isTracking) return;
    
    this.isTracking = true;
    let lastFirebaseUpdate = 0;
    const FIREBASE_UPDATE_INTERVAL = 30000; // 30 saniye

    if (this.watchId === null) {
      this.watchId = navigator.geolocation.watchPosition(
        async (position) => {
          this.currentPosition = position;
          
          const now = Date.now();
          
          // Callback'leri her zaman çağır (UI güncellemesi için)
          this.callbacks.forEach(cb => cb(position));
          
          // Firebase'e sadece 30 saniyede bir yaz (eğer courierId varsa)
          if (courierId && now - lastFirebaseUpdate > FIREBASE_UPDATE_INTERVAL) {
            try {
              const { updateDocument } = await import('@/lib/firebase');
              await updateDocument('users', courierId, {
                currentLat: position.coords.latitude,
                currentLng: position.coords.longitude,
                lastLocationUpdate: new Date(),
              });
              
              lastFirebaseUpdate = now;
            } catch (error) {
              console.error('❌ Firebase konum güncelleme hatası:', error);
            }
          }
        },
        (error) => {
          console.error('❌ Konum takip hatası:', error);
          // Hata olsa bile tracking'i durdurmayalım, tekrar denesin
        },
        {
          enableHighAccuracy: true, // GPS kullan
          timeout: 15000, // 15 saniye timeout (daha uzun)
          maximumAge: 5000, // 5 saniye önce alınmış konum kabul
        }
      );
    }
  }

  // Stop all tracking
  private stopAllTracking(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.isTracking = false;
  }

  // Start watching location (for components)
  startWatching(callback: (position: GeolocationPosition) => void, courierId?: string): void {
    if (!navigator.geolocation) {
      return;
    }

    this.callbacks.add(callback);

    // Start continuous tracking if not already started
    if (!this.isTracking) {
      this.startContinuousTracking(courierId);
    } else if (this.currentPosition) {
      // Immediately call with current position
      callback(this.currentPosition);
    }
  }

  // Stop watching location (for components)
  stopWatching(callback: (position: GeolocationPosition) => void): void {
    this.callbacks.delete(callback);

    // Don't stop tracking even if no callbacks - keep background tracking
    // Only stop if explicitly requested
  }

  // Force stop (for logout, etc.)
  forceStop(): void {
    this.callbacks.clear();
    this.stopAllTracking();
  }

  // Get current position once
  async getCurrentPosition(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        resolve,
        reject,
        {
          enableHighAccuracy: true,
          timeout: 15000, // 15 saniye (daha uzun)
          maximumAge: 5000, // 5 saniye önce alınmış konum kabul
        }
      );
    });
  }

  // Get last known position
  getLastKnownPosition(): GeolocationPosition | null {
    return this.currentPosition;
  }

  // Check if tracking is active
  isTrackingActive(): boolean {
    return this.isTracking;
  }

  /**
   * PROFESYONEL MESAFE HESAPLAMA - OSRM API
   * Gerçek yol mesafesini hesaplar (kuş uçuşu değil!)
   */
  async calculateRealDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): Promise<{
    distance: number; // km cinsinden
    duration: number; // dakika cinsinden
    success: boolean;
  }> {
    try {
      // OSRM API - Ücretsiz ve hızlı
      const url = `https://router.project-osrm.org/route/v1/driving/${lng1},${lat1};${lng2},${lat2}?overview=false`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const distanceKm = route.distance / 1000; // metre'den km'ye
        const durationMin = route.duration / 60; // saniye'den dakikaya

        return {
          distance: Math.round(distanceKm * 10) / 10, // 0.1 km hassasiyetle
          duration: Math.round(durationMin),
          success: true
        };
      }

      // API başarısız olursa Haversine'e düş
      return this.fallbackToHaversine(lat1, lng1, lat2, lng2);

    } catch (error) {
      // Hata durumunda Haversine'e düş
      return this.fallbackToHaversine(lat1, lng1, lat2, lng2);
    }
  }

  /**
   * Yedek mesafe hesaplama - Haversine formülü
   * Kuş uçuşu mesafe + %30 yol katsayısı
   */
  private fallbackToHaversine(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): {
    distance: number;
    duration: number;
    success: boolean;
  } {
    const straightDistance = this.calculateDistance(lat1, lng1, lat2, lng2);
    // Şehir içi yollar için %30 ekleme (gerçekçi)
    const roadDistance = straightDistance * 1.3;
    // Ortalama 30 km/s hız varsayımı
    const duration = (roadDistance / 30) * 60; // dakika

    return {
      distance: Math.round(roadDistance * 10) / 10,
      duration: Math.round(duration),
      success: false // API kullanılmadı
    };
  }

  /**
   * ESKİ METOD - Sadece kuş uçuşu (Haversine)
   * Artık sadece yedek olarak kullanılıyor
   */
  calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Check if user is near a location (within radius in meters)
  isNearLocation(
    userLat: number,
    userLng: number,
    targetLat: number,
    targetLng: number,
    radiusMeters: number = 100
  ): boolean {
    const distance = this.calculateDistance(userLat, userLng, targetLat, targetLng);
    return distance * 1000 <= radiusMeters; // Convert km to meters
  }
}

export const locationService = new LocationService();
