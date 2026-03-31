# ÇiçekKurye Kullanım Kılavuzu

## 🚀 Başlangıç

### Uygulamayı Çalıştırma

```bash
cd app
npm install
npm run dev
```

Tarayıcınızda `http://localhost:5173` adresine gidin.

## 👤 Giriş Yapma

### Çiçekçi Olarak Giriş
1. "Giriş Yap" butonuna tıklayın
2. Email: `cicekci@test.com`
3. Şifre: herhangi bir şey yazın
4. "Giriş Yap" butonuna tıklayın

### Kurye Olarak Giriş
1. "Giriş Yap" butonuna tıklayın
2. Email: `kurye@test.com`
3. Şifre: herhangi bir şey yazın
4. "Giriş Yap" butonuna tıklayın

## 🌸 Çiçekçi İşlemleri

### 1. Yeni Sipariş Oluşturma

#### Adım 1: Ürünler
1. Sol menüden "Siparişler" sekmesine gidin
2. "Yeni Sipariş" butonuna tıklayın
3. Ürün bilgilerini girin:
   - Resim yükleyin (opsiyonel, max 5MB)
   - Ürün adı (zorunlu)
   - Açıklama (opsiyonel)
   - Fiyat (zorunlu)
   - Adet
4. "Ürün Ekle" butonuna tıklayın
5. İstediğiniz kadar ürün ekleyin
6. "Devam Et" butonuna tıklayın

#### Adım 2: Müşteri Bilgileri
1. Müşteri adını girin
2. Telefon numarasını girin
3. Teslimat adresini girin
4. Not ekleyin (opsiyonel)
5. "Devam Et" butonuna tıklayın

#### Adım 3: Teslimat Detayları
1. Teslimat tarihini seçin
2. Teslimat saatini seçin (24 saat dilimi mevcut)
3. Maksimum kurye ücretini belirleyin
   - Hızlı seçim: 30, 40, 50, 60, 75 TL
   - Veya manuel girin
4. "Siparişi Oluştur" butonuna tıklayın

### 2. Teklifleri Görüntüleme ve Kabul Etme

1. "Siparişler" sayfasında bekleyen siparişlerinizi görün
2. Teklif alan siparişlerde "X Teklif" butonu görünür
3. Butona tıklayarak teklifleri görüntüleyin
4. Her teklifte şunlar gösterilir:
   - Kurye adı ve profili
   - Rating ve toplam teslimat sayısı
   - Teklif tutarı
   - Tahmini teslimat süresi
   - Tasarruf miktarı
   - Kurye mesajı (varsa)
5. En düşük teklif mavi ile vurgulanır
6. "Teklifi Kabul Et" butonuna tıklayın
7. Kurye otomatik olarak atanır

### 3. Sipariş Takibi

1. "Siparişler" sayfasında tüm siparişlerinizi görün
2. Durum filtrelerini kullanın:
   - Tümü
   - Bekliyor (pending)
   - Atandı (assigned)
   - Alındı (picked_up)
   - Yolda (in_transit)
   - Teslim Edildi (delivered)
3. Arama çubuğunu kullanarak sipariş arayın

## 🚴 Kurye İşlemleri

### 1. Mevcut Siparişleri Görüntüleme

1. Sol menüden "Mevcut Siparişler" sekmesine gidin
2. Mesafe filtresini ayarlayın (5km, 10km, 20km, Tümü)
3. Sipariş detaylarını görün:
   - Sipariş numarası
   - Ürün sayısı ve toplam tutar
   - Maksimum teklif tutarı
   - Teslimat adresi
   - Mesafe

### 2. Teklif Verme

1. Bir siparişte "Teklif Ver" butonuna tıklayın
2. Teklif formunu doldurun:
   - **Teklif Tutarı:** 
     - Hızlı seçim: %60, %70, %80, %90, %100 (maksimum tutarın)
     - Veya manuel girin
     - Daha düşük teklifler önceliklidir!
   - **Tahmini Teslimat Süresi:**
     - Hızlı seçim: 15, 20, 25, 30, 40 dakika
     - Veya manuel girin
   - **Mesaj (Opsiyonel):**
     - Örn: "Hızlı teslimat garantisi"
     - Max 200 karakter
3. Profiliniz otomatik gösterilir (rating, teslimat sayısı)
4. "Teklif Gönder" butonuna tıklayın
5. Dükkan sahibi teklifinizi inceleyecek

### 3. Teslimat Yapma

#### Teslim Alma (Dükkandan)
1. "Teslimatlarım" sayfasına gidin
2. Atanan siparişinizi görün
3. Dükkanın konumuna gidin (100m yakınlık gerekli)
4. "Teslim Aldım" butonu aktif olacak
5. Butona tıklayın
6. Sipariş durumu "Yolda" olur

#### Teslim Etme (Müşteriye)
1. Müşterinin adresine gidin (100m yakınlık gerekli)
2. "Teslim Edildi" butonu aktif olacak
3. Butona tıklayın
4. Sipariş tamamlanır
5. Kazancınız hesabınıza eklenir

### 4. Kazançları Görüntüleme

1. Sol menüden "Kazançlarım" sekmesine gidin
2. Günlük, haftalık, aylık kazançları görün
3. Teslimat istatistiklerinizi inceleyin

## 🔔 Bildirimler ve Mesajlar

### Bildirimleri Görüntüleme
1. Sağ üstteki zil ikonuna tıklayın
2. Veya sol menüden "Bildirimler" sekmesine gidin
3. Bildirimleri filtreleyin (Tümü, Okunmamış)
4. Okundu işaretleyin veya silin

### Mesajları Görüntüleme
1. Sağ üstteki mesaj ikonuna tıklayın
2. Veya sol menüden "Mesajlar" sekmesine gidin
3. Mesajlarınızı görüntüleyin

## ⚙️ Ayarlar

### Bildirim Ayarları
1. Sol menüden "Ayarlar" sekmesine gidin
2. "Bildirimler" bölümünde:
   - Sipariş bildirimleri
   - Teslimat bildirimleri
   - Ödeme bildirimleri
   - Sistem bildirimleri
3. İstediğiniz bildirimleri açın/kapatın

### Konum Ayarları
1. "Konum" bölümünde:
   - GPS'i aç/kapat
   - Konum hassasiyetini ayarla
   - Arkaplan konum takibini aç/kapat
2. "Konumu Güncelle" butonuna tıklayın

### Görünüm Ayarları
1. "Görünüm" bölümünde:
   - Tema seçin (Açık/Koyu)
   - Dil seçin (Türkçe/İngilizce)

## 💡 İpuçları

### Çiçekçiler İçin
- ✅ Maksimum kurye ücretini rekabetçi tutun
- ✅ Düşük teklifleri tercih edin (tasarruf)
- ✅ Kurye rating'ine dikkat edin
- ✅ Teslimat süresini kontrol edin
- ✅ Tüm saat dilimlerini kullanın

### Kuryeler İçin
- ✅ Düşük teklif verin (öncelik kazanın)
- ✅ Gerçekçi teslimat süresi belirtin
- ✅ Mesaj bölümünü kullanın (güven)
- ✅ Rating'inizi yüksek tutun
- ✅ Konum servislerini açık tutun
- ✅ 100m yakınlık kuralına dikkat edin

## 🎯 Önemli Notlar

1. **Konum Servisleri:** Teslimat aksiyonları için GPS açık olmalı
2. **100m Kuralı:** Teslim alma/verme için 100m yakınlık gerekli
3. **Mock Mode:** Şu an tüm servisler test modunda çalışıyor
4. **Gerçek Koordinatlar:** İstanbul koordinatları kullanılıyor
5. **Teklif Sistemi:** Düşük teklifler öncelikli

## 🆘 Sorun Giderme

### Giriş Yapamıyorum
- Email formatını kontrol edin
- Test emaillerini kullanın: `cicekci@test.com` veya `kurye@test.com`
- Şifre herhangi bir şey olabilir (mock mode)

### Butonlar Çalışmıyor
- Sayfayı yenileyin (F5)
- Tarayıcı konsolunu kontrol edin (F12)
- Konum servislerini kontrol edin

### Bildirimler Gelmiyor
- Ayarlardan bildirimleri açın
- Tarayıcı bildirim izinlerini kontrol edin

### Konum Çalışmıyor
- Tarayıcı konum izinlerini verin
- GPS'in açık olduğundan emin olun
- HTTPS bağlantısı gerekli (localhost'ta çalışır)

## 📞 Destek

Herhangi bir sorun için:
- GitHub Issues
- Email: support@cicekkurye.com (örnek)

## 🎉 Başarılar!

ÇiçekKurye'yi kullandığınız için teşekkürler! 🌸🚴
