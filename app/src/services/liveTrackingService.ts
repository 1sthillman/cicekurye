/**
 * Live Tracking Service
 * On-demand konum takibi - sadece izlendiğinde aktif
 * 
 * Çalışma Mantığı:
 * 1. Çiçekçi haritayı açar → Firebase'e "tracking request" yazar
 * 2. Kurye bu request'i görür → Konum göndermeye başlar (5 saniyede bir)
 * 3. Çiçekçi haritayı kapatır → Request silinir
 * 4. Kurye request olmadığını görür → Konum göndermeyi durdurur
 */

import { subscribeToCollection, updateDocument, deleteDocument, createDocument } from '@/lib/firebase';

interface TrackingRequest {
  id: string;
  orderId: string;
  courierId: string;
  floweristId: string;
  requestedAt: Date;
  expiresAt: Date;
}

interface CourierLocation {
  lat: number;
  lng: number;
  timestamp: Date;
  accuracy: number;
}

class LiveTrackingService {
  public activeTracking: Map<string, number> = new Map(); // orderId -> intervalId
  private trackingListeners: Map<string, () => void> = new Map(); // orderId -> unsubscribe

  /**
   * ÇİÇEKÇİ: Konum takibi başlat (harita açıldığında)
   */
  async requestTracking(orderId: string, courierId: string, floweristId: string): Promise<string> {
    try {
      const requestId = await createDocument('tracking_requests', {
        orderId,
        courierId,
        floweristId,
        requestedAt: new Date(),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 dakika sonra otomatik sil
      });

      return requestId;
    } catch (error) {
      throw error;
    }
  }

  /**
   * ÇİÇEKÇİ: Konum takibini durdur (harita kapandığında)
   */
  async stopTracking(requestId: string): Promise<void> {
    try {
      await deleteDocument('tracking_requests', requestId);
    } catch (error) {
      // Sessizce hata yut
    }
  }

  /**
   * ÇİÇEKÇİ: Kurye konumunu dinle (real-time)
   */
  subscribeToLocation(
    orderId: string,
    callback: (location: CourierLocation | null) => void
  ): () => void {
    const unsubscribe = subscribeToCollection(
      'courier_locations',
      (locations) => {
        const location = locations.find((loc: any) => loc.orderId === orderId);
        if (location) {
          callback({
            lat: location.lat,
            lng: location.lng,
            timestamp: location.timestamp?.toDate() || new Date(),
            accuracy: location.accuracy || 0,
          });
        } else {
          callback(null);
        }
      },
      [{ field: 'orderId', operator: '==', value: orderId }]
    );

    this.trackingListeners.set(orderId, unsubscribe);
    return unsubscribe;
  }

  /**
   * KURYE: Tracking request'leri dinle
   */
  subscribeToTrackingRequests(
    courierId: string,
    onRequestChange: (requests: TrackingRequest[]) => void
  ): () => void {
    return subscribeToCollection(
      'tracking_requests',
      (requests) => {
        const formattedRequests = requests.map((req: any) => ({
          id: req.id,
          orderId: req.orderId,
          courierId: req.courierId,
          floweristId: req.floweristId,
          requestedAt: req.requestedAt?.toDate() || new Date(),
          expiresAt: req.expiresAt?.toDate() || new Date(),
        }));

        onRequestChange(formattedRequests);
      },
      [{ field: 'courierId', operator: '==', value: courierId }]
    );
  }

  /**
   * KURYE: Aktif tracking için konum göndermeye başla
   * Sadece aktif teslimat varsa çalışır
   */
  startSendingLocation(orderId: string, courierId: string): void {
    // Zaten aktifse durdur
    if (this.activeTracking.has(orderId)) {
      return;
    }

    console.log(`📍 Konum gönderimi başlatıldı: ${orderId}`);

    // İlk konumu hemen gönder
    this.sendCurrentLocation(orderId, courierId);

    // Her 10 saniyede bir konum gönder (Firebase optimizasyonu)
    const intervalId = window.setInterval(() => {
      this.sendCurrentLocation(orderId, courierId);
    }, 10000); // 5000'den 10000'e çıkarıldı

    this.activeTracking.set(orderId, intervalId);
  }

  /**
   * KURYE: Konum göndermeyi durdur
   */
  stopSendingLocation(orderId: string): void {
    const intervalId = this.activeTracking.get(orderId);
    if (intervalId) {
      console.log(`🛑 Konum gönderimi durduruldu: ${orderId}`);
      clearInterval(intervalId);
      this.activeTracking.delete(orderId);

      // Firebase'den location'ı sil
      this.deleteLocation(orderId);
    }
  }

  /**
   * KURYE: Mevcut konumu Firebase'e gönder
   */
  private async sendCurrentLocation(orderId: string, courierId: string): Promise<void> {
    try {
      const position = await this.getCurrentPosition();
      
      // updateDocument yerine setDocument kullan (create or update)
      const { setDocument } = await import('@/lib/firebase');
      
      await setDocument('courier_locations', orderId, {
        orderId,
        courierId,
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: new Date(),
      });
    } catch (error) {
      // Sessizce hata yut - log spam'i önle
    }
  }

  /**
   * Konum sil
   */
  private async deleteLocation(orderId: string): Promise<void> {
    try {
      await deleteDocument('courier_locations', orderId);
    } catch (error) {
      console.error('❌ Location silme hatası:', error);
    }
  }

  /**
   * Mevcut konumu al (daha uzun timeout)
   */
  private getCurrentPosition(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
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

  /**
   * Tüm aktif tracking'leri temizle
   */
  cleanup(): void {
    // Tüm interval'leri durdur
    this.activeTracking.forEach((intervalId, orderId) => {
      clearInterval(intervalId);
      this.deleteLocation(orderId);
    });
    this.activeTracking.clear();

    // Tüm listener'ları kaldır
    this.trackingListeners.forEach((unsubscribe) => {
      unsubscribe();
    });
    this.trackingListeners.clear();
  }
}

export const liveTrackingService = new LiveTrackingService();
export type { TrackingRequest, CourierLocation };
