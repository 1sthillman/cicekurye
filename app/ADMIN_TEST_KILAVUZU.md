# ADMİN PANELİ TEST KILAVUZU 🧪

## 🔐 GİRİŞ BİLGİLERİ

```
Email: st@gmail.com
Şifre: tiespist786593*
```

## 📋 TEST ADIMLARI

### 1. Giriş Testi
1. Uygulamayı başlat: `npm run dev`
2. Admin bilgileri ile giriş yap
3. ✅ Admin dashboard açılmalı
4. ✅ Kurye/Çiçekçi navigasyonu OLMAMALI
5. ✅ Sol tarafta admin menüsü olmalı

### 2. Dashboard Testi
- ✅ 4 metrik kartı görünmeli (Sipariş, Kullanıcı, Gelir, Başarı)
- ✅ Günlük istatistikler görünmeli
- ✅ Canlı aktivite akışı olmalı
- ✅ "Kurye Konumları" butonu olmalı
- ✅ "Yenile" butonu çalışmalı

### 3. Kullanıcı Yönetimi Testi
1. Sol menüden "Kullanıcılar" seç
2. ✅ Çiçekçi/Kurye sekmeleri olmalı
3. ✅ Kullanıcı listesi görünmeli
4. ✅ Arama çalışmalı
5. ✅ Filtreler çalışmalı (Tümü, Aktif, Bekleyen, Engelli)

**Düzenleme Testi:**
1. Bir kullanıcıda "Düzenle" butonuna tıkla
2. ✅ Modal açılmalı
3. ✅ Tüm bilgiler görünmeli
4. Bakiyeyi değiştir
5. "Kaydet" butonuna tıkla
6. ✅ Başarı mesajı görünmeli
7. ✅ Liste güncellenm eli

**Onaylama Testi:**
1. Bekleyen bir kullanıcı bul
2. "Onayla" butonuna tıkla
3. ✅ Durum "Onaylı" olmalı

**Engelleme Testi:**
1. Aktif bir kullanıcıda "Engelle" butonuna tıkla
2. Onay ver
3. ✅ Durum "Pasif" olmalı

### 4. Sipariş Yönetimi Testi
1. Sol menüden "Siparişler" seç
2. ✅ Sipariş listesi görünmeli
3. ✅ Durum filtreleri çalışmalı
4. ✅ Arama çalışmalı

**Durum Güncelleme:**
1. Bekleyen bir sipariş bul
2. "Ata" butonuna tıkla
3. ✅ Durum "Atandı" olmalı

**İptal Testi:**
1. Aktif bir siparişte "İptal" butonuna tıkla
2. Onay ver
3. ✅ Durum "İptal" olmalı

### 5. Finansal Yönetim Testi
1. Sol menüden "Finansal" seç
2. ✅ Gelir kartları görünmeli
3. ✅ Komisyon hesaplamaları doğru olmalı
4. ✅ Günlük/Aylık istatistikler olmalı

**Bakiye Düzeltme:**
1. Kullanıcı ID gir
2. Tutar gir (örn: 100)
3. Açıklama yaz
4. "Bakiye Düzelt" butonuna tıkla
5. ✅ Başarı mesajı görünmeli

### 6. Analitik Testi
1. Sol menüden "Analitik" seç
2. ✅ Performans metrikleri görünmeli
3. ✅ Kullanıcı istatistikleri olmalı
4. ✅ Sipariş istatistikleri olmalı
5. ✅ Gelir analizi olmalı

### 7. Veritabanı Testi
1. Sol menüden "Veritabanı" seç
2. ✅ 6 koleksiyon kartı görünmeli
3. ✅ Belge sayıları görünmeli
4. ✅ Veritabanı bilgileri olmalı
5. "Yenile" butonuna tıkla
6. ✅ Veriler güncellenm eli

### 8. Bildirim Testi
1. Sol menüden "Bildirimler" seç
2. ✅ Alıcı türü seçimi olmalı
3. ✅ Şablonlar görünmeli

**Bildirim Gönderme:**
1. "Tekil" seç
2. Kullanıcı ID gir
3. Başlık ve mesaj yaz
4. "Bildirim Gönder" butonuna tıkla
5. ✅ Başarı mesajı görünmeli

**Şablon Kullanma:**
1. Bir şablona tıkla
2. ✅ Form otomatik doldurulmalı

### 9. Raporlar Testi
1. Sol menüden "Raporlar" seç
2. ✅ 4 rapor kartı görünmeli
3. ✅ Tarih filtreleri çalışmalı
4. ✅ Detaylı istatistikler olmalı

**Export Testi:**
1. Bir rapor kartında "İndir" butonuna tıkla
2. ✅ Bilgi mesajı görünmeli (yakında özelliği)

### 10. Kurye Konumları Testi
1. Dashboard'da "Kurye Konumları" butonuna tıkla
2. ✅ Modal açılmalı
3. ✅ Çevrimiçi kurye sayısı görünmeli
4. ✅ Kurye listesi olmalı (eğer çevrimiçi kurye varsa)

**Kurye Detayları:**
1. Bir kurye kartına tıkla
2. ✅ Kart vurgulanmalı
3. "Haritada Göster" butonuna tıkla
4. ✅ OpenStreetMap yeni sekmede açılmalı

**Yenileme:**
1. "Yenile" butonuna tıkla
2. ✅ Veriler güncellenm eli
3. ✅ Zaman damgası güncellenm eli

### 11. Ayarlar Testi
1. Sol menüden "Ayarlar" seç
2. ✅ Sistem ayarları görünmeli
3. Bir ayarı değiştir
4. "Kaydet" butonuna tıkla
5. ✅ Başarı mesajı görünmeli

### 12. Çıkış Testi
1. Sol menüden "Çıkış Yap" butonuna tıkla
2. Onay ver
3. ✅ Login ekranına dönmeli

## 📱 MOBİL TEST

### Mobil Görünüm (< 1024px)
1. Tarayıcıyı daralt veya mobil cihaz kullan
2. ✅ Hamburger menü butonu görünmeli
3. Hamburger menüye tıkla
4. ✅ Sidebar açılmalı
5. ✅ Overlay görünmeli
6. Bir menü öğesine tıkla
7. ✅ Sidebar kapanmalı
8. ✅ Sayfa değişmeli

### Responsive Kontroller
- ✅ Kartlar mobilde tek sütun olmalı
- ✅ Butonlar touch-friendly olmalı
- ✅ Tablolar scroll edilebilir olmalı
- ✅ Modaller ekrana sığmalı
- ✅ Yazılar okunabilir olmalı

## 🎨 TASARIM KONTROLÜ

### Renk Şeması
- ✅ Arka plan: Slate-900 (koyu)
- ✅ Kartlar: Slate-800
- ✅ Vurgular: Mavi tonları
- ✅ Başarı: Yeşil
- ✅ Hata: Kırmızı
- ✅ Uyarı: Sarı/Turuncu
- ❌ Pembe/Rose renk OLMAMALI

### Navigasyon
- ✅ Sol sidebar (desktop)
- ✅ Hamburger menü (mobil)
- ✅ Aktif sayfa vurgulanmalı
- ✅ Hover efektleri çalışmalı
- ❌ Kurye/Çiçekçi navigasyonu OLMAMALI

## 🔍 VERİ KONTROLÜ

### Gerçek Veri Testi
1. Console'u aç (F12)
2. Network sekmesine git
3. Bir sayfa aç
4. ✅ Firebase istekleri görünmeli
5. ✅ Gerçek veriler dönmeli
6. ❌ Mock/sahte veri OLMAMALI

### Veri Tutarlılığı
1. Dashboard'daki sayıları not et
2. İlgili sayfaya git (örn: Kullanıcılar)
3. ✅ Sayılar tutarlı olmalı
4. Bir değişiklik yap
5. Dashboard'a dön
6. "Yenile" butonuna tıkla
7. ✅ Sayılar güncellenm eli

## ⚡ PERFORMANS KONTROLÜ

### Yükleme Hızı
- ✅ Sayfa 2 saniyede yüklenmeli
- ✅ Animasyonlar akıcı olmalı
- ✅ Scroll smooth olmalı

### Otomatik Yenileme
1. Dashboard'da kal
2. 30 saniye bekle
3. ✅ Veriler otomatik yenilenmeli
4. Console'da log görünmeli

## 🐛 HATA KONTROLÜ

### Error Handling
1. İnternet bağlantısını kes
2. Bir işlem yap
3. ✅ Hata mesajı görünmeli
4. İnterneti aç
5. Tekrar dene
6. ✅ İşlem başarılı olmalı

### Validation
1. Boş form göndermeyi dene
2. ✅ Uyarı mesajı görünmeli
3. Geçersiz veri gir
4. ✅ Validation çalışmalı

## ✅ BAŞARI KRİTERLERİ

Tüm testler başarılı ise:
- ✅ Admin paneli tam çalışıyor
- ✅ Gerçek veriler gösteriliyor
- ✅ Tüm CRUD işlemleri çalışıyor
- ✅ Mobil uyumlu
- ✅ Performans iyi
- ✅ Hata yönetimi var
- ✅ Tasarım tutarlı

## 📊 TEST RAPORU ŞABLONU

```
TEST TARİHİ: [Tarih]
TEST EDEN: [İsim]

✅ Giriş: BAŞARILI
✅ Dashboard: BAŞARILI
✅ Kullanıcı Yönetimi: BAŞARILI
✅ Sipariş Yönetimi: BAŞARILI
✅ Finansal: BAŞARILI
✅ Analitik: BAŞARILI
✅ Veritabanı: BAŞARILI
✅ Bildirimler: BAŞARILI
✅ Raporlar: BAŞARILI
✅ Kurye Konumları: BAŞARILI
✅ Ayarlar: BAŞARILI
✅ Mobil: BAŞARILI
✅ Performans: BAŞARILI

GENEL DURUM: ✅ BAŞARILI
```

## 🚀 HIZLI TEST

Hızlı kontrol için:
1. Giriş yap
2. Her menü öğesine tıkla
3. Bir CRUD işlemi yap
4. Kurye konumlarını aç
5. Mobil görünümü kontrol et

Hepsi çalışıyorsa: **BAŞARILI! 🎉**
