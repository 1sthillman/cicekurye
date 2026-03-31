# 🎯 ÇİÇEK KURYE - ADMİN PANELİ KULLANIM KILAVUZU

## 🚀 HIZLI BAŞLANGIÇ

### Admin Girişi
1. Uygulamayı başlatın: `npm run dev`
2. Tarayıcıda açın: `http://localhost:5173`
3. "Giriş Yap" butonuna tıklayın
4. Admin bilgilerini girin:
   - **Email**: `st@gmail.com`
   - **Şifre**: `tiespist786593*`
5. Admin Dashboard açılır

### Firebase Bağlantısı
```bash
# Firebase'e bağlı olduğunuzu kontrol edin
npx firebase projects:list

# Aktif proje: rulopos
npx firebase use rulopos

# Rules deploy
npx firebase deploy --only firestore:rules
```

---

## 📊 DASHBOARD ÖZELLİKLERİ

### Gerçek Zamanlı Metrikler
- **Aktif Siparişler**: Şu anda işlemde olan siparişler
- **Çevrimiçi Kuryeler**: Online kurye sayısı
- **Günlük Gelir**: Bugünkü toplam gelir
- **Başarı Oranı**: Tamamlanan sipariş yüzdesi

### Otomatik Yenileme
- Dashboard her 30 saniyede otomatik yenilenir
- Manuel yenileme: "Yenile" butonu

### Canlı Aktivite
- Son 20 işlem gerçek zamanlı gösterilir
- Sipariş, kullanıcı, ödeme aktiviteleri
- Zaman damgalı kayıtlar

---

## 👥 KULLANICI YÖNETİMİ

### Çiçekçi Yönetimi

#### Listeleme
```typescript
// Tüm çiçekçileri listele
await adminService.listUsers('flowerist');

// Filtreleme
const filter = {
  status: 'active',
  verificationStatus: 'pending',
  sortBy: 'createdAt'
};
```

#### Onay/Red İşlemleri
```typescript
// Çiçekçi onayla
await adminService.verifyUser(userId, true, 'Belgeler uygun');

// Çiçekçi reddet
await adminService.verifyUser(userId, false, 'Eksik belgeler');
```

#### Hesap Yönetimi
```typescript
// Hesabı aktifleştir
await adminService.updateUser(userId, { isActive: true });

// Hesabı devre dışı bırak
await adminService.updateUser(userId, { isActive: false });

// Kullanıcıyı engelle
await adminService.banUser(userId, 'Kural ihlali', 30); // 30 gün
```

### Kurye Yönetimi

#### Listeleme
```typescript
// Tüm kuryeleri listele
await adminService.listUsers('courier');

// Çevrimiçi kuryeler
const onlineCouriers = couriers.filter(c => c.isOnline);
```

#### Banka Bilgileri
```typescript
// Banka bilgilerini güncelle
await adminService.updateUser(userId, {
  bankInfo: {
    accountHolderName: 'Ahmet Yılmaz',
    iban: 'TR330006100519786457841326',
    bankName: 'Ziraat Bankası'
  }
});
```

---

## 📦 SİPARİŞ YÖNETİMİ

### Sipariş Listeleme
```typescript
// Tüm siparişleri listele
const orders = await adminService.listOrders();

// Filtreleme
const filter = {
  status: 'pending',
  dateRange: { from: new Date('2026-02-01'), to: new Date() }
};
const filteredOrders = await adminService.listOrders(filter);
```

### Sipariş Durumu Güncelleme
```typescript
// Durumu güncelle
await adminService.updateOrderStatus(orderId, 'delivered', 'Admin onayı');

// Siparişi iptal et
await adminService.cancelOrder(orderId, 'Müşteri talebi');

// Kurye ata
await adminService.assignCourier(orderId, courierId, deliveryFee);
```

### Sipariş Silme
```typescript
// Firebase Admin SDK ile
const admin = require('firebase-admin');
const db = admin.firestore();

await db.collection('orders').doc(orderId).delete();
```

---

## 💰 FİNANSAL YÖNETİM

### Komisyon Sistemi
```typescript
// Mevcut komisyon oranları
const RATES = {
  COURIER: 0.20,      // %20 kuryeden
  FLOWERIST: 0.20,    // %20 çiçekçiden
  TOTAL: 0.40,        // %40 toplam platform
  IYZICO: 0.0299      // %2.99 iyzico
};

// Örnek hesaplama
const bidAmount = 50; // ₺50 teklif
const courierNet = 50 - (50 * 0.20) = ₺40 // Kurye alır
const floweristPays = 50 + (50 * 0.20) = ₺60 // Çiçekçi öder
const platformEarns = 50 * 0.40 = ₺20 // Platform kazanır
```

### Bakiye Düzeltme
```typescript
// Kullanıcı bakiyesini düzelt
await adminService.adjustBalance(
  userId,
  100,  // ₺100 ekle (negatif değer için çıkar)
  'Admin düzeltmesi - hatalı işlem iadesi'
);
```

### Ödeme Geçmişi
```typescript
// Kullanıcının tüm işlemlerini görüntüle
const wallet = await adminService.getUserWallet(userId);
console.log('Bakiye:', wallet.balance);
console.log('İşlemler:', wallet.transactions);
```

---

## 🔔 BİLDİRİM SİSTEMİ

### Tekil Bildirim
```typescript
await adminService.sendNotification({
  userId: 'user123',
  title: 'Önemli Duyuru',
  message: 'Hesabınız onaylandı',
  type: 'success',
  priority: 'high'
});
```

### Toplu Bildirim
```typescript
// Tüm çiçekçilere bildirim
const flowerists = await adminService.listUsers('flowerist');
const userIds = flowerists.map(f => f.id);

await adminService.sendBulkNotification({
  userIds,
  title: 'Sistem Güncellemesi',
  message: 'Yeni özellikler eklendi',
  type: 'info'
});
```

---

## 🗑️ VERİ SİLME İŞLEMLERİ

### Firebase Admin SDK ile Silme

#### Tek Belge Silme
```javascript
const admin = require('firebase-admin');
const db = admin.firestore();

// Sipariş sil
await db.collection('orders').doc(orderId).delete();

// Kullanıcı sil
await db.collection('users').doc(userId).delete();

// Bildirim sil
await db.collection('notifications').doc(notificationId).delete();
```

#### Toplu Silme
```javascript
// Tüm bekleyen siparişleri sil
const snapshot = await db.collection('orders')
  .where('status', '==', 'pending')
  .get();

const batch = db.batch();
snapshot.docs.forEach(doc => {
  batch.delete(doc.ref);
});
await batch.commit();
```

#### Koleksiyon Temizleme
```javascript
async function deleteCollection(collectionPath, batchSize = 100) {
  const collectionRef = db.collection(collectionPath);
  const query = collectionRef.limit(batchSize);

  return new Promise((resolve, reject) => {
    deleteQueryBatch(query, resolve).catch(reject);
  });
}

async function deleteQueryBatch(query, resolve) {
  const snapshot = await query.get();

  const batchSize = snapshot.size;
  if (batchSize === 0) {
    resolve();
    return;
  }

  const batch = db.batch();
  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  await batch.commit();

  process.nextTick(() => {
    deleteQueryBatch(query, resolve);
  });
}

// Kullanım
await deleteCollection('old_orders');
```

---

## 📤 VERİ YÜKLEME İŞLEMLERİ

### Tek Belge Ekleme
```javascript
// Yeni çiçekçi ekle
await db.collection('users').doc('new_flowerist_id').set({
  email: 'yeni@cicekci.com',
  name: 'Yeni Çiçekçi',
  role: 'flowerist',
  shopName: 'Gül Bahçesi',
  shopAddress: 'İstanbul',
  shopLat: 41.0082,
  shopLng: 28.9784,
  isActive: true,
  isVerified: false,
  rating: 0,
  totalOrders: 0,
  balance: 0,
  createdAt: admin.firestore.FieldValue.serverTimestamp()
});
```

### Toplu Veri Yükleme
```javascript
// CSV'den veri yükle
const csv = require('csv-parser');
const fs = require('fs');

const users = [];
fs.createReadStream('users.csv')
  .pipe(csv())
  .on('data', (row) => {
    users.push(row);
  })
  .on('end', async () => {
    const batch = db.batch();
    users.forEach(user => {
      const docRef = db.collection('users').doc();
      batch.set(docRef, user);
    });
    await batch.commit();
    console.log('✅ Tüm kullanıcılar yüklendi');
  });
```

### JSON'dan Veri İçe Aktarma
```javascript
const data = require('./backup.json');

async function importData() {
  const batch = db.batch();
  let count = 0;

  for (const [collection, documents] of Object.entries(data)) {
    for (const [docId, docData] of Object.entries(documents)) {
      const docRef = db.collection(collection).doc(docId);
      batch.set(docRef, docData);
      count++;

      // Batch limiti 500
      if (count === 500) {
        await batch.commit();
        count = 0;
      }
    }
  }

  if (count > 0) {
    await batch.commit();
  }

  console.log('✅ Veri içe aktarma tamamlandı');
}

await importData();
```

---

## 🔧 SCRIPT'LER

### Admin Kullanıcısı Oluşturma
```bash
node scripts/create-admin-user.cjs
```

### Admin Erişim Testi
```bash
node scripts/test-admin-access.cjs
```

### Toplu Veri İşlemleri
```bash
# Eski teklifleri temizle
node scripts/cleanup-old-bids.cjs

# Siparişleri kontrol et
node scripts/check-orders.cjs

# Cüzdanları başlat
node scripts/init-all-wallets.cjs
```

---

## 🔒 GÜVENLİK

### Firebase Rules
Admin kullanıcısı (`admin_master`) tüm koleksiyonlara tam erişime sahiptir:
```javascript
function isAdmin() {
  return isAuthenticated() && request.auth.uid == 'admin_master';
}

match /{document=**} {
  allow read, write, delete: if isAdmin();
}
```

### Audit Log
Tüm admin işlemleri otomatik olarak loglanır:
```typescript
await adminService.createAuditLog({
  userId: 'admin_master',
  userRole: 'admin',
  action: 'delete_order',
  resource: 'orders',
  resourceId: orderId
});
```

---

## 📱 MOBİL UYUMLULUK

Admin paneli tam responsive:
- **Mobil**: 2 kolon grid
- **Tablet**: 3 kolon grid
- **Desktop**: 4 kolon grid

Touch-friendly butonlar ve scrollable içerik.

---

## 🚨 SORUN GİDERME

### "Missing or insufficient permissions" Hatası
```bash
# Firebase rules'ı yeniden deploy edin
npx firebase deploy --only firestore:rules --force

# Admin kullanıcısını yeniden oluşturun
node scripts/create-admin-user.cjs
```

### Dashboard Yüklenmiyor
1. Tarayıcı console'unu kontrol edin
2. Firebase bağlantısını test edin
3. Admin kullanıcısının role'ünü kontrol edin

### Veri Görünmüyor
```javascript
// Firestore'da veri olup olmadığını kontrol edin
const snapshot = await db.collection('orders').limit(1).get();
console.log('Sipariş sayısı:', snapshot.size);
```

---

## 📞 DESTEK

Sorularınız için:
- 📧 Email: admin@cicekurye.com
- 📚 Docs: Bu dosya
- 🔧 Scripts: `app/scripts/` klasörü

---

**Son Güncelleme**: 24 Şubat 2026
**Versiyon**: 1.0.0
**Durum**: ✅ Aktif ve Çalışıyor
