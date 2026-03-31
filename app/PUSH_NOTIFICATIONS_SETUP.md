# 🔔 Push Notifications (FCM) Kurulum Rehberi

## ✅ Tamamlanan İşlemler

### 1. FCM Service Oluşturuldu
- ✅ `app/src/services/fcmService.ts` - Web push notifications
- ✅ `app/public/firebase-messaging-sw.js` - Service worker
- ✅ `app/src/services/notificationIntegration.ts` - Bildirim entegrasyonu
- ✅ App.tsx'e FCM initialization eklendi
- ✅ orderService'e bildirim entegrasyonu eklendi
- ✅ bidService'e bildirim entegrasyonu eklendi

### 2. Bildirim Tipleri
- ✅ Yeni sipariş (kuryeler için)
- ✅ Yeni teklif (çiçekçiler için)
- ✅ Teklif kabul edildi (kuryeler için)
- ✅ Sipariş alındı (çiçekçiler için)
- ✅ Yolda (çiçekçiler için)
- ✅ Teslim edildi (çiçekçiler için)
- ✅ İptal edildi (her iki taraf için)

### 3. Entegrasyon Noktaları
- ✅ `orderService.updateOrderStatus()` - Durum değişikliklerinde bildirim
- ✅ `bidService.createBid()` - Yeni teklif bildirim
- ✅ `bidService.acceptBid()` - Teklif kabul bildirim

## ⚠️ Eksik Adımlar (YAPILMASI GEREKENLER)

### 1. VAPID Key Ekleme (KRİTİK)

Firebase Console'dan VAPID key alınmalı:

1. Firebase Console'a git: https://console.firebase.google.com/
2. Projeyi seç: `rulopos`
3. Project Settings > Cloud Messaging
4. Web Push certificates bölümüne git
5. "Generate key pair" butonuna tıkla (eğer yoksa)
6. Key'i kopyala

Sonra `app/src/services/fcmService.ts` dosyasında güncelle:

```typescript
// Satır 56
const token = await getToken(this.messaging, {
  vapidKey: 'YOUR_VAPID_KEY' // Buraya Firebase'den aldığın key'i yapıştır
});
```

### 2. Notification Sound Ekleme

Bir bildirim sesi ekle:

1. Kısa (1-2 saniye) bir notification sound indir:
   - https://notificationsounds.com/
   - https://freesound.org/
   - https://mixkit.co/free-sound-effects/notification/

2. Dosyayı `app/public/notification.mp3` olarak kaydet

### 3. Firebase Cloud Functions (Backend Notifications)

Şu anda bildirimler sadece client-side çalışıyor (kullanıcı uygulamada ise).
Production için Firebase Cloud Functions ile backend notification gönderimi gerekli.

#### Cloud Functions Kurulumu:

```bash
cd app
npm install -g firebase-tools
firebase init functions
```

#### Örnek Cloud Function:

```typescript
// functions/src/index.ts
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

// Yeni sipariş oluşturulduğunda kuryeye bildirim gönder
export const onOrderCreated = functions.firestore
  .document('orders/{orderId}')
  .onCreate(async (snap, context) => {
    const order = snap.data();
    
    if (order.status === 'pending') {
      // Tüm aktif kuryeye bildirim gönder
      const couriers = await admin.firestore()
        .collection('users')
        .where('role', '==', 'courier')
        .where('isOnline', '==', true)
        .get();
      
      const tokens: string[] = [];
      couriers.forEach(doc => {
        const courier = doc.data();
        if (courier.fcmToken) {
          tokens.push(courier.fcmToken);
        }
      });
      
      if (tokens.length > 0) {
        await admin.messaging().sendMulticast({
          tokens,
          notification: {
            title: '🌸 Yeni Sipariş!',
            body: `${order.floweristName} - ${order.orderNumber} - ₺${order.deliveryFee} kurye ücreti`
          },
          data: {
            type: 'new_order',
            orderId: context.params.orderId,
            orderNumber: order.orderNumber
          }
        });
      }
    }
  });

// Yeni teklif oluşturulduğunda çiçekçiye bildirim gönder
export const onBidCreated = functions.firestore
  .document('bids/{bidId}')
  .onCreate(async (snap, context) => {
    const bid = snap.data();
    
    // Çiçekçinin FCM token'ını al
    const flowerist = await admin.firestore()
      .collection('users')
      .doc(bid.floweristId)
      .get();
    
    const fcmToken = flowerist.data()?.fcmToken;
    
    if (fcmToken) {
      await admin.messaging().send({
        token: fcmToken,
        notification: {
          title: '💰 Yeni Teklif Geldi!',
          body: `${bid.courierName} - ${bid.orderNumber} için ₺${bid.bidAmount} teklif verdi`
        },
        data: {
          type: 'new_bid',
          bidId: context.params.bidId,
          orderId: bid.orderId
        }
      });
    }
  });
```

Deploy:
```bash
firebase deploy --only functions
```

## 🧪 Test Etme

### 1. Browser'da Test

```javascript
// Console'da çalıştır
Notification.requestPermission().then(permission => {
  console.log('Permission:', permission);
});
```

### 2. FCM Token Kontrolü

```javascript
// Console'da çalıştır
import { fcmService } from './services/fcmService';
console.log('FCM Token:', fcmService.getToken());
```

### 3. Test Notification Gönderme

Firebase Console > Cloud Messaging > Send test message

## 📱 Mobil (Android/iOS)

Mobil için zaten `pushNotificationService.ts` mevcut (Capacitor Push Notifications).
FCM web push sadece browser için.

## 🔒 Güvenlik

1. VAPID key'i `.env` dosyasına taşı:
```env
VITE_FIREBASE_VAPID_KEY=your_vapid_key_here
```

2. `fcmService.ts`'de kullan:
```typescript
vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY
```

## 📊 Monitoring

Firebase Console > Cloud Messaging > Reports
- Gönderilen bildirimler
- Açılma oranları
- Hata oranları

## 🚀 Production Checklist

- [ ] VAPID key eklendi
- [ ] Notification sound eklendi
- [ ] Firebase Cloud Functions deploy edildi
- [ ] Browser'da test edildi
- [ ] Mobil'de test edildi
- [ ] VAPID key .env'e taşındı
- [ ] Service worker production'da çalışıyor
- [ ] Notification permissions doğru çalışıyor

## 📝 Notlar

- Web push sadece HTTPS'de çalışır (localhost hariç)
- Service worker `/firebase-messaging-sw.js` path'inde olmalı
- Notification permission kullanıcı tarafından verilmeli
- Background notifications service worker tarafından handle edilir
- Foreground notifications `fcmService.ts` tarafından handle edilir

## 🆘 Sorun Giderme

### "No VAPID key" hatası
- Firebase Console'dan VAPID key al ve `fcmService.ts`'e ekle

### Service worker yüklenmiyor
- `/firebase-messaging-sw.js` path'ini kontrol et
- HTTPS kullanıldığından emin ol

### Bildirim gelmiyor
- Notification permission verilmiş mi kontrol et
- FCM token kaydedilmiş mi kontrol et
- Firebase Cloud Functions deploy edilmiş mi kontrol et

### Token kayboldu
- Token her 60 günde bir yenilenir
- `onTokenRefresh` event'ini handle et
