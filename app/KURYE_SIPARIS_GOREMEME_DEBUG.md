# KURYE SİPARİŞ GÖREMEME SORUNU - DEBUG

## 🔴 SORUN
Ekran görüntülerinden:
1. ✅ Admin panelinde sipariş var (#CK-1772144786751)
2. ✅ Sipariş "Bekliyor" durumunda
3. ❌ Kurye panelinde "Müsait sipariş bulunmuyor" yazıyor
4. ❌ Çiçekçi panelinde sipariş var ama kurye görememiş

## 🔍 OLASI NEDENLER

### 1. Kurye Çevrimdışı
**Kod:** `app/src/components/courier/AvailableOrders.tsx` (satır 52-56)

```typescript
if (!isOnline) {
  setOrders([]);
  setLoading(false);
  return;
}
```

**Kontrol:**
- Kurye "Panel" sayfasından çevrimiçi olmalı
- Ekran görüntüsünde kurye çevrimiçi mi kontrol edin

### 2. deliveryFee = 0 Sorunu
**Sorun:** Sipariş oluşturulurken `deliveryFee: 0` olarak kaydedilmiş olabilir

**Çözüm:** 
- ✅ Kod düzeltildi (NewOrderModal.tsx)
- ⚠️ Mevcut siparişler hala 0 olabilir

**Düzeltme Scripti:**
```bash
node app/scripts/fix-existing-orders.cjs
```

### 3. publishAt Zamanlaması
**Kod:** `app/src/components/courier/AvailableOrders.tsx` (satır 67-82)

```typescript
// CRITICAL: Check publishAt - only show if null or time has passed
if (!o.publishAt) {
  return true; // No publishAt = published
}

// Has publishAt - check if time has passed
const publishDate = o.publishAt?.toDate ? o.publishAt.toDate() : new Date(o.publishAt);
const now = new Date();
const isPast = publishDate <= now;

return isPast;
```

**Kontrol:**
- Sipariş "Hemen Yayınla" ile mi oluşturuldu?
- publishAt null mu yoksa gelecek bir tarih mi?

### 4. Sipariş Status Sorunu
**Beklenen:** `status: 'pending'`

**Kontrol:**
- Firebase Console'da siparişin status alanını kontrol edin
- Eğer farklı bir status varsa (örn: 'pending_payment'), kurye göremez

### 5. courierId Zaten Atanmış
**Kod:** `app/src/components/courier/AvailableOrders.tsx` (satır 67)

```typescript
if (o.status !== 'pending' || o.courierId) return false;
```

**Kontrol:**
- Sipariş zaten bir kuryeye atanmış olabilir
- Firebase Console'da courierId alanını kontrol edin

## 🧪 DEBUG ADIMLARI

### Adım 1: Console Logları Kontrol Et
Kod güncellemesi yapıldı. Şimdi:

1. Uygulamayı yenileyin (F5)
2. Kurye paneline gidin
3. Browser Console'u açın (F12)
4. Şu logları arayın:

```
🔍 Firebase'den gelen siparişler: X
📦 Sipariş detayları: [...]
📋 Sipariş #CK-...: { status, isPending, hasCourier, publishAt }
✅ Müsait siparişler: X
```

### Adım 2: Firebase Console Kontrol
1. Firebase Console'a gidin
2. Firestore Database > orders koleksiyonu
3. Sipariş #CK-1772144786751'i bulun
4. Şu alanları kontrol edin:
   - `status`: 'pending' olmalı
   - `courierId`: null veya undefined olmalı
   - `publishAt`: null veya geçmiş bir tarih olmalı
   - `deliveryFee`: 0'dan büyük olmalı
   - `maxDeliveryFee`: 0'dan büyük olmalı

### Adım 3: Mevcut Siparişleri Düzelt
Eğer deliveryFee = 0 ise:

```bash
cd app
node scripts/fix-existing-orders.cjs
```

Bu script:
- Tüm pending siparişleri bulur
- deliveryFee = 0 olanları maxDeliveryFee'ye eşitler
- Sonuçları gösterir

### Adım 4: Kurye Çevrimiçi Durumunu Kontrol Et
1. Kurye paneline gidin
2. "Panel" sayfasına gidin
3. "Çevrimiçi Ol" butonuna basın
4. Yeşil "Çevrimiçi" yazısını görün
5. "Siparişler" sayfasına geri dönün

## 📊 BEKLENEN SONUÇ

### Console Logları (Başarılı)
```
🔍 Firebase'den gelen siparişler: 1
📦 Sipariş detayları: [{
  id: "xxx",
  orderNumber: "CK-1772144786751",
  status: "pending",
  courierId: undefined,
  publishAt: null,
  deliveryFee: 160,
  maxDeliveryFee: 160
}]
📋 Sipariş CK-1772144786751: {
  status: "pending",
  isPending: true,
  hasCourier: false,
  publishAt: null
}
✅ publishAt yok, hemen göster
✅ Müsait siparişler: 1
```

### Kurye Paneli (Başarılı)
- Sipariş kartı görünür
- Teslimat ücreti: ₺160
- Kurye kazancı: ₺96 (60%)
- "Kabul Et" ve "Teklif Ver" butonları aktif

## 🔧 HIZLI ÇÖZÜM

### Senaryo 1: deliveryFee = 0
```bash
# Terminal'de çalıştır
cd app
node scripts/fix-existing-orders.cjs
```

### Senaryo 2: Kurye Çevrimdışı
1. Kurye paneline git
2. Panel > Çevrimiçi Ol
3. Siparişler sayfasına dön

### Senaryo 3: publishAt Gelecekte
1. Admin paneline git
2. Sipariş detayına tıkla
3. "Düzenle" butonuna bas
4. Yayın zamanını geçmişe al veya null yap
5. Kaydet

### Senaryo 4: Status Yanlış
Firebase Console'dan:
```javascript
// Firestore Console > orders > [sipariş_id]
{
  status: "pending",  // Bunu kontrol et
  courierId: null     // Bunu kontrol et
}
```

## 📝 SONUÇ

Debug logları eklendi. Şimdi:

1. ✅ Uygulamayı yenileyin
2. ✅ Console loglarını kontrol edin
3. ✅ Sorunu tespit edin
4. ✅ Yukarıdaki çözümlerden birini uygulayın

**Not:** Console logları tam olarak neyin yanlış gittiğini gösterecek!
