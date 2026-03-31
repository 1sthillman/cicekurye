# 💳 Ödeme Sistemi Mantığı ve Akışı

**Tarih:** 24 Şubat 2026  
**Proje:** ÇiçekKurye  
**Gateway:** iyzico

---

## 🎯 Genel Mantık

### Sistem Mimarisi

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│  Çiçekçi    │────────▶│  ÇiçekKurye  │────────▶│   iyzico    │
│  (Alıcı)    │         │     App      │         │  (Gateway)  │
└─────────────┘         └──────────────┘         └─────────────┘
      │                        │                         │
      │                        │                         │
      ▼                        ▼                         ▼
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Banka     │◀────────│   Firebase   │◀────────│    Banka    │
│  (Çiçekçi)  │         │  (Database)  │         │  (iyzico)   │
└─────────────┘         └──────────────┘         └─────────────┘
```

---

## 📊 Ödeme Akışı (Step by Step)

### 1️⃣ Sipariş Oluşturma

**Çiçekçi:**
```typescript
// Çiçekçi yeni sipariş oluşturur
const order = {
  id: 'order_123',
  floweristId: 'flowerist_456',
  deliveryFee: 50,  // ₺50
  status: 'pending',
  paymentStatus: 'unpaid'
}

// Firebase'e kaydedilir
await setDoc(doc(db, 'orders', order.id), order);
```

**Sonuç:**
- ✅ Sipariş oluşturuldu
- ❌ Henüz ödeme yapılmadı
- 📱 Kuryeler siparişi görebilir

---

### 2️⃣ Kurye Teklif Verme

**Kurye:**
```typescript
// Kurye siparişe teklif verir
const bid = {
  id: 'bid_789',
  orderId: 'order_123',
  courierId: 'courier_999',
  amount: 50,  // ₺50 teklif
  status: 'pending'
}

await setDoc(doc(db, 'bids', bid.id), bid);
```

**Sonuç:**
- ✅ Teklif gönderildi
- 📧 Çiçekçiye bildirim gitti
- ⏳ Çiçekçi onayı bekleniyor

---

### 3️⃣ Teklif Kabul ve Ödeme

**Çiçekçi:**
```typescript
// Çiçekçi teklifi kabul eder
await acceptBid(bid.id);

// Ödeme modalı açılır
<PaymentModal
  orderId="order_123"
  orderNumber="ORD-123"
  amount={50}
  onSuccess={handlePaymentSuccess}
/>
```

**PaymentModal Açıldı:**
```
┌─────────────────────────────────┐
│         Ödeme Ekranı            │
├─────────────────────────────────┤
│  Ödenecek Tutar: ₺50.00        │
│                                 │
│  □ Kayıtlı Kartlarım           │
│    ├─ VISA •••• 1234           │
│    └─ MASTERCARD •••• 5678     │
│                                 │
│  □ Yeni Kart ile Öde           │
│                                 │
│  [Ödemeyi Tamamla]             │
└─────────────────────────────────┘
```

---

### 4️⃣ Kart Bilgileri Girişi

**Seçenek A: Kayıtlı Kart**
```typescript
// Çiçekçi kayıtlı kartını seçer
const selectedCard = {
  id: 'card_111',
  cardToken: 'iyzico_token_xxx',  // iyzico'dan alınan token
  last4: '1234',
  brand: 'visa'
}

// Token ile ödeme yapılır (güvenli)
await iyzicoService.createPayment({
  cardToken: selectedCard.cardToken,
  amount: 50
});
```

**Seçenek B: Yeni Kart**
```typescript
// Çiçekçi yeni kart bilgilerini girer
const cardData = {
  cardNumber: '5528 7900 0000 0001',
  cardHolder: 'AHMET YILMAZ',
  expiryMonth: '12',
  expiryYear: '30',
  cvc: '123'
}

// Doğrulama yapılır
if (!iyzicoService.validateCardNumber(cardData.cardNumber)) {
  return error('Geçersiz kart numarası');
}

// Ödeme oluşturulur
await iyzicoService.createPayment({
  ...cardData,
  amount: 50
});
```

---

### 5️⃣ iyzico'ya Gönderim

**Backend (Firebase Cloud Function):**
```typescript
// ÖNEMLİ: Bu işlem backend'de yapılmalı (güvenlik)
export const createPayment = functions.https.onCall(async (data) => {
  const iyzipay = new Iyzipay({
    apiKey: 'sandbox-xxx',
    secretKey: 'sandbox-yyy',
    uri: 'https://sandbox-api.iyzipay.com'
  });

  const request = {
    locale: 'tr',
    conversationId: 'conv_123',
    price: '50.00',
    paidPrice: '50.00',
    currency: 'TRY',
    basketId: 'order_123',
    paymentChannel: 'WEB',
    paymentGroup: 'PRODUCT',
    
    // Kart bilgileri
    paymentCard: {
      cardHolderName: 'AHMET YILMAZ',
      cardNumber: '5528790000000001',
      expireMonth: '12',
      expireYear: '2030',
      cvc: '123',
      registerCard: '1'  // Kartı kaydet
    },
    
    // Alıcı bilgileri
    buyer: {
      id: 'flowerist_456',
      name: 'Ahmet',
      surname: 'Yılmaz',
      email: 'ahmet@example.com',
      identityNumber: '11111111111',
      registrationAddress: 'İstanbul',
      city: 'İstanbul',
      country: 'Turkey',
      ip: '85.34.78.112'
    },
    
    // Adres bilgileri
    shippingAddress: {
      contactName: 'Ahmet Yılmaz',
      city: 'İstanbul',
      country: 'Turkey',
      address: 'Kadıköy, İstanbul'
    },
    
    billingAddress: {
      contactName: 'Ahmet Yılmaz',
      city: 'İstanbul',
      country: 'Turkey',
      address: 'Kadıköy, İstanbul'
    },
    
    // Ürün bilgileri
    basketItems: [
      {
        id: 'order_123',
        name: 'Çiçek Teslimat Ücreti',
        category1: 'Teslimat',
        itemType: 'PHYSICAL',
        price: '50.00'
      }
    ]
  };

  // iyzico'ya gönder
  return new Promise((resolve, reject) => {
    iyzipay.payment.create(request, (err, result) => {
      if (err) {
        reject(err);
      } else {
        resolve(result);
      }
    });
  });
});
```

---

### 6️⃣ 3D Secure Doğrulama

**iyzico Response:**
```typescript
{
  status: 'success',
  locale: 'tr',
  systemTime: 1708790400000,
  conversationId: 'conv_123',
  
  // 3D Secure için HTML içeriği
  threeDSHtmlContent: '<html>...</html>',
  
  // Ödeme bilgileri
  paymentId: 'iyzico_payment_xxx',
  price: 50.00,
  paidPrice: 50.00,
  currency: 'TRY',
  
  // Kart bilgileri
  cardToken: 'iyzico_token_xxx',  // Gelecek ödemeler için
  cardUserKey: 'user_key_xxx',
  lastFourDigits: '0001',
  cardAssociation: 'MASTER_CARD',
  cardFamily: 'Bonus',
  cardBankName: 'Akbank'
}
```

**3D Secure Ekranı:**
```
┌─────────────────────────────────┐
│      Akbank 3D Secure           │
├─────────────────────────────────┤
│  Kart: VISA •••• 0001          │
│  Tutar: ₺50.00                 │
│                                 │
│  SMS ile gelen şifreyi girin:  │
│  [______]                       │
│                                 │
│  [Onayla]  [İptal]             │
└─────────────────────────────────┘
```

**Kullanıcı:**
- SMS'ten şifreyi alır: `123456`
- Şifreyi girer
- Onayla butonuna tıklar

---

### 7️⃣ Ödeme Onayı

**iyzico Final Response:**
```typescript
{
  status: 'success',
  paymentId: 'iyzico_payment_xxx',
  paymentStatus: 'SUCCESS',
  fraudStatus: 1,  // Fraud kontrolü geçti
  
  // İşlem detayları
  merchantCommissionRate: 2.99,
  merchantCommissionRateAmount: 1.50,
  iyziCommissionRateAmount: 0.25,
  iyziCommissionFee: 0.25,
  
  // Net tutar
  paidPrice: 50.00,
  merchantPayoutAmount: 48.25  // Çiçekçiye gidecek
}
```

**App'te Güncelleme:**
```typescript
// Payment intent güncelle
await updateDoc(doc(db, 'payment_intents', paymentId), {
  status: 'completed',
  iyzicoPaymentId: 'iyzico_payment_xxx',
  completedAt: Timestamp.now()
});

// Transaction kaydet
const transaction = {
  id: 'tx_' + Date.now(),
  type: 'order_payment',
  orderId: 'order_123',
  amount: 50,
  status: 'completed',
  fromUserId: 'flowerist_456',
  toUserId: 'courier_999',
  iyzicoPaymentId: 'iyzico_payment_xxx',
  createdAt: Timestamp.now()
};

await setDoc(doc(db, 'transactions', transaction.id), transaction);

// Sipariş durumunu güncelle
await updateDoc(doc(db, 'orders', 'order_123'), {
  status: 'accepted',
  paymentStatus: 'paid',
  courierId: 'courier_999',
  paidAt: Timestamp.now()
});
```

---

### 8️⃣ Kurye Teslimat

**Kurye:**
```typescript
// Kurye siparişi alır
await updateOrderStatus('order_123', 'picked_up');

// Kurye teslimat yapar
await updateOrderStatus('order_123', 'in_transit');

// Kurye teslim eder
await updateOrderStatus('order_123', 'delivered');
```

**Her adımda:**
- ✅ Firebase güncellenir
- 📧 Çiçekçiye bildirim gider
- 📍 Konum takibi yapılır

---

### 9️⃣ Kurye Ödemesi

**Otomatik Ödeme (Haftalık/Aylık):**
```typescript
// Sistem otomatik hesaplar
const courierEarnings = {
  courierId: 'courier_999',
  period: {
    start: '2026-02-17',
    end: '2026-02-24'
  },
  orders: [
    { orderId: 'order_123', amount: 50 },
    { orderId: 'order_124', amount: 60 },
    { orderId: 'order_125', amount: 40 }
  ],
  totalAmount: 150,  // ₺150
  commission: 15,    // %10 komisyon
  netAmount: 135     // ₺135 kurye alacak
};

// Payout oluştur
const payout = {
  id: 'payout_' + Date.now(),
  courierId: 'courier_999',
  amount: 135,
  status: 'processing',
  orderIds: ['order_123', 'order_124', 'order_125'],
  bankAccount: {
    iban: 'TR33 0006 1005 1978 6457 8413 26',
    accountHolderName: 'MEHMET DEMİR',
    bankName: 'İş Bankası'
  },
  createdAt: Timestamp.now()
};

await setDoc(doc(db, 'payouts', payout.id), payout);

// Havale/EFT yapılır (manuel veya otomatik)
// Banka API'si ile veya manuel olarak
```

---

## 💰 Para Akışı

### Detaylı Hesaplama

```
Sipariş Tutarı:           ₺50.00
─────────────────────────────────
iyzico Komisyonu:         ₺1.75   (2.99% + ₺0.25)
Platform Komisyonu:       ₺5.00   (10%)
Kurye Kazancı:           ₺43.25
─────────────────────────────────

Çiçekçi Öder:            ₺50.00
Kurye Alır:              ₺43.25
Platform Kazanır:         ₺5.00
iyzico Alır:             ₺1.75
```

### Para Akış Şeması

```
Çiçekçi Bankası
      │
      │ ₺50.00 (Kart ile ödeme)
      ▼
   iyzico
      │
      │ ₺48.25 (iyzico komisyonu düşüldü)
      ▼
Platform Hesabı
      │
      │ ₺43.25 (Platform komisyonu düşüldü)
      ▼
Kurye Bankası (IBAN)
```

---

## 🔒 Güvenlik Katmanları

### 1. Frontend Güvenlik
```typescript
// Kart numarası asla tam saklanmaz
const card = {
  last4: '1234',           // ✅ Sadece son 4 hane
  cardToken: 'token_xxx',  // ✅ Token
  // cardNumber: 'xxx'     // ❌ Asla saklanmaz
};

// CVC asla saklanmaz
// Her işlemde yeniden girilir
```

### 2. Backend Güvenlik
```typescript
// Firebase Cloud Functions
// API anahtarları backend'de
const iyzipay = new Iyzipay({
  apiKey: functions.config().iyzico.api_key,      // ✅ Güvenli
  secretKey: functions.config().iyzico.secret_key  // ✅ Güvenli
});

// Frontend'de asla:
// const apiKey = 'xxx';  // ❌ Tehlikeli
```

### 3. 3D Secure
```typescript
// Her ödeme 3D Secure ile doğrulanır
// SMS şifresi gereklidir
// Fraud kontrolü yapılır
```

### 4. HTTPS
```typescript
// Tüm istekler HTTPS ile şifrelenir
// SSL/TLS sertifikası zorunlu
```

### 5. Token-Based
```typescript
// Kart bilgileri yerine token kullanılır
const payment = {
  cardToken: 'iyzico_token_xxx',  // ✅ Güvenli
  // cardNumber: '5528...'         // ❌ Kullanılmaz
};
```

---

## 📱 Kullanıcı Deneyimi

### Çiçekçi Perspektifi

1. **Sipariş Oluştur**
   - Teslimat detaylarını gir
   - Fotoğraf yükle
   - Gönder

2. **Teklif Bekle**
   - Kuryelerden teklifler gelir
   - Bildirimleri gör
   - Profilleri incele

3. **Teklif Kabul Et**
   - En uygun teklifi seç
   - "Kabul Et" butonuna tıkla
   - Ödeme ekranı açılır

4. **Ödeme Yap**
   - Kayıtlı kart seç VEYA
   - Yeni kart gir
   - 3D Secure doğrula
   - Tamamla

5. **Takip Et**
   - Kurye konumunu gör
   - Anlık bildirimler al
   - Mesajlaş

6. **Değerlendir**
   - Teslimat sonrası
   - Kurye'yi değerlendir
   - Yorum yaz

### Kurye Perspektifi

1. **Müsait Siparişler**
   - Yakındaki siparişleri gör
   - Detayları incele
   - Teklif ver

2. **Teklif Kabul Edildi**
   - Bildirim al
   - Sipariş detaylarını gör
   - Çiçekçi ile iletişime geç

3. **Teslimat Yap**
   - Siparişi al
   - Konumu paylaş
   - Teslim et

4. **Kazanç Takibi**
   - Günlük/haftalık kazanç gör
   - Ödeme geçmişi
   - Bekleyen ödemeler

5. **Ödeme Al**
   - Haftalık/aylık otomatik
   - IBAN'a havale
   - Bildirim al

---

## 🧪 Test Senaryosu

### Tam Akış Testi

```typescript
// 1. Çiçekçi giriş yapar
await login('cicekci@example.com', 'password');

// 2. Sipariş oluşturur
const order = await createOrder({
  pickupAddress: 'Kadıköy, İstanbul',
  deliveryAddress: 'Beşiktaş, İstanbul',
  deliveryFee: 50
});

// 3. Kurye teklif verir
await login('kurye@example.com', 'password');
await createBid(order.id, 50);

// 4. Çiçekçi teklifi kabul eder
await login('cicekci@example.com', 'password');
await acceptBid(bid.id);

// 5. Ödeme yapar
await createPayment({
  orderId: order.id,
  amount: 50,
  cardNumber: '5528 7900 0000 0001',
  expiryMonth: '12',
  expiryYear: '30',
  cvc: '123'
});

// 6. 3D Secure doğrular
await verify3DSecure('123456');

// 7. Kurye teslimat yapar
await login('kurye@example.com', 'password');
await updateOrderStatus(order.id, 'picked_up');
await updateOrderStatus(order.id, 'in_transit');
await updateOrderStatus(order.id, 'delivered');

// 8. Kurye ödeme alır
await createPayout({
  courierId: courier.id,
  amount: 43.25,
  iban: 'TR33...'
});

// ✅ Test başarılı!
```

---

## 📊 Veri Akışı

### Firebase Collections

```
orders/
  └─ order_123/
      ├─ floweristId: 'flowerist_456'
      ├─ courierId: 'courier_999'
      ├─ deliveryFee: 50
      ├─ status: 'delivered'
      └─ paymentStatus: 'paid'

bids/
  └─ bid_789/
      ├─ orderId: 'order_123'
      ├─ courierId: 'courier_999'
      ├─ amount: 50
      └─ status: 'accepted'

payment_intents/
  └─ payment_xxx/
      ├─ orderId: 'order_123'
      ├─ amount: 50
      ├─ status: 'completed'
      └─ iyzicoPaymentId: 'iyzico_xxx'

transactions/
  └─ tx_xxx/
      ├─ orderId: 'order_123'
      ├─ fromUserId: 'flowerist_456'
      ├─ toUserId: 'courier_999'
      ├─ amount: 50
      └─ status: 'completed'

payment_cards/
  └─ card_111/
      ├─ userId: 'flowerist_456'
      ├─ cardToken: 'iyzico_token_xxx'
      ├─ last4: '1234'
      └─ brand: 'visa'

payouts/
  └─ payout_xxx/
      ├─ courierId: 'courier_999'
      ├─ amount: 135
      ├─ orderIds: ['order_123', ...]
      └─ status: 'completed'
```

---

## 🎯 Özet

### Sistem Nasıl Çalışıyor?

1. **Çiçekçi** sipariş oluşturur
2. **Kurye** teklif verir
3. **Çiçekçi** teklifi kabul eder ve **ödeme yapar**
4. **iyzico** ödemeyi işler (3D Secure)
5. **Para** platform hesabına gelir
6. **Kurye** teslimatı yapar
7. **Platform** kuryeye ödeme yapar (IBAN)

### Nerede Kullanılıyor?

- ✅ Sipariş kabul edildiğinde (çiçekçi → platform)
- ✅ Haftalık/aylık ödeme (platform → kurye)
- ✅ İade durumunda (platform → çiçekçi)
- ✅ Komisyon kesintisi (otomatik)

### Güvenlik

- ✅ 3D Secure zorunlu
- ✅ Token-based sistem
- ✅ HTTPS şifreleme
- ✅ PCI DSS uyumlu
- ✅ Backend'de API anahtarları

### Avantajlar

- ✅ Otomatik ödeme
- ✅ Güvenli işlem
- ✅ Türkiye'ye özel (iyzico)
- ✅ Troy kart desteği
- ✅ Kolay entegrasyon

---

**Built with ❤️ using iyzico, React, TypeScript, and Firebase**
