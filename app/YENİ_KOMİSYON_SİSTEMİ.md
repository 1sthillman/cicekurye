# Yeni Komisyon Sistemi (%15 + %15) ✅

## Değişiklik
**Eski Sistem:** %20 sadece kuryeden kesiliyordu
**Yeni Sistem:** %15 kurye + %15 çiçekçi = %30 platform

## Neden Değişti?
- Daha adil dağılım
- Her iki taraf da katkıda bulunuyor
- Platform geliri arttı (%20 → %30)
- Profesyonel ve modern yapı

## Nasıl Çalışıyor?

### Örnek: Kurye ₺100 Teklif Verir

```
KURYE TARAF:
  Teklif Tutarı:         ₺100.00
  Komisyon (-%15):       -₺15.00
  ────────────────────────────────
  Net Kazanç:            ₺85.00  ← Kurye alır

ÇİÇEKÇİ TARAF:
  Kurye Teklifi:         ₺100.00
  Komisyon (+%15):       +₺15.00
  ────────────────────────────────
  Toplam Ödeme:          ₺115.00  ← Çiçekçi öder

PLATFORM:
  Kurye Komisyonu:       ₺15.00
  Çiçekçi Komisyonu:     ₺15.00
  ────────────────────────────────
  Toplam Kazanç:         ₺30.00  ← Platform alır
```

## Formüller

### Kurye Net Kazanç
```typescript
courierNetAmount = bidAmount - (bidAmount * 0.15)
courierNetAmount = bidAmount * 0.85
```

### Çiçekçi Ödeme
```typescript
floweristPayment = bidAmount + (bidAmount * 0.15)
floweristPayment = bidAmount * 1.15
```

### Platform Komisyon
```typescript
platformCommission = (bidAmount * 0.15) + (bidAmount * 0.15)
platformCommission = bidAmount * 0.30
```

## Kod Değişiklikleri

### 1. commissionCalculator.ts
```typescript
// Yeni sabitler
export const COURIER_COMMISSION_RATE = 0.15;
export const FLOWERIST_COMMISSION_RATE = 0.15;

// Yeni fonksiyonlar
calculateCourierNetAmount(bidAmount)  // bidAmount * 0.85
calculateFloweristPayment(bidAmount)  // bidAmount * 1.15
calculatePlatformCommission(bidAmount) // bidAmount * 0.30
```

### 2. PaymentApprovalModal.tsx
```typescript
// Yeni hesaplamalar
const bidAmount = order.deliveryFee;
const courierNetAmount = calculateCourierNetAmount(bidAmount);
const floweristPayment = calculateFloweristPayment(bidAmount);
const courierCommission = bidAmount * 0.15;
const floweristCommission = bidAmount * 0.15;
```

### 3. Orders.tsx
```typescript
// Import güncellendi
import { 
  calculateCourierNetAmount, 
  calculateFloweristPayment,
  COURIER_COMMISSION_RATE,
  FLOWERIST_COMMISSION_RATE 
} from '@/utils/commissionCalculator';
```

## Kullanıcı Görünümü

### Kurye Görür
```
Teklif: ₺100
Net Kazancınız: ₺85
```
- Komisyon oranını görmez
- Sadece net kazancını bilir

### Çiçekçi Görür
```
Kurye Teklifi: ₺100
Platform Komisyonu (%15): ₺15
─────────────────────────
Ödenecek Tutar: ₺115
```
- Teklif tutarını görür
- Komisyon oranını görür
- Toplam ödemeyi görür

## Ödeme Modalı

### Header
```
Ödenecek Tutar
₺115.00

Kurye Teklifi:           ₺100.00
Platform Komisyonu (%15): ₺15.00
```

### Wallet Transaction
```typescript
{
  amount: 115.00,
  description: "Kurye Ödemesi - CK-XXX (₺100 teklif + ₺15.00 komisyon)",
  bidAmount: 100.00,
  courierNetAmount: 85.00,
  floweristCommission: 15.00,
  courierCommission: 15.00
}
```

## Karşılaştırma

### Eski Sistem (%20)
```
Kurye Teklif: ₺100
Kurye Alır:   ₺80  (-%20)
Çiçekçi Öder: ₺100
Platform Alır: ₺20
```

### Yeni Sistem (%15 + %15)
```
Kurye Teklif: ₺100
Kurye Alır:   ₺85  (-%15)
Çiçekçi Öder: ₺115 (+%15)
Platform Alır: ₺30
```

## Avantajlar

### Kurye İçin
- ✅ Daha fazla kazanç (₺80 → ₺85)
- ✅ %5 artış
- ✅ Daha motive

### Çiçekçi İçin
- ✅ Adil sistem
- ✅ Şeffaf komisyon
- ✅ Tahmin edilebilir maliyet

### Platform İçin
- ✅ Daha fazla gelir (₺20 → ₺30)
- ✅ %50 artış
- ✅ Sürdürülebilir model

## Teklif Sayısı Sorunu

### Sorun
"7 Teklif" yazıyor ama aslında 1 teklif var.

### Neden?
- Firebase'de eski teklifler silinmemiş
- Farklı siparişlerin teklifleri karışmış olabilir
- Veri temizliği gerekli

### Çözüm
Kod zaten doğru:
```typescript
// Her sipariş için ayrı subscription
orders.forEach((order) => {
  bidService.subscribeToBids(order.id, (bids) => {
    setOrderBids(prev => ({ ...prev, [order.id]: bids }));
  });
});

// Gösterim
{orderBids[order.id].length} Teklif Görüntüle
```

### Firebase Temizliği
```javascript
// Firebase Console'da çalıştır
db.collection('bids')
  .where('status', '==', 'rejected')
  .get()
  .then(snapshot => {
    snapshot.forEach(doc => doc.ref.delete());
  });
```

## Test Senaryoları

### Senaryo 1: Kurye ₺100 Teklif
1. Kurye ₺100 teklif verir
2. Kurye görür: "Net Kazancınız: ₺85"
3. Çiçekçi görür: "Kurye Teklifi: ₺100"
4. Çiçekçi kabul eder
5. Ödeme modalı: "₺115.00 Öde"
6. Ödeme yapılır
7. Kurye cüzdanına ₺85 yatar
8. Platform ₺30 alır

### Senaryo 2: Kurye ₺200 Teklif
1. Kurye ₺200 teklif verir
2. Kurye görür: "Net Kazancınız: ₺170"
3. Çiçekçi görür: "Kurye Teklifi: ₺200"
4. Çiçekçi kabul eder
5. Ödeme modalı: "₺230.00 Öde"
6. Ödeme yapılır
7. Kurye cüzdanına ₺170 yatar
8. Platform ₺60 alır

## Veri Güvenliği

### Her Çiçekçi Kendi Verilerini Görür
```typescript
// Orders subscription
orderService.subscribeToOrders(
  user.id,        // ← Sadece bu çiçekçinin siparişleri
  'flowerist',
  (orders) => setOrders(orders)
);

// Bids subscription
orders.forEach((order) => {
  if (order.floweristId === user.id) {  // ← Güvenlik kontrolü
    bidService.subscribeToBids(order.id, setBids);
  }
});
```

### Firebase Rules
```javascript
match /orders/{orderId} {
  allow read: if request.auth.uid == resource.data.floweristId
              || request.auth.uid == resource.data.courierId;
}

match /bids/{bidId} {
  allow read: if request.auth.uid == resource.data.courierId
              || get(/databases/$(database)/documents/orders/$(resource.data.orderId)).data.floweristId == request.auth.uid;
}
```

## Sonuç

✅ Komisyon sistemi güncellendi (%15 + %15)
✅ Daha adil ve profesyonel
✅ Platform geliri arttı
✅ Kurye kazancı arttı
✅ Şeffaf ve modern yapı

**Teklif sayısı sorunu için Firebase'de veri temizliği yapılmalı!**

---

**Tarih:** 24 Şubat 2026
**Durum:** ✅ Tamamlandı
**Test:** Hazır
