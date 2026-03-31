# Optimizasyon Test Rehberi

## Test Edilecek Özellikler

### 1. Kimlik Kartı Tarama Sistemi

#### Test Adımları:
1. Uygulamayı açın ve kayıt ol'a tıklayın
2. Kimlik kartı tarama ekranına gidin
3. Kamerayı kimlik kartınıza tutun

#### Kontrol Edilecekler:
- [ ] Kamera açılıyor mu?
- [ ] Video akışı görünüyor mu?
- [ ] Güven skoru %0'dan başlayıp artıyor mu?
- [ ] Uyarı mesajları görünüyor mu?
- [ ] "Metin okunuyor..." mesajı geliyor mu?
- [ ] "Kimlik kartı bilgileri okunuyor..." mesajı geliyor mu?
- [ ] TC Kimlik No tespit ediliyor mu?
- [ ] Güven skoru %75+ olduğunda otomatik çekim başlıyor mu?
- [ ] 3-2-1 geri sayım çalışıyor mu?

#### Beklenen Sonuçlar:
```
Güven Skoru Aşamaları:
1. Başlangıç: %0-20 (kart yok)
2. Kart tespit: %30-40 (kart var ama metin yok)
3. Metin tespit: %50-60 (metin var ama anahtar kelime yok)
4. Anahtar kelime: %65-75 (kimlik kartı kelimeleri bulundu)
5. TC No tespit: %75-90 (TC Kimlik No okundu)
6. Hazır: %90-100 (tüm koşullar sağlandı)
```

#### Test Senaryoları:

**Senaryo 1: Karanlık Ortam**
- Beklenen: "Daha aydınlık ortamda taratın" uyarısı
- Güven skoru: < %50

**Senaryo 2: Titrek Kamera**
- Beklenen: "Kamerayı sabit tutun" uyarısı
- Güven skoru: < %60

**Senaryo 3: Eğik Kart**
- Beklenen: "Kimlik kartını düz tutun" uyarısı
- Güven skoru: < %70

**Senaryo 4: İdeal Koşullar**
- Beklenen: Otomatik çekim (3-2-1)
- Güven skoru: > %75

---

### 2. Giriş Ekranı Animasyonları

#### Test Adımları:
1. Uygulamayı kapatın
2. Tarayıcıyı yeniden açın
3. Giriş ekranını açın

#### Kontrol Edilecekler:

**Desktop (Chrome DevTools):**
1. F12 > Performance sekmesi
2. Record başlat
3. 10 saniye bekle
4. Record durdur

Kontroller:
- [ ] FPS: 60 (yeşil çizgi)
- [ ] CPU: < %30
- [ ] GPU: Aktif (Layers sekmesinde)
- [ ] Kasma yok

**Mobil (Chrome Remote Debugging):**
1. Telefonu USB ile bağlayın
2. chrome://inspect açın
3. Performance sekmesi
4. Record başlat
5. 10 saniye bekle
6. Record durdur

Kontroller:
- [ ] FPS: 55-60
- [ ] CPU: < %40
- [ ] Parçacık sayısı: 4 (mobil)
- [ ] Kasma yok
- [ ] Donma yok

#### Beklenen Sonuçlar:

**Desktop:**
- 8 parçacık
- 60 FPS sabit
- CPU < %30
- GPU hızlandırma aktif

**Mobil:**
- 4 parçacık
- 55-60 FPS
- CPU < %40
- Pürüzsüz animasyon

---

### 3. Dark Mode Performansı

#### Test Adımları:
1. Giriş yapın
2. Profil > Ayarlar > Dark Mode açın
3. Dashboard'a dönün

#### Kontrol Edilecekler:
- [ ] Arka plan animasyonları çalışıyor mu?
- [ ] FPS düşüyor mu?
- [ ] Kasma var mı?
- [ ] Gradient orbs dönüyor mu?
- [ ] Parçacıklar hareket ediyor mu?

#### Beklenen Sonuçlar:
- Tüm animasyonlar aktif
- 60 FPS sabit
- CPU kullanımı normal
- Görsel kalite yüksek

---

## Performans Metrikleri

### Hedef Değerler:

| Metrik | Desktop | Mobil |
|--------|---------|-------|
| FPS | 60 | 55-60 |
| CPU | < 30% | < 40% |
| Parçacık | 8 | 4 |
| Animasyon Süresi | 25-30s | 20-40s |
| GPU Kullanımı | Aktif | Aktif |

### Kritik Noktalar:

1. **Kimlik Tarama**:
   - OCR 4 saniyede bir çalışmalı
   - Güven skoru gerçek zamanlı güncellensin
   - Uyarılar anında görünsün

2. **Animasyonlar**:
   - GPU katmanında render edilmeli
   - 60 FPS'den düşmemeli
   - Mobilde kasma olmamalı

3. **Dark Mode**:
   - Tüm sayfalarda çalışmalı
   - Performans kaybı olmamalı
   - Görsel kalite korunmalı

---

## Hata Ayıklama

### Kimlik Tarama Çalışmıyorsa:

1. Console'u açın (F12)
2. Şu logları arayın:
   - "✅ ID Card detected"
   - "🎥 Starting camera..."
   - "✅ Stream obtained"

3. Hata varsa:
   - Kamera izni verildi mi?
   - Tesseract.js yüklendi mi?
   - OCR çalışıyor mu?

### Animasyonlar Yavaşsa:

1. Chrome DevTools > Layers
2. GPU hızlandırma aktif mi?
3. "transform: translateZ(0)" var mı?
4. "will-change: transform" var mı?

### Dark Mode Bozuksa:

1. Tailwind dark: class'ları var mı?
2. ThemeContext çalışıyor mu?
3. localStorage'da theme kaydedildi mi?

---

## Başarı Kriterleri

✅ Kimlik kartı 5-10 saniyede taranıyor
✅ Güven skoru %75+ ulaşıyor
✅ Otomatik çekim çalışıyor
✅ Giriş ekranı 60 FPS
✅ Mobilde kasma yok
✅ Dark mode sorunsuz
✅ Build başarılı (1.3 MB)

---

## Sonuç

Tüm testler başarılı olursa sistem production-ready! 🚀

**Not**: Gerçek cihazlarda test etmeyi unutmayın!
