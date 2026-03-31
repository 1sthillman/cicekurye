import { createDocument } from '@/lib/firebase';

interface NotificationData {
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'delivery' | 'payment' | 'review' | 'info' | 'success' | 'warning' | 'error';
  priority?: 'low' | 'normal' | 'high';
  data?: {
    orderId?: string;
    orderNumber?: string;
    amount?: number;
    bidAmount?: number;
    courierName?: string;
    floweristName?: string;
    rating?: number;
  };
}

export const orderNotificationService = {
  // Çiçekçi: Yeni sipariş oluşturuldu
  async notifyNewOrder(floweristId: string, orderNumber: string, orderId: string, deliveryFee: number) {
    await createDocument('notifications', {
      userId: floweristId,
      title: '📦 Yeni Sipariş Alındı',
      message: `${orderNumber} numaralı yeni bir sipariş oluşturuldu. Teslimat ücreti: ₺${deliveryFee.toFixed(2)}`,
      type: 'order',
      priority: 'high',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
        amount: deliveryFee,
      },
    });
  },

  // Çiçekçi: Siparişe teklif geldi
  async notifyBidReceived(floweristId: string, orderNumber: string, orderId: string, courierName: string, bidAmount: number) {
    await createDocument('notifications', {
      userId: floweristId,
      title: '💰 Yeni Teklif Geldi',
      message: `${courierName} kuryesi ${orderNumber} numaralı siparişinize ₺${bidAmount.toFixed(2)} teklif verdi.`,
      type: 'delivery',
      priority: 'high',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
        bidAmount,
        courierName,
      },
    });
  },

  // Kurye: Teklif kabul edildi
  async notifyBidAccepted(courierId: string, orderNumber: string, orderId: string, floweristName: string, bidAmount: number) {
    await createDocument('notifications', {
      userId: courierId,
      title: '✅ Teklifiniz Kabul Edildi',
      message: `${floweristName} çiçekçisi ${orderNumber} numaralı sipariş için ₺${bidAmount.toFixed(2)} teklifinizi kabul etti. Teslimat başlayabilir!`,
      type: 'success',
      priority: 'high',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
        bidAmount,
        floweristName,
      },
    });
  },

  // Kurye: Teklif reddedildi
  async notifyBidRejected(courierId: string, orderNumber: string, orderId: string, floweristName: string) {
    await createDocument('notifications', {
      userId: courierId,
      title: '❌ Teklifiniz Reddedildi',
      message: `${floweristName} çiçekçisi ${orderNumber} numaralı sipariş için teklifinizi reddetti.`,
      type: 'warning',
      priority: 'normal',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
        floweristName,
      },
    });
  },

  // Çiçekçi: Kurye siparişi aldı
  async notifyOrderPickedUp(floweristId: string, orderNumber: string, orderId: string, courierName: string) {
    await createDocument('notifications', {
      userId: floweristId,
      title: '🚚 Sipariş Alındı',
      message: `${courierName} kuryesi ${orderNumber} numaralı siparişi aldı ve yola çıktı.`,
      type: 'delivery',
      priority: 'normal',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
        courierName,
      },
    });
  },

  // Çiçekçi: Sipariş teslim edildi
  async notifyOrderDelivered(floweristId: string, orderNumber: string, orderId: string, courierName: string) {
    await createDocument('notifications', {
      userId: floweristId,
      title: '✅ Sipariş Teslim Edildi',
      message: `${courierName} kuryesi ${orderNumber} numaralı siparişi başarıyla teslim etti.`,
      type: 'success',
      priority: 'normal',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
        courierName,
      },
    });
  },

  // Kurye: Sipariş teslim edildi (ödeme bilgisi)
  async notifyDeliveryCompleted(courierId: string, orderNumber: string, orderId: string, earnings: number) {
    await createDocument('notifications', {
      userId: courierId,
      title: '💰 Teslimat Tamamlandı',
      message: `${orderNumber} numaralı siparişi başarıyla teslim ettiniz. Kazancınız: ₺${earnings.toFixed(2)}`,
      type: 'payment',
      priority: 'normal',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
        amount: earnings,
      },
    });
  },

  // Çiçekçi: Ödeme alındı
  async notifyPaymentReceived(floweristId: string, amount: number, orderNumber?: string) {
    await createDocument('notifications', {
      userId: floweristId,
      title: '💳 Ödeme Alındı',
      message: orderNumber 
        ? `${orderNumber} numaralı sipariş için ₺${amount.toFixed(2)} ödeme hesabınıza yatırıldı.`
        : `₺${amount.toFixed(2)} ödeme hesabınıza yatırıldı.`,
      type: 'payment',
      priority: 'normal',
      isRead: false,
      createdAt: new Date(),
      data: {
        amount,
        orderNumber,
      },
    });
  },

  // Kurye: Ödeme alındı
  async notifyCourierPayment(courierId: string, amount: number, orderNumber?: string) {
    await createDocument('notifications', {
      userId: courierId,
      title: '💰 Ödeme Alındı',
      message: orderNumber 
        ? `${orderNumber} numaralı teslimat için ₺${amount.toFixed(2)} kazancınız hesabınıza eklendi.`
        : `₺${amount.toFixed(2)} kazancınız hesabınıza eklendi.`,
      type: 'payment',
      priority: 'normal',
      isRead: false,
      createdAt: new Date(),
      data: {
        amount,
        orderNumber,
      },
    });
  },

  // Çiçekçi: Değerlendirme alındı
  async notifyReviewReceived(floweristId: string, rating: number, orderNumber: string, orderId: string) {
    await createDocument('notifications', {
      userId: floweristId,
      title: '⭐ Yeni Değerlendirme',
      message: `${orderNumber} numaralı siparişiniz için ${rating} yıldız değerlendirme aldınız.`,
      type: 'review',
      priority: 'low',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
        rating,
      },
    });
  },

  // Kurye: Değerlendirme alındı
  async notifyCourierReview(courierId: string, rating: number, orderNumber: string, orderId: string) {
    await createDocument('notifications', {
      userId: courierId,
      title: '⭐ Yeni Değerlendirme',
      message: `${orderNumber} numaralı teslimatınız için ${rating} yıldız değerlendirme aldınız.`,
      type: 'review',
      priority: 'low',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
        rating,
      },
    });
  },

  // Sipariş iptal edildi
  async notifyOrderCancelled(userId: string, orderNumber: string, orderId: string, reason: string) {
    await createDocument('notifications', {
      userId,
      title: '❌ Sipariş İptal Edildi',
      message: `${orderNumber} numaralı sipariş iptal edildi. Sebep: ${reason}`,
      type: 'warning',
      priority: 'high',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderId,
        orderNumber,
      },
    });
  },

  // Genel bildirim
  async sendCustomNotification(data: NotificationData) {
    await createDocument('notifications', {
      ...data,
      isRead: false,
      createdAt: new Date(),
    });
  },
};
