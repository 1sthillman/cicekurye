# ✅ Envanter Sistemi - Final Versiyon

## Konsept

Envanter = Yayınlanmamış Siparişler

- Yeni Sipariş modalı ile tamamen aynı
- Yayın tarihi/saati belirlenebilir
- Zamanlanmış otomatik yayınlama
- Taslak siparişler envanterde görünür

## Nasıl Çalışır?

### 1. Yeni Sipariş Oluşturma
1. Envanter sayfasında "Yeni Sipariş" butonuna tıkla
2. NewOrderModal açılır (Dashboard'daki ile aynı)
3. Tüm bilgileri doldur:
   - Ürünler
   - Müşteri bilgileri
   - Teslimat adresi
   - Teslimat tarihi/saati
   - Max teslimat ücreti
4. **Yayın Zamanı** bölümünde:
   - "Hemen yayınla" → Kuryeler hemen görür
   - "Zamanla" → Belirlenen tarih/saatte yayınlanır

### 2. Envanterde Görünme
- **Zamanlanmış**: `publishAt` tarihi olan siparişler
- **Taslak**: `publishAt` olmayan, kurye atanmamış siparişler
- **Yayınlanmış**: Kuryeler görebilir, envanterde görünmez

### 3. Otomatik Yayınlama
- Her dakika kontrol edilir
- Yayın tarihi geçmiş siparişler otomatik yayınlanır
- Envanterde "Zamanlanmış" → "Yayında" olur
- Kuryeler görebilir hale gelir

## Özellikler

### İstatistikler
- **Toplam**: Tüm envanter siparişleri
- **Zamanlanmış**: Yayın tarihi olan siparişler (turuncu)
- **Taslak**: Yayın tarihi olmayan siparişler (yeşil)

### Sipariş Kartları
- Sipariş numarası
- Müşteri adı
- Teslimat adresi
- Ürün listesi (ilk 2 ürün)
- Max teslimat ücreti
- Yayın tarihi/saati (zamanlanmış ise)

### Aksiyonlar
- **Yayınla**: Zamanlanmış siparişi hemen yayınla
- **Düzenle**: Sipariş bilgilerini güncelle
- **Sil**: Siparişi iptal et

## Kullanım Senaryoları

### Senaryo 1: Hemen Yayınla
```
1. Yeni Sipariş oluştur
2. "Hemen yayınla" seç
3. Kaydet
→ Kuryeler hemen görür
→ Envanterde görünmez
```

### Senaryo 2: Zamanlanmış Yayın
```
1. Yeni Sipariş oluştur
2. "Zamanla" seç
3. Yarın saat 10:00 seç
4. Kaydet
→ Envanterde "Zamanlanmış" olarak görünür
→ Yarın 10:00'da otomatik yayınlanır
→ Kuryeler o andan itibaren görür
```

### Senaryo 3: Taslak (Yayın Tarihi Yok)
```
1. Yeni Sipariş oluştur
2. "Zamanla" seç
3. Tarihi boş bırak (veya geçmiş tarih)
4. Kaydet
→ Envanterde "Taslak" olarak görünür
→ Manuel "Yayınla" butonuna basılana kadar bekler
```

## Teknik Detaylar

### Veri Yapısı
```typescript
interface Order {
  // ... diğer alanlar
  publishAt?: Date; // Yayın tarihi/saati
  status: 'pending' | 'assigned' | ...;
  courierId?: string;
}
```

### Envanter Filtresi
```typescript
// Envanterde gösterilecek siparişler:
const inventoryOrders = orders.filter(order => {
  const hasPublishAt = !!order.publishAt;
  const isPendingDraft = order.status === 'pending' && !order.courierId;
  return hasPublishAt || isPendingDraft;
});
```

### Otomatik Yayınlama
```typescript
// Her dakika kontrol
setInterval(() => {
  const now = new Date();
  orders.forEach(order => {
    if (order.publishAt && order.publishAt <= now) {
      // Yayınla (publishAt'ı kaldır)
      updateOrderStatus(order.id, 'pending');
    }
  });
}, 60000);
```

## Avantajlar

1. **Tek Sistem**: Ürün ve sipariş ayrımı yok, hepsi sipariş
2. **Aynı Modal**: NewOrderModal kullanılıyor, kod tekrarı yok
3. **Otomatik Yayın**: Zamanlanmış siparişler otomatik yayınlanır
4. **Real-time**: Firebase subscription ile anlık güncelleme
5. **Offline**: IndexedDB ile offline çalışır

## Farklar (Eski Sistem vs Yeni Sistem)

### Eski Sistem (Product)
- Ayrı Product modeli
- Ayrı productService
- Ayrı form alanları
- Ayrı Firebase collection (products)
- Ayrı IndexedDB store

### Yeni Sistem (Order)
- Order modeli kullanılıyor
- orderService kullanılıyor
- NewOrderModal kullanılıyor
- orders collection kullanılıyor
- orders store kullanılıyor

## Sonuç

Envanter artık "yayınlanmamış siparişler" demek. Yeni Sipariş modalı ile tamamen aynı çalışıyor, sadece yayın tarihi/saati eklenmiş. Zamanlanmış siparişler otomatik yayınlanıyor.

---

**Basit, temiz, tek sistem!**
