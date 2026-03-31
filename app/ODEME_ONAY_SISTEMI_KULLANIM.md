# Ödeme Onay Sistemi - Kullanım Kılavuzu

## Sistem Özeti
Kurye bir teklifi kabul ettiğinde veya siparişi aldığında, çiçekçinin önce ödeme yapması gerekiyor. Ödeme tamamlanana kadar kurye teslimat yapamaz.

## Akış

### 1. Kurye Teklif Kabul Eder
- Kurye "Müsait Siparişler" sayfasından teklif verir veya direkt kabul eder
- Sipariş durumu otomatik olarak `pending_payment` (Ödeme Bekliyor) olur
- Kurye bilgileri siparişe kaydedilir

### 2. Çiçekçi Ödeme Yapar
- Çiçekçinin "Siparişler" sayfasında otomatik olarak ödeme modalı açılır
- Modal şunları gösterir:
  - Sipariş detayları
  - Ödenecek kurye ücreti
  - İki ödeme seçeneği:
    - **Cüzdan**: Bakiyeden anında düşer
    - **Kart**: Güvenli kart ile ödeme

#### Cüzdan ile Ödeme
1. "Cüzdan Bakiyesi" seçeneğine tıkla
2. Mevcut bakiye kontrol edilir
3. Yetersiz bakiye varsa uyarı gösterilir
4. "Öde" butonuna tıkla
5. Bakiyeden düşer, sipariş `assigned` durumuna geçer

#### Kart ile Ödeme
1. "Kredi/Banka Kartı" seçeneğine tıkla
2. Kart bilgilerini gir:
   - Kart numarası (16 haneli)
   - Kart sahibi adı
   - Son kullanma tarihi (Ay/Yıl)
   - CVC (3-4 haneli)
3. İsteğe bağlı: "Kartımı kaydet" seçeneğini işaretle
4. "Öde" butonuna tıkla
5. Ödeme işlenir, sipariş `assigned` durumuna geçer

### 3. Kurye Teslimat Yapar
- Ödeme tamamlandıktan sonra kurye bildirim alır
- "Teslimatlarım" sayfasında sipariş artık aktif görünür
- Kurye normal teslimat akışını takip eder:
  1. Dükkandan ürünü al
  2. Müşteriye teslimat yap

## Kurye Tarafında Görünüm

### Ödeme Beklerken
- "Teslimatlarım" sayfasında turuncu uyarı mesajı:
  ```
  ⚠️ Ödeme Bekleniyor
  X sipariş için mağazanın ödemeyi onaylaması bekleniyor.
  Ödeme tamamlandıktan sonra teslimat yapabilirsiniz.
  ```
- Sipariş detayları gösterilir ama aksiyon butonları yok
- Durum: "Ödeme Bekliyor" (turuncu rozet)

### Ödeme Tamamlandıktan Sonra
- Uyarı mesajı kaybolur
- Sipariş "Aktif Teslimatlar" listesine geçer
- "Ürünü Teslim Aldım" ve "Yol Tarifi" butonları aktif olur
- Durum: "Atandı" (mavi rozet)

## Çiçekçi Tarafında Görünüm

### Teklif Kabul Edildiğinde
- Ödeme modalı otomatik açılır
- Sipariş listesinde "Ödeme Bekliyor" filtresi ile görülebilir
- Durum: "Ödeme Bekliyor" (turuncu rozet)

### Ödeme Tamamlandıktan Sonra
- Modal kapanır
- Sipariş "Atandı" durumuna geçer
- Kurye takibi başlar
- Durum: "Atandı" (mavi rozet)

## Önemli Notlar

### Bakiye Kontrolü
- Cüzdan ödemesi için yeterli bakiye olmalı
- Yetersiz bakiye durumunda kart ile ödeme yapılabilir
- Bakiye "Cüzdan" sayfasından yüklenebilir

### Güvenlik
- Tüm kart bilgileri güvenli şekilde işlenir
- iyzico ödeme altyapısı kullanılır
- Kart bilgileri kaydedilebilir (isteğe bağlı)

### Gerçek Zamanlı Güncellemeler
- Ödeme yapıldığında her iki taraf da anında güncellenir
- Sayfa yenilemeye gerek yok
- Bildirimler otomatik gönderilir

## Durum Akışı
```
Bekliyor → Ödeme Bekliyor → Atandı → Alındı → Yolda → Teslim Edildi
```

## Sorun Giderme

### Ödeme Modalı Açılmıyor
- Sayfayı yenile
- "Siparişler" sekmesine git
- "Ödeme Bekliyor" filtresini seç
- Siparişi bul ve detaylarına bak

### Yetersiz Bakiye
- "Cüzdan" sekmesine git
- "Bakiye Yükle" butonuna tıkla
- İstediğin paketi seç ve ödeme yap
- Veya kart ile direkt ödeme yap

### Kart Ödemesi Başarısız
- Kart bilgilerini kontrol et
- İnternet bağlantını kontrol et
- Farklı bir kart dene
- Veya cüzdan ile ödeme yap

## Destek
Herhangi bir sorun yaşarsan, lütfen destek ekibiyle iletişime geç.
