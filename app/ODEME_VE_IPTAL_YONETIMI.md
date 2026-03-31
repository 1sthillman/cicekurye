# 💰 ÖDEME VE İPTAL YÖNETİMİ SİSTEMİ

**Tarih:** 24 Şubat 2026  
**Konu:** Kurye ödeme bilgisi + İptal iadesi yönetimi

---

## 🎯 1. KURYE ÖDEME BİLGİSİ

### Sorun
Kurye siparişe baktığında ödeme yapılıp yapılmadığını bilmiyor.

### Çözüm: Ödeme Durumu Badge'i

```typescript
// ModernOrderCard.tsx veya AvailableOrders.tsx

{order.paymentStatus === 'paid' && (
  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg">
    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
    <span className="text-xs font-medium text-emerald-700">
      Ödeme Yapıldı
    </span>
  </div>
)}

{order.paymentStatus === 'pending' && (
  <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg">
    <Clock className="w-4 h-4 text-amber-600" />
    <span className="text-xs font-medium text-amber-700">
      Ödeme Bekleniyor
    </span>
  </div>
)}
```

### Görünüm

```
┌─────────────────────────────────────────┐
│  Sipariş: CK-2024-001                   │
│  ✅ Ödeme Yapıldı                       │
├─────────────────────────────────────────┤
│  Kazancınız: ₺80                        │
│  Teslimat: Kadıköy                      │
└─────────────────────────────────────────┘
```

---

## 💸 2. İPTAL İADESİ YÖNETİMİ

### Senaryo Analizi

#### Senaryo 1: Ödeme Yapılmadan İptal
```
Durum: pending_payment
Ödeme: Yapılmadı
İade: Gerekmiyor ✅
```

#### Senaryo 2: Ödeme Yapıldı, Kurye Almadan İptal
```
Durum: assigned
Ödeme: Yapıldı (₺120)
İade: Tam iade (₺120)
iyzico Komisyon: ₺3.60 (kayıp)
```

#### Senaryo 3: Kurye Aldı, Yolda İptal
```
Durum: picked_up veya in_transit
Ödeme: Yapıldı (₺120)
İade: Kısmi iade
  - Çiçekçiye: ₺60 (yarı iade)
  - Kuryeye: ₺40 (yarı ücret)
  - Platform: ₺20 (komisyon)
iyzico Komisyon: ₺3.60 (kayıp)
```

---

## 🔧 İADE SİSTEMİ TASARIMI

### 1. İade Politikası

```typescript
// refundPolicy.ts

export interface RefundPolicy {
  status: OrderStatus;
  refundPercentage: number;
  courierCompensation: number;
  description: string;
}

export const REFUND_POLICIES: Record<OrderStatus, RefundPolicy> = {
  'pending': {
    status: 'pending',
    refundPercentage: 100,
    courierCompensation: 0,
    description: 'Tam iade - Kurye atanmadı'
  },
  'pending_payment': {
    status: 'pending_payment',
    refundPercentage: 100,
    courierCompensation: 0,
    description: 'Tam iade - Ödeme yapılmadı'
  },
  'assigned': {
    status: 'assigned',
    refundPercentage: 100,
    courierCompensation: 0,
    description: 'Tam iade - Kurye henüz almadı'
  },
  'picked_up': {
    status: 'picked_up',
    refundPercentage: 50,
    courierCompensation: 50,
    description: 'Yarı iade - Kurye aldı'
  },
  'in_transit': {
    status: 'in_transit',
    refundPercentage: 50,
    courierCompensation: 50,
    description: 'Yarı iade - Teslimat yolda'
  },
  'delivered': {
    status: 'delivered',
    refundPercentage: 0,
    courierCompensation: 100,
    description: 'İade yok - Teslim edildi'
  },
  'cancelled': {
    status: 'cancelled',
    refundPercentage: 0,
    courierCompensation: 0,
    description: 'Zaten iptal edilmiş'
  }
};
```

### 2. İade Hesaplama

```typescript
// refundCalculator.ts

export interface RefundBreakdown {
  totalPaid: number;              // Çiçekçinin ödediği
  refundToFlowerist: number;      // Çiçekçiye iade
  compensationToCourier: number;  // Kuryeye tazminat
  platformLoss: number;           // Platform kaybı
  iyzicoLoss: number;            // iyzico komisyon kaybı
  refundReason: string;
}

export function calculateRefund(
  order: Order,
  cancelReason: string
): RefundBreakdown {
  const policy = REFUND_POLICIES[order.status];
  
  // Çiçekçinin ödediği tutar
  const totalPaid = calculateFloweristPayment(order.deliveryFee);
  
  // İade tutarı
  const refundToFlowerist = totalPaid * (policy.refundPercentage / 100);
  
  // Kurye tazminatı
  const courierNetAmount = calculateCourierNetAmount(order.deliveryFee);
  const compensationToCourier = courierNetAmount * (policy.courierCompensation / 100);
  
  // Platform kaybı
  const platformCommission = calculatePlatformCommission(order.deliveryFee);
  const platformLoss = platformCommission - (totalPaid - refundToFlowerist - compensationToCourier);
  
  // iyzico kaybı (her zaman tam komisyon)
  const iyzicoLoss = calculateIyzicoCommission(totalPaid);
  
  return {
    totalPaid,
    refundToFlowerist,
    compensationToCourier,
    platformLoss,
    iyzicoLoss,
    refundReason: policy.description
  };
}
```

---

## 📊 İADE SENARYOLARI

### Senaryo 1: Assigned Durumunda İptal (Tam İade)

```
Sipariş Durumu: assigned
Kurye Teklifi: ₺100
Çiçekçi Ödedi: ₺120

İADE HESAPLAMA:
├─ Çiçekçiye İade: ₺120 (100%)
├─ Kurye Tazminatı: ₺0 (henüz almadı)
├─ Platform Kaybı: ₺40 (komisyon)
└─ iyzico Kaybı: ₺3.60 (komisyon)

TOPLAM KAYIP: ₺43.60
```

### Senaryo 2: Picked_Up Durumunda İptal (Yarı İade)

```
Sipariş Durumu: picked_up
Kurye Teklifi: ₺100
Çiçekçi Ödedi: ₺120

İADE HESAPLAMA:
├─ Çiçekçiye İade: ₺60 (50%)
├─ Kurye Tazminatı: ₺40 (50% net kazanç)
├─ Platform Kaybı: ₺20 (yarı komisyon)
└─ iyzico Kaybı: ₺3.60 (komisyon)

TOPLAM KAYIP: ₺23.60
```

### Senaryo 3: In_Transit Durumunda İptal (Yarı İade)

```
Sipariş Durumu: in_transit
Kurye Teklifi: ₺100
Çiçekçi Ödedi: ₺120

İADE HESAPLAMA:
├─ Çiçekçiye İade: ₺60 (50%)
├─ Kurye Tazminatı: ₺40 (50% net kazanç)
├─ Platform Kaybı: ₺20 (yarı komisyon)
└─ iyzico Kaybı: ₺3.60 (komisyon)

TOPLAM KAYIP: ₺23.60
```

---

## 🔧 İADE SİSTEMİ UYGULAMASI

### 1. İade Servisi

```typescript
// refundService.ts

export const refundService = {
  async processRefund(order: Order, cancelReason: string): Promise<void> {
    // Ödeme yapılmamışsa iade gerekmez
    if (order.paymentStatus !== 'paid') {
      console.log('✅ Ödeme yapılmamış, iade gerekmez');
      return;
    }

    // İade hesapla
    const refund = calculateRefund(order, cancelReason);
    
    console.log('💰 İade Hesaplaması:', refund);

    // Çiçekçiye iade
    if (refund.refundToFlowerist > 0) {
      if (order.paymentMethod === 'wallet') {
        // Cüzdana iade
        await this.refundToWallet(order.floweristId, refund.refundToFlowerist, order);
      } else {
        // Karta iade (iyzico)
        await this.refundToCard(order, refund.refundToFlowerist);
      }
    }

    // Kuryeye tazminat
    if (refund.compensationToCourier > 0 && order.courierId) {
      await this.compensateCourier(order.courierId, refund.compensationToCourier, order);
    }

    // İade kaydı oluştur
    await this.createRefundRecord(order, refund);
  },

  async refundToWallet(userId: string, amount: number, order: Order): Promise<void> {
    const { updateDoc, doc, increment } = await import('firebase/firestore');
    
    // Bakiye artır
    await updateDoc(doc(db, 'users', userId), {
      walletBalance: increment(amount)
    });

    // Transaction kaydı
    const txId = `refund_${Date.now()}_${order.id}`;
    await setDoc(doc(db, 'wallet_transactions', txId), {
      id: txId,
      userId,
      type: 'refund',
      amount,
      description: `İptal İadesi - ${order.orderNumber}`,
      orderId: order.id,
      status: 'completed',
      createdAt: Timestamp.now()
    });

    console.log('✅ Cüzdana iade yapıldı:', amount);
  },

  async refundToCard(order: Order, amount: number): Promise<void> {
    // iyzico iade API'si
    const result = await iyzicoService.refundPayment({
      paymentId: order.paymentId,
      amount,
      reason: 'Sipariş iptali'
    });

    if (result.success) {
      console.log('✅ Karta iade yapıldı:', amount);
    } else {
      console.error('❌ Kart iadesi başarısız:', result.error);
      throw new Error('İade işlemi başarısız');
    }
  },

  async compensateCourier(courierId: string, amount: number, order: Order): Promise<void> {
    const { updateDoc, doc, increment } = await import('firebase/firestore');
    
    // Kurye bakiyesine ekle
    await updateDoc(doc(db, 'users', courierId), {
      walletBalance: increment(amount)
    });

    // Transaction kaydı
    const txId = `compensation_${Date.now()}_${order.id}`;
    await setDoc(doc(db, 'wallet_transactions', txId), {
      id: txId,
      userId: courierId,
      type: 'compensation',
      amount,
      description: `İptal Tazminatı - ${order.orderNumber}`,
      orderId: order.id,
      status: 'completed',
      createdAt: Timestamp.now()
    });

    console.log('✅ Kuryeye tazminat ödendi:', amount);
  },

  async createRefundRecord(order: Order, refund: RefundBreakdown): Promise<void> {
    const refundId = `refund_${Date.now()}_${order.id}`;
    await setDoc(doc(db, 'refunds', refundId), {
      id: refundId,
      orderId: order.id,
      orderNumber: order.orderNumber,
      floweristId: order.floweristId,
      courierId: order.courierId,
      ...refund,
      createdAt: Timestamp.now()
    });

    console.log('✅ İade kaydı oluşturuldu');
  }
};
```

### 2. İptal Modalında İade Bilgisi

```typescript
// CancelOrderModal.tsx

const refund = calculateRefund(order, selectedReason);

<div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
  <h4 className="font-semibold text-blue-900 mb-2">İade Bilgisi</h4>
  
  {refund.refundToFlowerist > 0 && (
    <div className="flex justify-between text-sm mb-1">
      <span className="text-blue-700">Size İade:</span>
      <span className="font-bold text-blue-900">₺{refund.refundToFlowerist.toFixed(2)}</span>
    </div>
  )}
  
  {refund.compensationToCourier > 0 && (
    <div className="flex justify-between text-sm mb-1">
      <span className="text-blue-700">Kurye Tazminatı:</span>
      <span className="font-bold text-blue-900">₺{refund.compensationToCourier.toFixed(2)}</span>
    </div>
  )}
  
  <p className="text-xs text-blue-600 mt-2">
    {refund.refundReason}
  </p>
</div>
```

---

## 💡 İYZİCO KOMİSYON KAYBI YÖNETİMİ

### Sorun
iyzico her işlemde %2.99 + ₺0.25 komisyon alıyor. İptal olunca bu para geri gelmiyor.

### Çözümler

#### Çözüm 1: Platform Üstlenir (Önerilen)
```
Platform iyzico kaybını üstlenir
- Müşteri memnuniyeti artar
- Basit yönetim
- Maliyet: ~₺3-4 per iptal
```

#### Çözüm 2: İptal Ücreti
```
İptal eden tarafa küçük ücret
- Assigned: ₺5 iptal ücreti
- Picked_up: ₺10 iptal ücreti
- In_transit: ₺15 iptal ücreti
```

#### Çözüm 3: İade Kesintisi
```
İadeden iyzico komisyonu kes
- Çiçekçiye: ₺116.40 (₺120 - ₺3.60)
- Şeffaf bilgilendirme
```

### Önerilen: Çözüm 1 (Platform Üstlenir)

```typescript
// Platform iyzico kaybını üstlenir
const refund = calculateRefund(order, cancelReason);

// İade tam tutar
await refundToFlowerist(refund.refundToFlowerist); // ₺120

// Platform kaybı
const totalPlatformLoss = refund.platformLoss + refund.iyzicoLoss;
// ₺40 + ₺3.60 = ₺43.60

console.log('💸 Platform toplam kayıp:', totalPlatformLoss);
```

---

## 📊 MALİYET ANALİZİ

### Aylık 1000 Sipariş, %5 İptal Oranı

```
Toplam Sipariş: 1000
İptal: 50 (5%)

İptal Dağılımı:
├─ Assigned: 30 (60%)
├─ Picked_up: 15 (30%)
└─ In_transit: 5 (10%)

Platform Kaybı:
├─ Assigned: 30 × ₺43.60 = ₺1,308
├─ Picked_up: 15 × ₺23.60 = ₺354
└─ In_transit: 5 × ₺23.60 = ₺118

TOPLAM AYLIK KAYIP: ₺1,780
```

### Yıllık Maliyet
```
₺1,780 × 12 = ₺21,360 / yıl
```

---

## 🎯 UYGULAMA PLANI

### Faz 1: Ödeme Durumu Badge (Hemen)
```typescript
✅ ModernOrderCard'a badge ekle
✅ AvailableOrders'a badge ekle
✅ Kurye görsün
```

### Faz 2: İade Politikası (1 Hafta)
```typescript
✅ refundPolicy.ts oluştur
✅ refundCalculator.ts oluştur
✅ Test senaryoları yaz
```

### Faz 3: İade Servisi (2 Hafta)
```typescript
✅ refundService.ts oluştur
✅ Wallet iadesi
✅ Kart iadesi (iyzico)
✅ Kurye tazminatı
```

### Faz 4: UI Entegrasyonu (1 Hafta)
```typescript
✅ CancelOrderModal'a iade bilgisi
✅ İade onay ekranı
✅ İade geçmişi sayfası
```

---

## 🎉 SONUÇ

### Kurye Ödeme Bilgisi
✅ Badge ile gösterilecek
✅ "Ödeme Yapıldı" / "Ödeme Bekleniyor"
✅ Kurye durumu anlayacak

### İade Yönetimi
✅ Otomatik iade hesaplama
✅ Duruma göre iade politikası
✅ Kurye tazminatı
✅ iyzico kaybı yönetimi

### Maliyet
- Aylık: ~₺1,780
- Yıllık: ~₺21,360
- Kabul edilebilir maliyet

---

**Hazırlayan:** Kiro AI  
**Tarih:** 24 Şubat 2026  
**Konu:** Ödeme Bilgisi + İade Yönetimi
