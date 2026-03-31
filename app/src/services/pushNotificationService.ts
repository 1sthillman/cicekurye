import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';
import { updateDocument } from '@/lib/firebase';

export interface NotificationPayload {
  type: 'new_order' | 'new_bid' | 'bid_accepted' | 'order_update' | 'delivery_update' | 'urgent';
  title: string;
  body: string;
  orderId?: string;
  userId?: string;
  data?: any;
}

class PushNotificationService {
  private isInitialized = false;
  private fcmToken: string | null = null;

  async initialize(userId: string, userRole: 'flowerist' | 'courier') {
    if (!Capacitor.isNativePlatform()) {
      console.log('Push notifications only work on native platforms');
      return;
    }

    if (this.isInitialized) return;

    try {
      // İzin iste
      let permStatus = await PushNotifications.checkPermissions();

      if (permStatus.receive === 'prompt') {
        permStatus = await PushNotifications.requestPermissions();
      }

      if (permStatus.receive !== 'granted') {
        console.warn('Push notification permission denied');
        return;
      }

      // Register for push notifications
      await PushNotifications.register();

      // Token alındığında
      PushNotifications.addListener('registration', async (token) => {
        console.log('Push registration success, token: ' + token.value);
        this.fcmToken = token.value;
        
        // Token'ı Firebase'e kaydet
        await this.saveFCMToken(userId, userRole, token.value);
      });

      // Token alınamadığında
      PushNotifications.addListener('registrationError', (error: any) => {
        console.error('Error on registration: ' + JSON.stringify(error));
      });

      // Bildirim alındığında (uygulama açıkken)
      PushNotifications.addListener('pushNotificationReceived', (notification) => {
        console.log('Push notification received: ', notification);
        
        // Özel işlemler yapılabilir
        this.handleNotificationReceived(notification);
      });

      // Bildirime tıklandığında
      PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
        console.log('Push notification action performed', notification);
        
        // Deep link ile ilgili sayfaya git
        this.handleNotificationTapped(notification);
      });

      this.isInitialized = true;
      console.log('Push notifications initialized successfully');
    } catch (error) {
      console.error('Error initializing push notifications:', error);
    }
  }

  private async saveFCMToken(userId: string, userRole: string, token: string) {
    try {
      await updateDocument('users', userId, {
        fcmToken: token,
        fcmTokenUpdatedAt: new Date(),
        platform: Capacitor.getPlatform()
      });
      console.log('FCM token saved to Firebase');
    } catch (error) {
      console.error('Error saving FCM token:', error);
    }
  }

  private handleNotificationReceived(notification: any) {
    const data = notification.data;
    const type = data?.type;

    // Bildirim tipine göre özel işlemler
    switch (type) {
      case 'new_order':
        // Yeni sipariş sesi çal
        this.playNotificationSound();
        break;
      case 'new_bid':
        // Yeni teklif sesi çal
        this.playNotificationSound();
        break;
      case 'bid_accepted':
        // Teklif kabul edildi sesi çal
        this.playNotificationSound();
        break;
      case 'delivery_update':
        // Teslimat güncelleme sesi çal
        this.playNotificationSound();
        break;
    }
  }

  private handleNotificationTapped(notification: any) {
    const data = notification.notification.data;
    const type = data?.type;
    const orderId = data?.orderId;

    // Deep link ile ilgili sayfaya git
    switch (type) {
      case 'new_order':
        // Kurye için: Müsait siparişler sayfasına git
        window.location.hash = '#available-orders';
        break;
      case 'new_bid':
        // Çiçekçi için: Siparişler sayfasına git
        window.location.hash = '#orders';
        break;
      case 'bid_accepted':
        // Kurye için: Teslimatlarım sayfasına git
        window.location.hash = '#my-deliveries';
        break;
      case 'order_update':
      case 'delivery_update':
        // İlgili sipariş detayına git
        if (orderId) {
          window.location.hash = `#order/${orderId}`;
        }
        break;
    }
  }

  private playNotificationSound() {
    // Native notification sound zaten çalıyor
    // Ek ses efekti eklenebilir
  }

  async sendNotification(payload: NotificationPayload) {
    // Bu fonksiyon backend'den çağrılacak
    // Burada sadece local notification gösterebiliriz
    console.log('Notification payload:', payload);
  }

  getFCMToken(): string | null {
    return this.fcmToken;
  }

  async unregister() {
    if (!Capacitor.isNativePlatform()) return;
    
    try {
      await PushNotifications.removeAllListeners();
      this.isInitialized = false;
      console.log('Push notifications unregistered');
    } catch (error) {
      console.error('Error unregistering push notifications:', error);
    }
  }
}

export const pushNotificationService = new PushNotificationService();

// Bildirim gönderme helper fonksiyonları (Backend'de kullanılacak)
export const notificationTemplates = {
  // KURYE İÇİN BİLDİRİMLER
  newOrderForCourier: (orderNumber: string, floweristName: string, deliveryFee: number): NotificationPayload => ({
    type: 'new_order',
    title: '🌸 Yeni Sipariş!',
    body: `${floweristName} - ${orderNumber} - ₺${deliveryFee} kurye ücreti`,
  }),

  // ÇİÇEKÇİ İÇİN BİLDİRİMLER
  newBidForFlowerist: (orderNumber: string, courierName: string, bidAmount: number): NotificationPayload => ({
    type: 'new_bid',
    title: '💰 Yeni Teklif Geldi!',
    body: `${courierName} - ${orderNumber} için ₺${bidAmount} teklif verdi`,
  }),

  bidAcceptedForCourier: (orderNumber: string, floweristName: string): NotificationPayload => ({
    type: 'bid_accepted',
    title: '✅ Teklifiniz Kabul Edildi!',
    body: `${floweristName} - ${orderNumber} siparişi için teklifinizi kabul etti`,
  }),

  orderPickedUp: (orderNumber: string, courierName: string): NotificationPayload => ({
    type: 'delivery_update',
    title: '📦 Sipariş Alındı',
    body: `${courierName} - ${orderNumber} siparişini aldı`,
  }),

  orderInTransit: (orderNumber: string, courierName: string): NotificationPayload => ({
    type: 'delivery_update',
    title: '🚗 Yolda',
    body: `${courierName} - ${orderNumber} siparişini teslim ediyor`,
  }),

  orderDelivered: (orderNumber: string, courierName: string): NotificationPayload => ({
    type: 'delivery_update',
    title: '✅ Teslim Edildi',
    body: `${courierName} - ${orderNumber} siparişini teslim etti`,
  }),

  orderCancelled: (orderNumber: string, reason: string): NotificationPayload => ({
    type: 'urgent',
    title: '❌ Sipariş İptal Edildi',
    body: `${orderNumber} - ${reason}`,
  }),
};
