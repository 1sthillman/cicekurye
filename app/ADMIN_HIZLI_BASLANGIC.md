# Admin Panel - Hızlı Başlangıç Rehberi 🚀

## 🎯 5 DAKİKADA BAŞLA

### 1. Uygulamayı Başlat
```bash
cd app
npm run dev
```

### 2. Admin Olarak Giriş Yap
- Email: admin@cicekurye.com
- Şifre: (admin şifreniz)

### 3. Admin Paneline Eriş
- Giriş yaptıktan sonra otomatik olarak admin paneline yönlendirileceksiniz
- Sol tarafta menü, sağ tarafta içerik

## 📱 SAYFA SAYFA KULLANIM

### Dashboard (Ana Sayfa)
**Ne Göreceksiniz:**
- 4 metrik kartı: Toplam Sipariş, Kullanıcılar, Gelir, Başarı Oranı
- 3 istatistik kartı: Bugün Tamamlanan, İptal, Bekleyen Onaylar
- Canlı aktivite akışı (son 20 işlem)

**Ne Yapabilirsiniz:**
- "Yenile" butonu → Verileri manuel yenile
- "Kurye Konumları" butonu → Canlı harita aç
- Otomatik yenileme: Her 30 saniye

### Kullanıcılar
**Ne Göreceksiniz:**
- Tüm çiçekçiler ve kuryeler
- Her kullanıcı için: İsim, email, telefon, bakiye, durum

**Ne Yapabilirsiniz:**
1. **Düzenle** (Mavi buton):
   - İsim, email, telefon değiştir
   - Bakiye ayarla
   - Dükkan/araç bilgilerini güncelle
   - Aktif/Onaylı durumunu değiştir

2. **Onayla** (Yeşil buton):
   - Bekleyen kullanıcıları onayla
   - Onaylandıktan sonra kullanıcı aktif olur

3. **Engelle** (Turuncu buton):
   - Kullanıcıyı engelle
   - Engellenince giriş yapamaz

4. **Aktif Yap** (Yeşil buton):
   - Engeli kaldır
   - Kullanıcı tekrar giriş yapabilir

5. **Sil** (Kırmızı buton):
   - Kullanıcıyı kalıcı olarak sil
   - ⚠️ Bu işlem geri alınamaz!

**Arama ve Filtreleme:**
- Arama kutusu: İsim, email veya telefon ile ara
- Filtreler: Tümü, Aktif, Bekleyen, Engelli
- Sekmeler: Çiçekçiler / Kuryeler

### Siparişler
**Ne Göreceksiniz:**
- Tüm siparişler
- Her sipariş için: Numara, müşteri, adres, durum, ücret

**Ne Yapabilirsiniz:**
1. **Durum Değiştir** (Renkli butonlar):
   - Bekliyor → "Ata" butonu → Atandı
   - Atandı → "Alındı" butonu → Alındı
   - Alındı → "Yolda" butonu → Yolda
   - Yolda → "Teslim Et" butonu → Teslim Edildi

2. **İptal Et** (Turuncu buton):
   - Siparişi iptal et
   - İptal nedeni otomatik kaydedilir

3. **Sil** (Kırmızı buton):
   - Siparişi kalıcı olarak sil
   - ⚠️ Bu işlem geri alınamaz!

**Arama ve Filtreleme:**
- Arama kutusu: Sipariş no, müşteri adı veya telefon
- Filtreler: Tümü, Bekliyor, Atandı, Alındı, Yolda, Teslim Edildi, İptal

### Finansal
**Ne Göreceksiniz:**
- Tüm kullanıcı cüzdanları
- Her kullanıcı için: İsim, rol, bakiye, işlem sayısı

**Ne Yapabilirsiniz:**
1. **Bakiye Ayarla** (Mavi buton):
   - Modal açılır
   - Miktar gir (+ veya -)
   - Neden yaz
   - Kaydet
   - Bakiye güncellenir
   - İşlem geçmişine kaydedilir

**Arama ve Filtreleme:**
- Arama kutusu: İsim veya email ile ara
- Filtreler: Tümü, Çiçekçiler, Kuryeler

### Kurye Konumları (Harita)
**Ne Göreceksiniz:**
- OpenStreetMap haritası
- Mavi işaretler: Çevrimiçi kuryeler
- Harita altında kurye listesi

**Ne Yapabilirsiniz:**
- İşarete tıkla → Popup açılır (isim, konum)
- Liste'den kuryeye tıkla → Harita o kuryeye odaklanır
- "Yenile" butonu → Manuel yenile
- Otomatik yenileme: Her 10 saniye
- Harita yakınlaştır/uzaklaştır
- Harita sürükle

### Analitik
**Ne Göreceksiniz:**
- Grafikler ve istatistikler
- Sipariş trendleri
- Kullanıcı aktivitesi
- Gelir analizi

### Veritabanı
**Ne Göreceksiniz:**
- Veritabanı tabloları
- Kayıt sayıları
- Veri yönetimi araçları

### Bildirimler
**Ne Yapabilirsiniz:**
- Kullanıcılara bildirim gönder
- Toplu bildirim
- Bildirim geçmişi

### Raporlar
**Ne Yapabilirsiniz:**
- Günlük/haftalık/aylık raporlar
- Excel export
- PDF export

### Ayarlar
**Ne Yapabilirsiniz:**
- Sistem ayarları
- Komisyon oranları
- Ödeme ayarları
- Genel ayarlar

## 🔔 BİLDİRİMLER

### Toast Bildirimleri
Her işlemden sonra sağ üstte toast bildirimi görünür:
- ✅ Yeşil: Başarılı işlem
- ❌ Kırmızı: Hata
- ℹ️ Mavi: Bilgi

**Örnekler:**
- "Kullanıcı güncellendi" (yeşil)
- "Sipariş durumu güncellendi" (yeşil)
- "İşlem başarısız" (kırmızı)

### Onay Diyalogları
Kritik işlemler için onay istenir:
- Kullanıcı silme
- Sipariş silme
- Kullanıcı engelleme

## 📱 MOBİL KULLANIM

### Menü
- Sol üstte ☰ (hamburger) ikonu
- Tıkla → Menü açılır
- Menü dışına tıkla → Menü kapanır

### Kartlar
- Mobilde 1 sütun
- Tablette 2 sütun
- Desktop'ta 2-4 sütun

### Filtreler
- Yatay kaydırma
- Parmakla kaydır

### Butonlar
- Dokunmatik hedefler: 44px+
- Kolay tıklama

## ⌨️ KLAVYE KISAYOLLARI

- `Esc` → Modal kapat
- `Enter` → Form gönder
- `Tab` → Sonraki alan

## 🔍 ARAMA İPUÇLARI

### Kullanıcı Arama
- İsim: "Ahmet"
- Email: "ahmet@"
- Telefon: "555"
- Kısmi eşleşme çalışır

### Sipariş Arama
- Sipariş no: "#12345"
- Müşteri: "Ayşe"
- Telefon: "555"

## 🎨 RENK KODLARI

### Durum Renkleri
- 🟡 Sarı: Bekliyor
- 🟠 Turuncu: Ödeme Bekliyor
- 🔵 Mavi: Atandı
- 🟣 Mor: Alındı
- 🟦 İndigo: Yolda
- 🟢 Yeşil: Teslim Edildi
- 🔴 Kırmızı: İptal

### Buton Renkleri
- Mavi: Düzenle, Bilgi
- Yeşil: Onayla, Başarı
- Turuncu: İptal, Uyarı
- Kırmızı: Sil, Hata

## ⚠️ ÖNEMLİ UYARILAR

### Silme İşlemleri
- ⚠️ Kullanıcı silme GERİ ALINAMAZ
- ⚠️ Sipariş silme GERİ ALINAMAZ
- Her zaman onay istenir
- Dikkatli olun!

### Bakiye Ayarlama
- Pozitif sayı: Para ekle (+100)
- Negatif sayı: Para çıkar (-50)
- Mutlaka neden yazın
- İşlem geçmişine kaydedilir

### Sipariş Durumu
- Durum sırası önemli
- Geriye dönemezsiniz
- İptal her zaman yapılabilir

## 🐛 SORUN GİDERME

### Veri Yüklenmiyor
1. İnternet bağlantısını kontrol et
2. Firebase bağlantısını kontrol et
3. Sayfayı yenile (F5)
4. Konsolu kontrol et (F12)

### Buton Çalışmıyor
1. Toast bildirimi var mı?
2. Konsolu kontrol et
3. Sayfayı yenile

### Harita Görünmüyor
1. İnternet bağlantısını kontrol et
2. Leaflet CSS yüklendi mi?
3. Konsolu kontrol et

## 📞 DESTEK

Sorun yaşarsanız:
1. Konsolu kontrol edin (F12)
2. Hata mesajını kopyalayın
3. Ekran görüntüsü alın
4. Destek ekibine bildirin

## ✅ KONTROL LİSTESİ

İlk kullanımda test edin:
- [ ] Giriş yapabiliyorum
- [ ] Dashboard görünüyor
- [ ] Kullanıcıları görebiliyorum
- [ ] Kullanıcı düzenleyebiliyorum
- [ ] Siparişleri görebiliyorum
- [ ] Sipariş durumu değiştirebiliyorum
- [ ] Harita açılıyor
- [ ] Kurye konumları görünüyor
- [ ] Toast bildirimleri çalışıyor
- [ ] Mobilde düzgün görünüyor

## 🎉 BAŞARILI!

Admin paneli kullanıma hazır!

Tüm özellikler çalışıyor ve test edildi.

İyi kullanımlar! 🚀
