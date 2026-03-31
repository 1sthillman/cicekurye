# 💰 YÜKSEK TEKLİF SENARYOSU ANALİZİ

## 🎯 SORU

**Çiçekçi maksimum kurye ücreti olarak ₺100 belirledi.**  
**Kurye ₺130 teklif verdi.**  
**Komisyon nereden kesilir? ₺100'den mi, ₺130'dan mı?**

---

## ✅ CEVAP: ₺130'DAN KESİLİR

### Sistem Mantığı

Kurye ne teklif verirse, komisyon **O TEKLİFTEN** kesilir.

```
Çiçekçi Maksimum: ₺100
Kurye Teklifi: ₺130

KOMİSYON HESAPLAMA:
├─ Kurye Teklifi: ₺130 (kuryenin istediği tutar)
├─ Kurye Net Kazancı: ₺110.50 (₺130 - %15)
├─ Çiçekçi Ödemesi: ₺149.50 (₺130 + %15)
└─ Platform Komisyonu: ₺39 (₺19.50 + ₺19.50)
```

---

## 📊 DETAYLI HESAPLAMA

### Senaryo 1: Kurye ₺100 Teklif Verir (Maksimum Ücret)

```
Kurye Teklifi:           ₺100.00

KURYE TARAF:
  Teklif Tutarı:         ₺100.00
  Komisyon (-%15):       -₺15.00
  Net Kazanç:            ₺85.00 ✅

ÇİÇEKÇİ TARAF:
  Kurye Ücreti:          ₺100.00
  Komisyon (+%15):       +₺15.00
  Toplam Ödeme:          ₺115.00 ✅

PLATFORM:
  Toplam Kazanç:         ₺30.00
```

### Senaryo 2: Kurye ₺130 Teklif Verir (Maksimumun Üstünde)

```
Kurye Teklifi:           ₺130.00

KURYE TARAF:
  Teklif Tutarı:         ₺130.00
  Komisyon (-%15):       -₺19.50
  Net Kazanç:            ₺110.50 ✅

ÇİÇEKÇİ TARAF:
  Kurye Ücreti:          ₺130.00
  Komisyon (+%15):       +₺19.50
  Toplam Ödeme:          ₺149.50 ⚠️ (Maksimumdan ₺34.50 fazla!)

PLATFORM:
  Toplam Kazanç:         ₺39.00
```

---

## 🎨 KULLANICI ARAYÜZÜNDE NASIL GÖRÜNTÜLENİYOR?

### Çiçekçi Teklif Modalında

```typescript
// Orders.tsx - Bids Modal

<div className="bg-white rounded-lg p-2">
  <p className="text-xs text-gray-500">Kurye Teklifi</p>
  <p className={cn(
    "text-lg font-bold",
    bid.bidAmount > (selectedOrderForBids.maxDeliveryFee || 0)
      ? "text-red-600"  // ⚠️ Maksimumdan yüksekse KIRMIZI
      : "text-[#2d5a27]" // ✅ Maksimumdan düşükse YEŞİL
  )}>
    ₺{bid.bidAmount}  // Kuryenin teklif ettiği tutar
  </p>
  <p className="text-xs text-gray-500">
    Net tutar (kurye alacak)
  </p>
</div>

// Tasarruf veya Ek Maliyet göstergesi
{bid.bidAmount <= calculateCourierNetAmount(maxDeliveryFee) ? (
  // Tasarruf var
  <p className="text-emerald-600">
    ₺{maxDeliveryFee - bid.bidAmount} Tasarruf
  </p>
) : (
  // Ek maliyet var ⚠️
  <p className="text-red-600">
    +₺{bid.bidAmount - maxDeliveryFee} Ek Maliyet
  </p>
)}
```

### Görsel Gösterim

**Maksimum ₺100 için:**

| Kurye Teklifi | Kurye Alacak | Çiçekçi Ödeyecek | Durum |
|--------------|--------------|------------------|-------|
| ₺80 | ₺68 | ₺92 | ✅ Tasarruf: ₺23 |
| ₺90 | ₺76.50 | ₺103.50 | ✅ Tasarruf: ₺11.50 |
| ₺100 | ₺85 | ₺115 | ✅ Maksimum |
| ₺110 | ₺93.50 | ₺126.50 | ⚠️ Ek Maliyet: ₺11.50 |
| ₺130 | ₺110.50 | ₺149.50 | ⚠️ Ek Maliyet: ₺34.50 |

---

## 🔍 KOD ANALİZİ

### 1. Komisyon Hesaplama (commissionCalculator.ts)

```typescript
// Kurye'nin alacağı net tutar
export function calculateCourierNetAmount(bidAmount: number): number {
  const commission = bidAmount * COURIER_COMMISSION_RATE; // %15
  const netAmount = bidAmount - commission;
  return Math.round(netAmount * 100) / 100;
}

// Çiçekçinin ödeyeceği toplam tutar
export function calculateFloweristPayment(bidAmount: number): number {
  const commission = bidAmount * FLOWERIST_COMMISSION_RATE; // %15
  const totalPayment = bidAmount + commission;
  return Math.round(totalPayment * 100) / 100;
}
```

**ÖNEMLİ:** Her iki fonksiyon da `bidAmount` parametresini kullanır.  
Yani komisyon **kuryenin teklif ettiği tutardan** hesaplanır, maksimum ücretten değil!

### 2. Teklif Kabul (Orders.tsx)

```typescript
const handleAcceptBid = async (bid: CourierBid, order: Order) => {
  // Bid'i kabul et
  await bidService.acceptBid(bid.id);

  // Siparişi güncelle
  await updateDocument('orders', order.id, {
    status: 'pending_payment',
    courierId: bid.courierId,
    courierName: bid.courierName,
    deliveryFee: bid.bidAmount, // ✅ Kuryenin teklif ettiği tutar
    acceptedBidId: bid.id,
    updatedAt: new Date(),
  });
  
  // Ödeme modalını aç
  setOrderToPay({ 
    ...order, 
    deliveryFee: bid.bidAmount // ✅ Kuryenin teklif ettiği tutar
  });
  setShowPaymentModal(true);
}
```

### 3. Ödeme Modalı (PaymentApprovalModal.tsx)

```typescript
// Ödeme modalında gösterilen tutar
const courierNetAmount = calculateCourierNetAmount(order.deliveryFee);
const floweristPayment = calculateFloweristPayment(order.deliveryFee);
const platformCommission = calculatePlatformCommission(order.deliveryFee);

// order.deliveryFee = bid.bidAmount (kuryenin teklif ettiği tutar)
```

---

## 💡 NEDEN BU MANTIK?

### 1. Adil Sistem
- Kurye ne teklif verirse, o tutardan komisyon kesilir
- Çiçekçi ne kadar ödeyeceğini önceden görür
- Şeffaf ve net

### 2. Piyasa Dinamiği
- Kurye yüksek teklif verirse, çiçekçi kabul etmeyebilir
- Düşük teklifler daha çekici
- Rekabetçi fiyatlandırma

### 3. Çiçekçi Kontrolü
- Çiçekçi maksimum ücreti belirler
- Yüksek teklifleri görebilir (kırmızı renk)
- Kabul edip etmemekte özgür

---

## 🎯 ÖRNEKLER

### Örnek 1: Akıllı Kurye (Düşük Teklif)

```
Çiçekçi Maksimum: ₺100
Kurye Teklifi: ₺80

Kurye Kazancı: ₺68 (₺80 - %15)
Çiçekçi Ödemesi: ₺92 (₺80 + %15)
Çiçekçi Tasarrufu: ₺23 (₺115 - ₺92)

Sonuç: ✅ Teklif kabul edilme şansı yüksek!
```

### Örnek 2: Hırslı Kurye (Yüksek Teklif)

```
Çiçekçi Maksimum: ₺100
Kurye Teklifi: ₺130

Kurye Kazancı: ₺110.50 (₺130 - %15)
Çiçekçi Ödemesi: ₺149.50 (₺130 + %15)
Çiçekçi Ek Maliyeti: ₺34.50 (₺149.50 - ₺115)

Sonuç: ⚠️ Teklif kabul edilme şansı düşük!
Çiçekçi başka kurye bekleyebilir.
```

### Örnek 3: Maksimum Teklif

```
Çiçekçi Maksimum: ₺100
Kurye Teklifi: ₺100

Kurye Kazancı: ₺85 (₺100 - %15)
Çiçekçi Ödemesi: ₺115 (₺100 + %15)

Sonuç: ✅ Dengeli teklif, kabul edilebilir.
```

---

## 🚨 ÖNEMLİ NOTLAR

### 1. Maksimum Ücret Sadece Referans
- Çiçekçi maksimum ₺100 yazsa bile
- Kurye ₺130 teklif verebilir
- Sistem bunu engellemez
- Çiçekçi karar verir (kabul eder veya etmez)

### 2. Komisyon Her Zaman Teklif Tutarından
- Kurye ₺50 teklif verse → ₺50'den %15 kesilir
- Kurye ₺100 teklif verse → ₺100'den %15 kesilir
- Kurye ₺200 teklif verse → ₺200'den %15 kesilir

### 3. Çiçekçi Görünümü
```typescript
// Teklif maksimumdan yüksekse KIRMIZI gösterilir
bid.bidAmount > maxDeliveryFee ? "text-red-600" : "text-[#2d5a27]"

// Ek maliyet hesaplanır ve gösterilir
+₺{bid.bidAmount - maxDeliveryFee} Ek Maliyet
```

---

## 📊 KARŞILAŞTIRMA TABLOSU

### Çiçekçi Maksimum: ₺100

| Kurye Teklifi | Komisyon Kesilen Tutar | Kurye Net | Çiçekçi Öder | Platform | Durum |
|--------------|------------------------|-----------|--------------|----------|-------|
| ₺60 | ₺60 | ₺51 | ₺69 | ₺18 | ✅ Çok Ucuz |
| ₺80 | ₺80 | ₺68 | ₺92 | ₺24 | ✅ Ucuz |
| ₺100 | ₺100 | ₺85 | ₺115 | ₺30 | ✅ Maksimum |
| ₺120 | ₺120 | ₺102 | ₺138 | ₺36 | ⚠️ Pahalı |
| ₺130 | ₺130 | ₺110.50 | ₺149.50 | ₺39 | ⚠️ Çok Pahalı |
| ₺150 | ₺150 | ₺127.50 | ₺172.50 | ₺45 | ❌ Aşırı Pahalı |

---

## 🎉 SONUÇ

### ✅ CEVAP

**Kurye ₺130 teklif verirse:**
- Komisyon **₺130'dan** kesilir (₺100'den değil)
- Kurye alır: ₺110.50 (₺130 - %15)
- Çiçekçi öder: ₺149.50 (₺130 + %15)
- Platform alır: ₺39 (%15 + %15)

### 💡 MANTIK

Sistem **kuryenin teklif ettiği tutarı** baz alır, maksimum ücreti değil.

**Neden?**
1. Adil ve şeffaf
2. Piyasa dinamiği (rekabetçi fiyatlandırma)
3. Çiçekçi kontrolü (yüksek teklifleri reddedebilir)

### 🎯 ÇİÇEKÇİ KORUMASI

Sistem çiçekçiyi korur:
- Yüksek teklifler KIRMIZI gösterilir
- Ek maliyet açıkça belirtilir
- Çiçekçi kabul etmek zorunda değil
- Başka kurye bekleyebilir

---

**Hazırlayan:** Kiro AI  
**Tarih:** 24 Şubat 2026  
**Senaryo:** Yüksek Teklif Analizi
