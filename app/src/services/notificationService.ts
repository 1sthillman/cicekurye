import type { Notification } from '@/types';
import { 
  db, 
  createDocument, 
  queryDocuments, 
  updateDocument,
  subscribeToCollection,
  convertTimestamp
} from '@/lib/firebase';
import {
  STORES,
  putData,
  putBulkData,
  getDataByIndex,
  setCache,
  getCache,
} from '@/lib/indexedDB';
import { firebaseMonitor } from './firebaseMonitor';
import { syncEngine } from './syncEngine';

// Check if Firebase is configured
const isFirebaseConfigured = !!db;

// Cache durations
const CACHE_DURATIONS = {
  NOTIFICATIONS: 30 * 1000, // 30 saniye (bildirimler hızlı güncellenmeli)
};

// Mock notifications (fallback)
const mockNotifications: Notification[] = [
  {
    id: 'notif1',
    userId: 'user_flowerist',
    type: 'order',
    title: 'Yeni Sipariş',
    message: 'CK-2024-002 numaralı yeni bir siparişiniz var',
    isRead: false,
    createdAt: new Date(),
  },
  {
    id: 'notif2',
    userId: 'user_courier',
    type: 'delivery',
    title: 'Teslimat Tamamlandı',
    message: 'CK-2024-001 numaralı teslimat başarıyla tamamlandı',
    isRead: true,
    createdAt: new Date(Date.now() - 3600000),
  },
];

export const notificationService = {
  // Get user notifications
  async getUserNotifications(userId: string): Promise<Notification[]> {
    if (!isFirebaseConfigured) {
      return mockNotifications.filter(n => n.userId === userId);
    }

    // 1. Cache'den dene
    const cacheKey = `notifications_${userId}`;
    const cached = await getCache<Notification[]>(cacheKey);
    if (cached) {
      firebaseMonitor.trackCacheHit();
      return cached;
    }
    firebaseMonitor.trackCacheMiss();

    // 2. IndexedDB'den al
    firebaseMonitor.trackIndexedDBHit();
    let notifications = await getDataByIndex<Notification>(STORES.NOTIFICATIONS, 'userId', userId);
    
    if (notifications.length > 0) {
      // Sort by date
      notifications.sort((a, b) => {
        const dateA = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
        const dateB = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
        return dateB.getTime() - dateA.getTime();
      });
      
      await setCache(cacheKey, notifications, CACHE_DURATIONS.NOTIFICATIONS);
      return notifications;
    }

    // 3. Firebase'den çek
    const firebaseNotifs = await queryDocuments(
      'notifications',
      [{ field: 'userId', operator: '==', value: userId }],
      'createdAt',
      'desc',
      100 // Son 100 bildirim
    );
    
    firebaseMonitor.trackRead(firebaseNotifs.length);

    const formattedNotifs = firebaseNotifs.map(notif => ({
      ...notif,
      createdAt: convertTimestamp(notif.createdAt) || new Date(),
    })) as Notification[];

    // IndexedDB ve cache'e kaydet
    await putBulkData(STORES.NOTIFICATIONS, formattedNotifs);
    await setCache(cacheKey, formattedNotifs, CACHE_DURATIONS.NOTIFICATIONS);

    return formattedNotifs;
  },

  // Mark notification as read
  async markAsRead(notificationId: string): Promise<void> {
    if (!isFirebaseConfigured) {
      const notif = mockNotifications.find(n => n.id === notificationId);
      if (notif) {
        notif.isRead = true;
      }
      return;
    }

    // IndexedDB'den notification'ı al ve güncelle
    const notifs = await getDataByIndex<Notification>(STORES.NOTIFICATIONS, 'id', notificationId);
    if (notifs.length > 0) {
      const updatedNotif = { ...notifs[0], isRead: true };
      await putData(STORES.NOTIFICATIONS, updatedNotif);
      await syncEngine.add('update', 'notifications', updatedNotif, 'low');
      firebaseMonitor.trackWrite();
    }
  },

  // Mark all as read
  async markAllAsRead(userId: string): Promise<void> {
    if (!isFirebaseConfigured) {
      mockNotifications
        .filter(n => n.userId === userId)
        .forEach(n => n.isRead = true);
      return;
    }

    const notifications = await queryDocuments(
      'notifications',
      [
        { field: 'userId', operator: '==', value: userId },
        { field: 'isRead', operator: '==', value: false }
      ]
    );

    for (const notif of notifications) {
      await updateDocument('notifications', notif.id, { isRead: true });
    }
  },

  // Create notification
  async createNotification(data: Partial<Notification>): Promise<string> {
    if (!isFirebaseConfigured) {
      const newNotif: Notification = {
        id: `notif_${Date.now()}`,
        ...data,
        isRead: false,
        createdAt: new Date(),
      } as Notification;
      
      mockNotifications.push(newNotif);
      return newNotif.id;
    }

    const finalData = {
      ...data,
      isRead: false,
      createdAt: new Date(),
    };

    // Online ise direkt Firebase'e yaz
    if (navigator.onLine) {
      const notifId = await createDocument('notifications', finalData);
      firebaseMonitor.trackWrite();
      
      // IndexedDB'ye de kaydet
      await putData(STORES.NOTIFICATIONS, { ...finalData, id: notifId });
      
      return notifId;
    } else {
      // Offline ise sync engine'e ekle
      const tempId = `temp_notif_${Date.now()}`;
      await syncEngine.add('create', 'notifications', { ...finalData, id: tempId }, 'normal');
      return tempId;
    }
  },

  // Subscribe to notifications (real-time)
  subscribeToNotifications(userId: string, callback: (notifications: Notification[]) => void) {
    if (!isFirebaseConfigured) {
      const userNotifs = mockNotifications.filter(n => n.userId === userId);
      callback(userNotifs);
      return () => {};
    }

    return subscribeToCollection(
      'notifications',
      (notifications) => {
        const formattedNotifs = notifications.map(notif => ({
          ...notif,
          createdAt: convertTimestamp(notif.createdAt) || new Date(),
        })) as Notification[];
        
        callback(formattedNotifs);
      },
      [{ field: 'userId', operator: '==', value: userId }]
    );
  },

  // Delete notification
  async deleteNotification(notificationId: string): Promise<void> {
    if (!isFirebaseConfigured) {
      const index = mockNotifications.findIndex(n => n.id === notificationId);
      if (index > -1) {
        mockNotifications.splice(index, 1);
      }
      return;
    }

    try {
      console.log('🗑️ notificationService.deleteNotification called:', notificationId);
      const { deleteDocument } = await import('@/lib/firebase');
      await deleteDocument('notifications', notificationId);
      firebaseMonitor.trackWrite();
      console.log('✅ Notification deleted from Firebase');
    } catch (error: any) {
      console.error('❌ Firebase deleteDocument error:', error);
      console.error('Error code:', error?.code);
      console.error('Error message:', error?.message);
      throw error;
    }
  },

  // Send notification to a specific user
  async sendNotification(
    userId: string,
    notification: Omit<Notification, 'id' | 'userId' | 'isRead' | 'createdAt'>
  ): Promise<string> {
    return await this.createNotification({
      ...notification,
      userId,
    });
  },

  // Send bulk notifications to multiple users by role
  async sendBulkNotification(
    notification: Omit<Notification, 'id' | 'userId' | 'isRead' | 'createdAt'>,
    targetRoles: ('flowerist' | 'courier')[]
  ): Promise<void> {
    if (!isFirebaseConfigured) {
      console.warn('Firebase not configured, skipping bulk notification');
      return;
    }

    try {
      // Get all users with target roles
      const { collection, getDocs, query, where } = await import('firebase/firestore');
      const usersRef = collection(db, 'users');
      const usersQuery = query(usersRef, where('role', 'in', targetRoles));
      const usersSnapshot = await getDocs(usersQuery);

      // Create notification for each user
      const notificationPromises = usersSnapshot.docs.map(userDoc => {
        return this.createNotification({
          ...notification,
          userId: userDoc.id,
        });
      });

      await Promise.all(notificationPromises);
      console.log(`✅ Bulk notification sent to ${usersSnapshot.docs.length} users`);
    } catch (error) {
      console.error('❌ Bulk notification error:', error);
      throw error;
    }
  },
};
