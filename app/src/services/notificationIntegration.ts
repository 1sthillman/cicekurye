/**
 * Notification Integration Service
 * Centralized notification sending for orders and bids
 */

import { notificationTemplates } from './fcmService';

/**
 * Send notification to user
 * This will be called from orderService and bidService
 * 
 * NOTE: Bu fonksiyon şu anda sadece client-side notification gösterir
 * Production'da Firebase Cloud Functions kullanılarak backend'den gönderilmeli
 */
export async function sendNotification(params: {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, string>;
  type?: 'new_order' | 'new_bid' | 'bid_accepted' | 'delivery_update' | 'urgent';
}): Promise<void> {
  try {
    // Client-side notification (foreground)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(params.title, {
        body: params.body,
        icon: '/icon-192.png',
        badge: '/badge-72.png',
        tag: params.type || 'default',
        data: params.data,
        requireInteraction: true
      });
      
      // Play sound
      try {
        const audio = new Audio('/notification.mp3');
        audio.volume = 0.5;
        audio.play().catch(() => {});
      } catch (e) {}
    }
    
    // TODO: Backend notification (Firebase Cloud Functions)
    // Bu kısım Firebase Cloud Functions ile implement edilecek
    // Cloud Functions, FCM API kullanarak push notification gönderecek
    
    console.log('📬 Notification sent:', {
      userId: params.userId,
      title: params.title,
      type: params.type
    });
  } catch (error) {
    console.error('❌ Notification error:', error);
  }
}

/**
 * Notification helpers for different events
 */
export const notificationHelpers = {
  // KURYE İÇİN BİLDİRİMLER
  async notifyNewOrderToCouriers(
    courierIds: string[],
    orderNumber: string,
    floweristName: string,
    deliveryFee: number
  ): Promise<void> {
    const template = notificationTemplates.newOrderForCourier(orderNumber, floweristName, deliveryFee);
    
    for (const courierId of courierIds) {
      await sendNotification({
        userId: courierId,
        title: template.title,
        body: template.body,
        data: template.data,
        type: 'new_order'
      });
    }
  },

  // ÇİÇEKÇİ İÇİN BİLDİRİMLER
  async notifyNewBidToFlowerist(
    floweristId: string,
    orderNumber: string,
    courierName: string,
    bidAmount: number
  ): Promise<void> {
    const template = notificationTemplates.newBidForFlowerist(orderNumber, courierName, bidAmount);
    
    await sendNotification({
      userId: floweristId,
      title: template.title,
      body: template.body,
      data: template.data,
      type: 'new_bid'
    });
  },

  async notifyBidAcceptedToCourier(
    courierId: string,
    orderNumber: string,
    floweristName: string
  ): Promise<void> {
    const template = notificationTemplates.bidAcceptedForCourier(orderNumber, floweristName);
    
    await sendNotification({
      userId: courierId,
      title: template.title,
      body: template.body,
      data: template.data,
      type: 'bid_accepted'
    });
  },

  async notifyOrderPickedUp(
    floweristId: string,
    orderNumber: string,
    courierName: string
  ): Promise<void> {
    const template = notificationTemplates.orderPickedUp(orderNumber, courierName);
    
    await sendNotification({
      userId: floweristId,
      title: template.title,
      body: template.body,
      data: template.data,
      type: 'delivery_update'
    });
  },

  async notifyOrderInTransit(
    floweristId: string,
    orderNumber: string,
    courierName: string
  ): Promise<void> {
    const template = notificationTemplates.orderInTransit(orderNumber, courierName);
    
    await sendNotification({
      userId: floweristId,
      title: template.title,
      body: template.body,
      data: template.data,
      type: 'delivery_update'
    });
  },

  async notifyOrderDelivered(
    floweristId: string,
    orderNumber: string,
    courierName: string
  ): Promise<void> {
    const template = notificationTemplates.orderDelivered(orderNumber, courierName);
    
    await sendNotification({
      userId: floweristId,
      title: template.title,
      body: template.body,
      data: template.data,
      type: 'delivery_update'
    });
  },

  async notifyOrderCancelled(
    userId: string,
    orderNumber: string,
    reason: string
  ): Promise<void> {
    const template = notificationTemplates.orderCancelled(orderNumber, reason);
    
    await sendNotification({
      userId: userId,
      title: template.title,
      body: template.body,
      data: template.data,
      type: 'urgent'
    });
  },
};
