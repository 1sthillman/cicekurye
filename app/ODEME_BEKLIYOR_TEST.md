# Ödeme Bekliyor Sekmesi Test Rehberi

## Sorun
"Ödeme Bekliyor" sekmesinde siparişler görünmüyor.

## Olası Nedenler

### 1. Sipariş Durumu Yanlış
Sipariş `pending_payment` durumunda değil, başka bir durumda olabilir.

### 2. Firebase'de Sipariş Yok
Gerçekten `pending_payment` durumunda sipariş olmayabilir.

### 3. Filtre Çalışmıyor
Filtre mantığında sorun olabilir (ama kod doğru görünüyor).

## Test Adımları

### Adım 1: Console Logları Kontrol Et
1. Çiçekçi hesabıyla giriş yap
2. Siparişler sayfasına git
3. F12 ile console'u aç
4. Şu logları kontrol et:
   ```
   📊 Tüm siparişler: X
   📊 Pending_payment siparişler: Y
   📊 Seçili filtre: pending_payment
   📊 Filtrelenmiş siparişler: Z
   ```

### Adım 2: Sipariş Durumunu Kontrol Et
1. "Aktif" sekmesine git
2. Tüm siparişleri gör
3. Hangi durumda siparişler var?
4. "Ödeme Bekliyor" badge'i olan sipariş var mı?

### Adım 3: Yeni Test Siparişi Oluştur
1. Kurye hesabıyla giriş yap
2. Müsait siparişlerden birini kabul et
3. Çiçekçi hesabına geç
4. "Ödeme Bekliyor" sekmesine git
5. Sipariş görünüyor mu?

## Debug Script

Firebase'de pending_payment siparişleri kontrol etmek için:

```javascript
// Firebase Console'da çalıştır
const db = firebase.firestore();
db.collection('orders')
  .where('status', '==', 'pending_payment')
  .get()
  .then(snapshot => {
    console.log('Pending payment siparişler:', snapshot.size);
    snapshot.forEach(doc => {
      const data = doc.data();
      console.log('Sipariş:', {
        id: doc.id,
        orderNumber: data.orderNumber,
        status: data.status,
        floweristId: data.floweristId,
        courierId: data.courierId
      });
    });
  });
```

## Çözüm Senaryoları

### Senaryo 1: Sipariş Yok
**Durum:** Console'da "Pending_payment siparişler: 0"

**Çözüm:** Yeni test siparişi oluştur
1. Kurye ile sipariş kabul et
2. Sipariş otomatik `pending_payment` olacak
3. Çiçekçi tarafında görünecek

### Senaryo 2: Sipariş Var Ama Görünmüyor
**Durum:** Console'da "Pending_payment siparişler: 1" ama liste boş

**Çözüm:** Filtre mantığı sorunu
1. `statusFilter` değerini kontrol et
2. `filteredOrders` array'ini kontrol et
3. Console loglarına bak

### Senaryo 3: Sipariş Başka Durumda
**Durum:** Sipariş `assigned` veya başka durumda

**Çözüm:** Sipariş durumunu düzelt
1. Firebase Console'a git
2. Orders collection'ı aç
3. Siparişi bul
4. Status'u `pending_payment` yap
5. Sayfayı yenile

## Beklenen Davranış

### Doğru Akış
```
1. Kurye sipariş kabul eder
   ↓
2. Order status: pending_payment
   ↓
3. Çiçekçi "Ödeme Bekliyor" sekmesinde görür
   ↓
4. Yeşil "Ödeme Yap" butonu var
   ↓
5. Ödeme yapılır
   ↓
6. Order status: assigned
   ↓
7. "Atandı" sekmesine geçer
```

### Kontrol Listesi
- [ ] Console'da pending_payment sipariş sayısı > 0
- [ ] "Ödeme Bekliyor" sekmesi görünüyor
- [ ] Sekmeye tıklayınca filtre değişiyor
- [ ] Filtrelenmiş sipariş sayısı doğru
- [ ] Siparişler listede görünüyor
- [ ] "Ödeme Yap" butonu var

## Hızlı Test Komutu

```bash
# Dev server'ı başlat
npm run dev

# Yeni terminal'de Firebase emulator
firebase emulators:start
```

## Sorun Devam Ederse

### 1. Sayfayı Yenile
- Hard refresh: Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)
- Cache temizle

### 2. Console Hatalarını Kontrol Et
- Kırmızı hata var mı?
- Network sekmesinde 404 veya 500 var mı?

### 3. Firebase Bağlantısını Kontrol Et
- Firebase console'da orders collection var mı?
- Firestore rules doğru mu?
- Authentication çalışıyor mu?

## Örnek Console Çıktısı

### Başarılı Durum
```
📊 Tüm siparişler: 5
📊 Pending_payment siparişler: 2
📊 Seçili filtre: pending_payment
📊 Filtrelenmiş siparişler: 2
```

### Sorunlu Durum
```
📊 Tüm siparişler: 5
📊 Pending_payment siparişler: 0  ← SORUN!
📊 Seçili filtre: pending_payment
📊 Filtrelenmiş siparişler: 0
```

## İletişim

Sorun devam ederse:
1. Console loglarını kaydet
2. Ekran görüntüsü al
3. Firebase console'dan sipariş durumlarını kontrol et
4. Hata mesajlarını paylaş

---

**Tarih:** 24 Şubat 2026
**Durum:** Debug Modu Aktif
**Console Logları:** Eklendi ✅
