import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  priority?: 'low' | 'normal' | 'high';
  createdAt: Date;
  isRead: boolean;
}

export function useNotifications(userId: string | undefined) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [popupNotifications, setPopupNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!userId || !db) return;

    // Real-time bildirim dinleyicisi
    const notificationsRef = collection(db, 'notifications');
    const q = query(
      notificationsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newNotifications: Notification[] = [];
      const newPopups: Notification[] = [];

      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          const notification: Notification = {
            id: change.doc.id,
            title: data.title || '',
            message: data.message || '',
            type: data.type || 'info',
            priority: data.priority || 'normal',
            createdAt: data.createdAt instanceof Timestamp 
              ? data.createdAt.toDate() 
              : new Date(data.createdAt),
            isRead: data.isRead || false,
          };

          newNotifications.push(notification);

          // Yeni bildirim ise popup göster (son 5 saniye içinde oluşturulmuş)
          const now = new Date();
          const notificationAge = now.getTime() - notification.createdAt.getTime();
          if (notificationAge < 5000 && !notification.isRead) {
            newPopups.push(notification);
          }
        }
      });

      if (newNotifications.length > 0) {
        setNotifications(prev => [...newNotifications, ...prev]);
      }

      if (newPopups.length > 0) {
        setPopupNotifications(prev => [...prev, ...newPopups]);
      }
    });

    return () => unsubscribe();
  }, [userId]);

  const removePopup = (id: string) => {
    setPopupNotifications(prev => prev.filter(n => n.id !== id));
  };

  return {
    notifications,
    popupNotifications,
    removePopup,
  };
}
