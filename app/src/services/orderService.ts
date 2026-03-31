import type { Order, OrderStatus } from '@/types';
import { 
  db, 
  createDocument, 
  queryDocuments, 
  updateDocument,
  subscribeToCollection,
  uploadFile,
  convertTimestamp
} from '@/lib/firebase';
import {
  putData,
  getDataByIndex,
  STORES,
} from '@/lib/indexedDB';
import {
  canUseFirebase,
  trackRead,
  trackWrite,
} from '@/services/firebaseOptimizationService';
import {
  syncOrders,
  getOrders as getOrdersFromIndexedDB,
  subscribeToActiveOrders,
  addToOfflineQueue,
} from '@/services/hybridDataService';
import { syncEngine } from '@/services/syncEngine';
import { firebaseMonitor } from '@/services/firebaseMonitor';
import { notificationHelpers } from '@/services/notificationIntegration';

// Check if Firebase is configured
const isFirebaseConfigured = !!db;

// Mock orders data (fallback when Firebase not configured)
const mockOrders: Order[] = [
  {
    id: 'order1',
    orderNumber: 'CK-2024-001',
    floweristId: 'user_flowerist',
    floweristName: 'Gül Bahçesi',
    shopLat: 41.0082,
    shopLng: 28.9784,
    courierId: 'user_courier',
    courierName: 'Ahmet Yılmaz',
    customerName: 'Ayşe Demir',
    customerPhone: '+90 532 123 4567',
    deliveryAddress: 'Kadıköy Moda, Caferağa Mahallesi, İstanbul',
    deliveryLat: 40.9902,
    deliveryLng: 29.0241,
    deliveryDate: new Date(),
    deliveryTimeSlot: '14:00-16:00',
    items: [
      {
        id: 'item1',
        name: 'Kırmızı Gül Buketi',
        description: '11 adet kırmızı gül',
        quantity: 1,
      },
    ],
    totalAmount: 0,
    deliveryFee: 45,
    maxDeliveryFee: 50,
    status: 'delivered',
    paymentStatus: 'paid',
    estimatedTime: 25,
    distance: 3.2,
    notes: 'Lütfen kapıya bırakın',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    pickedUpAt: new Date('2024-01-15'),
    deliveredAt: new Date('2024-01-15'),
  },
  {
    id: 'order2',
    orderNumber: 'CK-2024-002',
    floweristId: 'user_flowerist',
    floweristName: 'Gül Bahçesi',
    shopLat: 41.0082,
    shopLng: 28.9784,
    customerName: 'Mehmet Kaya',
    customerPhone: '+90 532 987 6543',
    deliveryAddress: 'Beşiktaş, Ortaköy Mahallesi, İstanbul',
    deliveryLat: 41.0422,
    deliveryLng: 29.0089,
    deliveryDate: new Date(),
    deliveryTimeSlot: '16:00-18:00',
    items: [
      {
        id: 'item2',
        name: 'Beyaz Lilyum',
        description: 'Premium lilyum aranjmanı',
        quantity: 2,
      },
    ],
    totalAmount: 0,
    deliveryFee: 50,
    maxDeliveryFee: 60,
    status: 'pending',
    paymentStatus: 'pending',
    estimatedTime: 30,
    distance: 4.5,
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
  },
  {
    id: 'order3',
    orderNumber: 'CK-2024-003',
    floweristId: 'user_flowerist',
    floweristName: 'Gül Bahçesi',
    shopLat: 41.0082,
    shopLng: 28.9784,
    customerName: 'Zeynep Yıldız',
    customerPhone: '+90 532 456 7890',
    deliveryAddress: 'Şişli, Nişantaşı, İstanbul',
    deliveryLat: 41.0460,
    deliveryLng: 28.9940,
    deliveryDate: new Date(),
    deliveryTimeSlot: '10:00-12:00',
    items: [
      {
        id: 'item3',
        name: 'Karışık Buket',
        description: 'Mevsim çiçekleri',
        quantity: 1,
      },
    ],
    totalAmount: 0,
    deliveryFee: 55,
    maxDeliveryFee: 70,
    status: 'pending',
    paymentStatus: 'pending',
    estimatedTime: 35,
    distance: 5.8,
    notes: 'Saat 11:00\'den önce teslim edilmeli',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const orderService = {
  // Create new order
  async createOrder(orderData: Partial<Order>, images?: File[]): Promise<string> {
    if (!isFirebaseConfigured) {
      // Mock mode
      const newOrder: Order = {
        id: `order_${Date.now()}`,
        orderNumber: `CK-2024-${String(mockOrders.length + 1).padStart(3, '0')}`,
        ...orderData,
        status: 'pending',
        paymentStatus: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Order;
      
      mockOrders.push(newOrder);
      return newOrder.id;
    }

    // Firebase mode
    const orderNumber = `CK-${Date.now()}`;
    
    // Upload images if provided and update items with URLs
    if (images && images.length > 0 && orderData.items) {
      const uploadPromises = images.map((image, index) => 
        uploadFile(image, `orders/${orderNumber}/${index}_${Date.now()}.jpg`)
      );
      const imageUrls = await Promise.all(uploadPromises);
      
      // Update items with uploaded image URLs
      orderData.items = orderData.items.map((item, index) => ({
        ...item,
        image: imageUrls[index] || item.image,
      }));
    }

    const finalData = {
      ...orderData,
      orderNumber,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
      version: 1,
    };

    // CRITICAL: ALWAYS save to Firebase directly - NO temp IDs for new orders
    try {
      const orderId = await createDocument('orders', finalData);
      firebaseMonitor.trackWrite();
      console.log('✅ Sipariş Firebase\'e kaydedildi:', orderId);
      return orderId;
    } catch (error) {
      console.error('❌ Firebase kayıt hatası:', error);
      // Retry once more
      try {
        console.log('🔄 Tekrar deneniyor...');
        const orderId = await createDocument('orders', finalData);
        firebaseMonitor.trackWrite();
        console.log('✅ İkinci denemede başarılı:', orderId);
        return orderId;
      } catch (retryError) {
        console.error('❌ İkinci deneme de başarısız:', retryError);
        throw new Error('Sipariş oluşturulamadı. Lütfen internet bağlantınızı kontrol edin ve tekrar deneyin.');
      }
    }
  },

  // Get orders by flowerist
  async getFloweristOrders(floweristId: string): Promise<Order[]> {
    if (!isFirebaseConfigured) {
      return mockOrders.filter(o => o.floweristId === floweristId);
    }

    // Önce IndexedDB'den al (hızlı, ücretsiz)
    const cachedOrders = await getOrdersFromIndexedDB(floweristId, 'flowerist');
    
    // Firebase'den sync et (arka planda)
    if (canUseFirebase('read')) {
      syncOrders(floweristId, 'flowerist').catch(console.error);
    }
    
    return cachedOrders;
  },

  // Get orders by courier
  async getCourierOrders(courierId: string): Promise<Order[]> {
    if (!isFirebaseConfigured) {
      return mockOrders.filter(o => o.courierId === courierId);
    }

    // Önce IndexedDB'den al
    const cachedOrders = await getOrdersFromIndexedDB(courierId, 'courier');
    
    // Firebase'den sync et (arka planda)
    if (canUseFirebase('read')) {
      syncOrders(courierId, 'courier').catch(console.error);
    }
    
    return cachedOrders;
  },

  // Get available orders (not assigned to any courier)
  async getAvailableOrders(): Promise<Order[]> {
    if (!isFirebaseConfigured) {
      return mockOrders.filter(o => o.status === 'pending' && !o.courierId);
    }

    // Sadece aktif siparişler için Firebase kullan
    if (!canUseFirebase('read')) {
      // Limit aşıldı, IndexedDB'den al
      const allOrders = await getDataByIndex<Order>(STORES.ORDERS, 'status', 'pending');
      // Only show orders without publishAt (or publishAt in the past) and without courier
      return allOrders.filter(o => {
        if (o.courierId) return false;
        
        // If no publishAt, show it (published)
        if (!o.publishAt) return true;
        
        // If has publishAt, check if time has passed
        const publishDate = o.publishAt instanceof Date ? o.publishAt : new Date(o.publishAt);
        return publishDate <= new Date();
      });
    }

    const orders = await queryDocuments(
      'orders',
      [
        { field: 'status', operator: '==', value: 'pending' },
      ],
      'createdAt',
      'desc',
      50
    );

    trackRead(orders.length);

    const formattedOrders = orders.map(order => ({
      ...order,
      createdAt: convertTimestamp(order.createdAt) || new Date(),
      updatedAt: convertTimestamp(order.updatedAt) || new Date(),
      deliveryDate: convertTimestamp(order.deliveryDate) || new Date(),
      publishAt: order.publishAt ? convertTimestamp(order.publishAt) : null,
    })) as Order[];

    // IndexedDB'ye kaydet
    formattedOrders.forEach(order => putData(STORES.ORDERS, order));

    // Only show orders without publishAt (or publishAt in the past) and without courier
    return formattedOrders.filter(o => {
      if (o.courierId) return false;
      
      // If no publishAt, show it (published immediately)
      if (!o.publishAt) return true;
      
      // If has publishAt, check if time has passed
      const publishDate = o.publishAt instanceof Date ? o.publishAt : new Date(o.publishAt);
      return publishDate <= new Date();
    });
  },

  // Update order status
  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
    if (!isFirebaseConfigured) {
      const order = mockOrders.find(o => o.id === orderId);
      if (order) {
        order.status = status;
        order.updatedAt = new Date();
        
        if (status === 'picked_up') {
          order.pickedUpAt = new Date();
        } else if (status === 'delivered') {
          order.deliveredAt = new Date();
        }
      }
      return;
    }

    // CRITICAL: Check if temp ID
    if (orderId.startsWith('temp_')) {
      throw new Error('Sipariş henüz Firebase\'e kaydedilmedi. Lütfen birkaç saniye bekleyin ve tekrar deneyin.');
    }

    const updateData: any = { status, updatedAt: new Date() };
    
    // Get order data for notifications
    const orderDataArray = await getDataByIndex<Order>(STORES.ORDERS, 'id', orderId);
    const orderForNotification = orderDataArray.length > 0 ? orderDataArray[0] : null;
    
    if (status === 'picked_up') {
      updateData.pickedUpAt = new Date();
      
      // Notify flowerist
      if (orderForNotification && orderForNotification.floweristId && orderForNotification.courierName) {
        notificationHelpers.notifyOrderPickedUp(
          orderForNotification.floweristId,
          orderForNotification.orderNumber,
          orderForNotification.courierName
        ).catch(console.error);
      }
    } else if (status === 'in_transit') {
      // Notify flowerist
      if (orderForNotification && orderForNotification.floweristId && orderForNotification.courierName) {
        notificationHelpers.notifyOrderInTransit(
          orderForNotification.floweristId,
          orderForNotification.orderNumber,
          orderForNotification.courierName
        ).catch(console.error);
      }
    } else if (status === 'delivered') {
      updateData.deliveredAt = new Date();
      
      // Notify flowerist
      if (orderForNotification && orderForNotification.floweristId && orderForNotification.courierName) {
        notificationHelpers.notifyOrderDelivered(
          orderForNotification.floweristId,
          orderForNotification.orderNumber,
          orderForNotification.courierName
        ).catch(console.error);
      }
      
      // Get order to update courier stats
      if (orderForNotification && orderForNotification.courierId) {
        try {
          const { getDocument } = await import('@/lib/firebase');
          const courierData = await getDocument('users', orderForNotification.courierId);
          
          if (courierData) {
            const currentEarnings = (courierData as any).totalEarnings || 0;
            const currentDeliveries = (courierData as any).totalDeliveries || 0;
            
            await updateDocument('users', orderForNotification.courierId, {
              totalEarnings: currentEarnings + orderForNotification.deliveryFee,
              totalDeliveries: currentDeliveries + 1,
              lastDeliveryAt: new Date(),
            });
          }
        } catch (error) {
          // Ignore courier stats update errors
        }
      }
    }

    // ALWAYS try Firebase first
    try {
      await updateDocument('orders', orderId, updateData);
      firebaseMonitor.trackWrite();
      
      // IndexedDB'yi de güncelle
      const orderDataForCache = await getDataByIndex<Order>(STORES.ORDERS, 'id', orderId);
      if (orderDataForCache.length > 0) {
        const updatedOrder = { 
          ...orderDataForCache[0], 
          ...updateData, 
          version: (orderDataForCache[0].version || 1) + 1 
        };
        await putData(STORES.ORDERS, updatedOrder);
      }
      return;
    } catch (error) {
      throw new Error('Sipariş durumu güncellenemedi. Lütfen tekrar deneyin.');
    }
  },

  // Assign courier to order
  async assignCourier(orderId: string, courierId: string, deliveryFee?: number): Promise<void> {
    if (!isFirebaseConfigured) {
      const order = mockOrders.find(o => o.id === orderId);
      if (order) {
        order.courierId = courierId;
        order.status = 'assigned';
        order.updatedAt = new Date();
        if (deliveryFee !== undefined) {
          order.deliveryFee = deliveryFee;
        }
      }
      return;
    }

    // CRITICAL: Check if temp ID
    if (orderId.startsWith('temp_')) {
      throw new Error('Sipariş henüz Firebase\'e kaydedilmedi. Lütfen birkaç saniye bekleyin ve tekrar deneyin.');
    }

    const updateData: any = {
      courierId,
      status: 'assigned',
      updatedAt: new Date(),
    };

    if (deliveryFee !== undefined) {
      updateData.deliveryFee = deliveryFee;
    }

    // ALWAYS try Firebase first
    try {
      await updateDocument('orders', orderId, updateData);
      firebaseMonitor.trackWrite();
      
      // IndexedDB'yi de güncelle
      const order = await getDataByIndex<Order>(STORES.ORDERS, 'id', orderId);
      if (order.length > 0) {
        const updatedOrder = { 
          ...order[0], 
          ...updateData, 
          version: (order[0].version || 1) + 1 
        };
        await putData(STORES.ORDERS, updatedOrder);
      }
      return;
    } catch (error) {
      throw new Error('Sipariş güncellenemedi. Lütfen tekrar deneyin.');
    }
  },

  // Cancel order
  async cancelOrder(orderId: string, reason: string, details?: string, cancelledBy?: 'flowerist' | 'courier'): Promise<void> {
    if (!isFirebaseConfigured) {
      const order = mockOrders.find(o => o.id === orderId);
      if (order) {
        if (cancelledBy === 'courier') {
          order.courierId = undefined;
          order.courierName = undefined;
          order.status = 'pending';
          order.acceptedBidId = undefined;
        } else {
          order.status = 'cancelled';
        }
        order.updatedAt = new Date();
        (order as any).cancellationReason = reason;
        (order as any).cancellationDetails = details;
        (order as any).cancelledBy = cancelledBy;
        (order as any).cancelledAt = new Date();
      }
      return;
    }

    try {
      // Direkt document ID kullan (queryDocuments yerine)
      const updateData: any = {
        cancellationReason: reason,
        cancellationDetails: details,
        cancelledBy,
        cancelledAt: new Date(),
        updatedAt: new Date(),
      };

      // KURYE İPTAL EDİYORSA
      if (cancelledBy === 'courier') {
        updateData.courierId = null;
        updateData.courierName = null;
        updateData.acceptedBidId = null;
        updateData.status = 'pending';
      } 
      // ÇİÇEKÇİ İPTAL EDİYORSA
      else {
        updateData.status = 'cancelled';
      }
      // IndexedDB'yi hemen güncelle
      try {
        const cachedOrder = await getDataByIndex<Order>(STORES.ORDERS, 'id', orderId);
        if (cachedOrder.length > 0) {
          const currentVersion = cachedOrder[0].version || 1;
          const updatedOrder = { 
            ...cachedOrder[0], 
            ...updateData,
            version: currentVersion + 1
          };
          await putData(STORES.ORDERS, updatedOrder);
          // Sync engine'e ekle (critical priority for cancellations)
          await syncEngine.add('update', 'orders', updatedOrder, 'critical');
        }
      } catch (indexedDBError) {
        console.warn('⚠️ IndexedDB güncellenemedi:', indexedDBError);
      }
    } catch (error) {
      console.error('❌ İPTAL İŞLEMİ HATASI:', error);
      throw error;
    }
  },

  // Subscribe to orders (real-time)
  subscribeToOrders(
    userId: string,
    userRole: 'flowerist' | 'courier',
    callback: (orders: Order[]) => void
  ) {
    if (!isFirebaseConfigured) {
      // Mock mode
      const orders = userRole === 'flowerist'
        ? mockOrders.filter(o => o.floweristId === userId)
        : mockOrders.filter(o => o.courierId === userId);
      
      callback(orders);
      return () => {};
    }

    // Hibrit mod: Firebase real-time + IndexedDB cache
    return subscribeToActiveOrders(userId, userRole, callback);
  },
};
