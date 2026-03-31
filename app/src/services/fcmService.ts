/**
 * Firebase Cloud Messaging Service (Web)
 * Push notifications for web browsers
 */

import { getMessaging, getToken, onMessage, type Messaging } from 'firebase/messaging';
import { app, isFirebaseConfigured } from '@/lib/firebase';
import { updateDocument } from '@/lib/firebase';

class FCMService {
  private messaging: Messaging | null = null;
  private fcmToken: string | null = null;
  private isInitialized = false;

  /**
   * Initialize FCM for web
   */
  async initialize(userId: string, userRole: 'flowerist' | 'courier'): Promise<boolean> {
    if (!isFirebaseConfigured) {
      console.warn('Firebase not configured');
      return false;
    }

    if (this.isInitialized) {
      console.log('FCM already initialized');
      return true;
    }

    try {
      // Check if service worker is supported
      if (!('serviceWorker' in navigator)) {
        console.warn('Service Worker not supported');
        return false;
      }

      // Check if notifications are supported
      if (!('Notification' in window)) {
        console.warn('Notifications not supported');
        return false;
      }

      // Initialize messaging
      this.messaging = getMessaging(app);

      // Request permission
      const permission = await Notification.requestPermission();
      
      if (permission !== 'granted') {
        console.warn('Notification permission denied');
        return false;
      }

      // Get FCM token
      const token = await getToken(this.messaging, {
        vapidKey: 'YOUR_VAPID_KEY' // Firebase Console > Project Settings > Cloud Messaging > Web Push certificates
      });

      if (token) {
        this.fcmToken = token;
        console.log('✅ FCM Token:', token);

        // Save token to Firestore
        await this.saveFCMToken(userId, userRole, token);

        // Listen for foreground messages
        this.setupForegroundListener();

        this.isInitialized = true;
        return true;
      } else {
        console.warn('No FCM token available');
        return false;
      }
    } catch (error) {
      console.error('❌ FCM initialization error:', error);
      return false;
    }
  }

  /**
   * Save FCM token to Firestore
   */
  private async saveFCMToken(userId: string, userRole: string, token: string): Promise<void> {
    try {
      await updateDocument('users', userId, {
        fcmToken: token,
        fcmTokenUpdatedAt: new Date(),
        platform: 'web',
        userRole: userRole
      });
      console.log('✅ FCM token saved to Firestore');
    } catch (error) {
      console.error('❌ Error saving FCM token:', error);
    }
  }

  /**
   * Setup foreground message listener
   */
  private setupForegroundListener(): void {
    if (!this.messaging) return;

    onMessage(this.messaging, (payload) => {
      console.log('📬 Foreground message received:', payload);

      const notificationTitle = payload.notification?.title || 'ÇiçekKurye';
      const notificationOptions = {
        body: payload.notification?.body || '',
        icon: '/icon-192.png',
        badge: '/badge-72.png',
        tag: payload.data?.type || 'default',
        data: payload.data,
        requireInteraction: true
      };

      // Show notification
      if (Notification.permission === 'granted') {
        new Notification(notificationTitle, notificationOptions);
      }

      // Play sound
      this.playNotificationSound();

      // Custom handler
      this.handleForegroundNotification(payload);
    });
  }

  /**
   * Handle foreground notification
   */
  private handleForegroundNotification(payload: any): void {
    const data = payload.data;
    const type = data?.type;

    // Dispatch custom event for app to handle
    window.dispatchEvent(new CustomEvent('fcm-notification', {
      detail: {
        type,
        data,
        payload
      }
    }));
  }

  /**
   * Play notification sound
   */
  private playNotificationSound(): void {
    try {
      const audio = new Audio('/notification.mp3');
      audio.volume = 0.5;
      audio.play().catch(err => console.warn('Could not play sound:', err));
    } catch (error) {
      console.warn('Notification sound error:', error);
    }
  }

  /**
   * Get current FCM token
   */
  getToken(): string | null {
    return this.fcmToken;
  }

  /**
   * Check if FCM is initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Unregister FCM
   */
  async unregister(): Promise<void> {
    this.isInitialized = false;
    this.fcmToken = null;
    this.messaging = null;
    console.log('FCM unregistered');
  }
}

export const fcmService = new FCMService();

/**
 * Notification templates for different events
 */
export const notificationTemplates = {
  // KURYE İÇİN BİLDİRİMLER
  newOrderForCourier: (orderNumber: string, floweristName: string, deliveryFee: number) => ({
    title: '🌸 Yeni Sipariş!',
    body: `${floweristName} - ${orderNumber} - ₺${deliveryFee} kurye ücreti`,
    data: {
      type: 'new_order',
      orderNumber,
      floweristName,
      deliveryFee: deliveryFee.toString()
    }
  }),

  // ÇİÇEKÇİ İÇİN BİLDİRİMLER
  newBidForFlowerist: (orderNumber: string, courierName: string, bidAmount: number) => ({
    title: '💰 Yeni Teklif Geldi!',
    body: `${courierName} - ${orderNumber} için ₺${bidAmount} teklif verdi`,
    data: {
      type: 'new_bid',
      orderNumber,
      courierName,
      bidAmount: bidAmount.toString()
    }
  }),

  bidAcceptedForCourier: (orderNumber: string, floweristName: string) => ({
    title: '✅ Teklifiniz Kabul Edildi!',
    body: `${floweristName} - ${orderNumber} siparişi için teklifinizi kabul etti`,
    data: {
      type: 'bid_accepted',
      orderNumber,
      floweristName
    }
  }),

  orderPickedUp: (orderNumber: string, courierName: string) => ({
    title: '📦 Sipariş Alındı',
    body: `${courierName} - ${orderNumber} siparişini aldı`,
    data: {
      type: 'delivery_update',
      status: 'picked_up',
      orderNumber,
      courierName
    }
  }),

  orderInTransit: (orderNumber: string, courierName: string) => ({
    title: '🚗 Yolda',
    body: `${courierName} - ${orderNumber} siparişini teslim ediyor`,
    data: {
      type: 'delivery_update',
      status: 'in_transit',
      orderNumber,
      courierName
    }
  }),

  orderDelivered: (orderNumber: string, courierName: string) => ({
    title: '✅ Teslim Edildi',
    body: `${courierName} - ${orderNumber} siparişini teslim etti`,
    data: {
      type: 'delivery_update',
      status: 'delivered',
      orderNumber,
      courierName
    }
  }),

  orderCancelled: (orderNumber: string, reason: string) => ({
    title: '❌ Sipariş İptal Edildi',
    body: `${orderNumber} - ${reason}`,
    data: {
      type: 'urgent',
      status: 'cancelled',
      orderNumber,
      reason
    }
  }),
};

/**
 * Helper function to send notification (Backend'de kullanılacak)
 * Bu fonksiyon Firebase Cloud Functions'da implement edilmeli
 */
export interface SendNotificationParams {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

// Bu fonksiyon sadece type definition için
// Gerçek implementation Firebase Cloud Functions'da olacak
export const sendNotificationToUser = async (params: SendNotificationParams): Promise<void> => {
  console.log('Send notification:', params);
  // Bu fonksiyon backend'de implement edilecek
  // Firebase Cloud Functions kullanarak FCM API'ye istek atılacak
};
