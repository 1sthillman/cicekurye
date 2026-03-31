# 🚀 Admin Panel - Hızlı Başlangıç Kılavuzu

## 📋 İçindekiler
1. [Giriş](#giriş)
2. [Temel Özellikler](#temel-özellikler)
3. [Hızlı Kullanım](#hızlı-kullanım)
4. [Sık Kullanılan İşlemler](#sık-kullanılan-işlemler)
5. [Sorun Giderme](#sorun-giderme)

---

## 🎯 Giriş

Admin paneli, Çiçek Kurye platformunun tam kontrol merkezidir. Siparişleri yönetin, kullanıcıları onaylayın, kuryeleri takip edin ve finansal işlemleri gerçekleştirin.

### Erişim
1. Uygulamayı başlatın: `npm run dev`
2. Admin hesabıyla giriş yapın
3. Dashboard otomatik açılır

---

## ⚡ Temel Özellikler

### 1. 📊 Dashboard
**Ne yapar:** Tüm metrikleri tek bakışta gösterir
- Toplam sipariş, aktif sipariş
- Kullanıcı sayıları
- Gelir metrikleri
- Canlı aktivite

**Hızlı Erişim:**
- "Kurye Konumları" butonu → Canlı harita
- "Yenile" butonu → Verileri güncelle

---

### 2. 🗺️ Kurye Takip Sistemi
**Ne yapar:** Aktif teslimat yapan kuryeleri haritada gösterir

**Nasıl Kullanılır:**
1. Dashboard'da "Kurye Konumları" butonuna tıklayın
2. Harita açılır (sadece aktif teslimat yapan kuryeler)
3. Mavi marker'a tıklayarak kurye detaylarını görün
4. Harita otomatik olarak 10 saniyede bir güncellenir

**Özellikler:**
- ✅ Sade OpenStreetMap
- ✅ Gerçek zamanlı konum
- ✅ Sipariş ID gösterimi
- ✅ Firebase optimize edilmiş

---

### 3. 📦 Sipariş Yönetimi
**Ne yapar:** Tüm siparişleri yönetir

**Hızlı İşlemler:**
1. **Sipariş Detayı:** "Detay" butonuna tıklayın
2. **Kurye Atama:** Dropdown'dan kurye seçin → "Ata"
3. **Durum Güncelleme:** Hızlı işlemler butonlarını kullanın
4. **İptal:** "İptal" butonuna tıklayın
5. **Silme:** "Sil" butonuna tıklayın (kalıcı)

**Filtreleme:**
- Tümü, Bekliyor, Atandı, Alındı, Yolda, Teslim Edildi, İptal

**Arama:**
- Sipariş numarası, müşteri adı, telefon

---

### 4. 👥 Kullanıcı Yönetimi
**Ne yapar:** Çiçekçi ve kuryeleri yönetir

**Hızlı İşlemler:**
1. **Düzenleme:** "Düzenle" → Bilgileri güncelle → "Kaydet"
2. **Onaylama:** "Onayla" butonuna tıklayın
3. **Engelleme:** "Engelle" butonuna tıklayın
4. **Bakiye:** Düzenleme modalında bakiye değiştirin

**Filtreleme:**
- Tümü, Aktif, Bekleyen, Engelli

**Arama:**
- İsim, email, telefon

---

### 5. 💰 Finansal Yönetim
**Ne yapar:** Gelir ve komisyon yönetimi

**Özellikler:**
- Toplam gelir, komisyon, net gelir
- Günlük/Aylık raporlar
- Komisyon breakdown (%40 platform)
- Bakiye düzeltme aracı

**Bakiye Düzeltme:**
1. Kullanıcı ID girin
2. Tutar girin (+ veya -)
3. Açıklama yazın
4. "Bakiye Düzelt" butonuna tıklayın

---

### 6. 🔔 Bildirim Sistemi
**Ne yapar:** Kullanıcılara bildirim gönderir

**Bildirim Türleri:**
1. **Tekil:** Bir kullanıcıya
2. **Rol:** Tüm çiçekçilere veya kuryelere
3. **Tümü:** Tüm kullanıcılara

**Hızlı Gönderim:**
1. Alıcı türünü seçin
2. Başlık ve mesaj yazın
3. Tür ve öncelik seçin
4. "Bildirim Gönder" butonuna tıklayın

**Şablonlar:**
- Sağ taraftaki şablonlardan birini seçin
- Otomatik form doldurulur

---

### 7. 📈 Analitik
**Ne yapar:** Detaylı istatistikler gösterir

**Metrikler:**
- Başarı oranı, iptal oranı
- Ortalama teslimat süresi
- Kullanıcı ve sipariş istatistikleri
- Gelir analizi

---

## 🎯 Sık Kullanılan İşlemler

### İşlem 1: Yeni Siparişe Kurye Atama
```
1. Siparişler → "Bekliyor" filtresi
2. Sipariş kartında "Detay" butonuna tıkla
3. "Kurye Ata" bölümünde dropdown'dan kurye seç
4. "Ata" butonuna tıkla
5. ✅ Sipariş "Atandı" durumuna geçer
```

### İşlem 2: Kullanıcı Onaylama
```
1. Kullanıcılar → "Bekleyen" filtresi
2. Kullanıcı kartında "Düzenle" butonuna tıkla
3. "Onaylı" checkbox'ını işaretle
4. "Kaydet" butonuna tıkla
5. ✅ Kullanıcı aktif olur
```

### İşlem 3: Kurye Konumlarını Görüntüleme
```
1. Dashboard → "Kurye Konumları" butonu
2. Harita açılır
3. Mavi marker'lara tıklayarak detayları gör
4. ✅ Aktif teslimat yapan kuryeler görünür
```

### İşlem 4: Toplu Bildirim Gönderme
```
1. Bildirimler → "Rol" seçeneği
2. "Kuryeler" veya "Çiçekçiler" seç
3. Başlık ve mesaj yaz
4. "Bildirim Gönder" butonuna tıkla
5. ✅ Tüm seçilen role bildirim gider
```

### İşlem 5: Bakiye Ekleme
```
1. Finansal Yönetim → Bakiye Düzeltme
2. Kullanıcı ID gir
3. Pozitif tutar gir (örn: 100)
4. Açıklama yaz (örn: "Bonus ödeme")
5. "Bakiye Düzelt" butonuna tıkla
6. ✅ Bakiye eklenir
```

---

## 🔧 Sorun Giderme

### Sorun 1: Harita Yüklenmiyor
**Çözüm:**
- Internet bağlantısını kontrol edin
- Browser console'da hata var mı bakın
- Leaflet CSS yüklenmiş mi kontrol edin
- Sayfayı yenileyin (F5)

### Sorun 2: Kurye Konumları Görünmüyor
**Çözüm:**
- Kuryenin aktif teslimatı var mı kontrol edin
- Kuryenin çevrimiçi olduğundan emin olun
- Firebase'de courier_locations collection'ını kontrol edin
- 10 saniye bekleyin (otomatik güncelleme)

### Sorun 3: Bildirim Gönderilmiyor
**Çözüm:**
- Kullanıcı ID'sinin doğru olduğundan emin olun
- Firebase yapılandırmasını kontrol edin
- Network tab'da request'i kontrol edin
- Toast bildirimini okuyun

### Sorun 4: Sipariş Durumu Güncellenmiyor
**Çözüm:**
- Internet bağlantısını kontrol edin
- Firebase Security Rules'u kontrol edin
- Browser console'da hata var mı bakın
- Sayfayı yenileyin

### Sorun 5: Bakiye Düzeltme Çalışmıyor
**Çözüm:**
- Kullanıcı ID'sinin doğru olduğundan emin olun
- Tutar formatını kontrol edin (sayı olmalı)
- Açıklama yazdığınızdan emin olun
- Firebase'de users collection'ını kontrol edin

---

## 📱 Mobil Kullanım

### Mobil Menü
- Sol üst köşedeki hamburger menüye tıklayın
- Menü açılır
- İstediğiniz sayfaya gidin
- Menü otomatik kapanır

### Mobil Harita
- Parmakla zoom yapabilirsiniz
- Kaydırarak haritayı hareket ettirebilirsiniz
- Marker'lara dokunarak detayları görün

### Mobil Modaller
- Modaller tam ekran açılır
- Kaydırılabilir içerik
- X butonuyla kapatın

---

## 🎓 İpuçları

### İpucu 1: Hızlı Filtreleme
Siparişler ve kullanıcılar sayfasında üst kısımdaki filtreleri kullanarak hızlıca istediğiniz verilere ulaşın.

### İpucu 2: Arama Fonksiyonu
Arama kutusuna sipariş numarası, kullanıcı adı veya telefon yazarak hızlıca bulun.

### İpucu 3: Kurye Seçimi
Kurye atarken çevrimiçi kuryeleri (🟢) tercih edin, daha hızlı teslimat olur.

### İpucu 4: Bildirim Şablonları
Sık kullanılan mesajlar için şablonları kullanın, zaman kazanın.

### İpucu 5: Dashboard Yenileme
Dashboard'u düzenli olarak yenileyin, güncel verileri görün.

---

## 📊 Kısayollar

| İşlem | Kısayol |
|-------|---------|
| Dashboard | Ana menü → Dashboard |
| Kurye Haritası | Dashboard → Kurye Konumları |
| Sipariş Detayı | Sipariş kartı → Detay |
| Kullanıcı Düzenleme | Kullanıcı kartı → Düzenle |
| Bildirim Gönder | Bildirimler → Form doldur → Gönder |
| Bakiye Düzelt | Finansal → Bakiye Düzeltme |

---

## 🎯 Günlük Rutin

### Sabah Kontrolü (5 dk)
1. Dashboard'u aç
2. Bekleyen siparişleri kontrol et
3. Onay bekleyen kullanıcıları kontrol et
4. Kurye konumlarını kontrol et

### Sipariş Yönetimi (Sürekli)
1. Yeni siparişlere kurye ata
2. Sipariş durumlarını takip et
3. Sorunlu siparişleri çöz

### Akşam Özeti (10 dk)
1. Günlük geliri kontrol et
2. Tamamlanan siparişleri gözden geçir
3. Kullanıcı istatistiklerini incele
4. Yarın için plan yap

---

## 📞 Destek

### Sorun Yaşıyorsanız:
1. Bu kılavuzu okuyun
2. Sorun Giderme bölümüne bakın
3. Browser console'u kontrol edin
4. Firebase console'u kontrol edin

### Dokümantasyon:
- `ADMIN_PANEL_COMPLETE_GUIDE.md` - Detaylı kılavuz
- `ADMIN_PANEL_TEST_RAPORU.md` - Test raporu
- `ADMIN_PANEL_FINAL_SUMMARY.md` - Özet rapor

---

## 🎉 Başarıyla Başladınız!

Admin panelini kullanmaya hazırsınız! Herhangi bir sorunuz olursa dokümantasyonu okuyun.

**İyi çalışmalar! 🚀**

---

**Son Güncelleme:** 26 Şubat 2026
**Versiyon:** 1.0.0
**Durum:** ✅ Üretime Hazır
