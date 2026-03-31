// Firebase Cloud Messaging Service Worker
// Bu dosya push notifications için gerekli

importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// Firebase config
firebase.initializeApp({
  apiKey: "AIzaSyCWdTi8-rjbCwF84VToOOZ2DE1eZ1Xtsds",
  authDomain: "rulopos.firebaseapp.com",
  projectId: "rulopos",
  storageBucket: "rulopos.firebasestorage.app",
  messagingSenderId: "85120295095",
  appId: "1:85120295095:web:c263088a5543407dffad32"
});

const messaging = firebase.messaging();

// Background message handler
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  
  const notificationTitle = payload.notification?.title || 'ÇiçekKurye';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    tag: payload.data?.type || 'default',
    data: payload.data,
    requireInteraction: true,
    actions: [
      {
        action: 'open',
        title: 'Aç'
      },
      {
        action: 'close',
        title: 'Kapat'
      }
    ]
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification click received.');
  
  event.notification.close();
  
  const data = event.notification.data;
  const type = data?.type;
  const orderId = data?.orderId;
  
  let url = '/';
  
  // Deep link routing
  switch (type) {
    case 'new_order':
      url = '/#available';
      break;
    case 'new_bid':
      url = '/#orders';
      break;
    case 'bid_accepted':
      url = '/#my-deliveries';
      break;
    case 'order_update':
    case 'delivery_update':
      if (orderId) {
        url = `/#order/${orderId}`;
      }
      break;
  }
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Açık bir pencere varsa onu kullan
      for (const client of clientList) {
        if (client.url === url && 'focus' in client) {
          return client.focus();
        }
      }
      // Yoksa yeni pencere aç
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
