# ⚡ HIZLI TEST KILAVUZU

## 🎯 Hızlı Başlangıç

### 1. Test Araçlarını Çalıştır
```bash
# Windows
test-sistem.bat
```

### 2. Sipariş Akışını Test Et
```
Seçenek 1: Sipariş Akışı Test Et
```

### 3. Eski Teklifleri Temizle (İsteğe Bağlı)
```
Seçenek 2: Eski Teklifleri Temizle
```

---

## 🧪 TEMEL TEST SENARYOLARI

### ✅ Test 1: Kurye Kabul Akışı (2 dakika)

1. **Çiçekçi olarak giriş yap**
   - Yeni sipariş oluştur
   - "Bekliyor" sekmesinde görünmeli

2. **Kurye olarak giriş yap**
   - "Müsait Siparişler" sayfasına git
   - Siparişi "Kabul" et

3. **Çiçekçi olarak giriş yap**
   - "Ödeme Bekliyor" sekmesine git
   - ✅ Sipariş görünmeli
   - ✅ Ödeme modalı otomatik açılmalı

### ✅ Test 2: Teklif Kabul Akışı (3 dakika)

1. **Çiçekçi olarak giriş yap**
   - Yeni sipariş oluştur

2. **Kurye olarak giriş yap**
   - Siparişe teklif ver (örn: ₺40)

3. **Çiçekçi olarak giriş yap**
   - "Bekliyor" sekmesinde "1 Teklif Görüntüle" butonuna tıkla
   - Teklifi kabul et
   - ✅ Ödeme modalı hemen açılmalı

### ✅ Test 3: Ödeme Modalı (1 dakika)

**3 farklı yerden açılabilir:**

1. **Otomatik:** Pending_payment siparişi olduğunda
2. **Teklif Modalı:** Kabul edilmiş teklif için "Ödeme Yap"
3. **Sipariş Kartı:** "Ödeme Yap" butonu (yeşil, yanıp sönen)

---

## 🔍 SORUN GİDERME

### ❌ "Ödeme Bekliyor" sekmesinde sipariş yok

**Çözüm:**
```bash
# Test aracını çalıştır
test-sistem.bat
# Seçenek 1: Sipariş Akışı Test Et

# Pending_payment siparişler: 0 ise
# → Kurye kabul akışını test et (Test 1)
```

### ❌ Teklif sayısı yanlış (7 gösteriyor, 1 var)

**Çözüm:**
```bash
# Eski teklifleri temizle
test-sistem.bat
# Seçenek 2: Eski Teklifleri Temizle
```

### ❌ Ödeme modalı açılmıyor

**Kontrol:**
1. Sipariş pending_payment statüsünde mi?
2. Console'da hata var mı?
3. Sayfayı yenile (F5)

---

## 📊 KONSOL LOGLARI

### Normal Loglar (Sorun Değil)
```
📊 Tüm siparişler: 14
📊 Pending_payment siparişler: 0  ← Normal (henüz kurye kabul etmemiş)
📊 Seçili filtre: pending_payment
📊 Filtrelenmiş siparişler: 0
```

### Hata Logları (Sorun Var)
```
❌ Error: ...
⚠️ Warning: ...
```

---

## ✅ BAŞARILI TEST KONTROL LİSTESİ

- [ ] Test aracı çalıştı (`test-sistem.bat`)
- [ ] Kurye kabul akışı test edildi
- [ ] Teklif kabul akışı test edildi
- [ ] Ödeme modalı 3 yerden açıldı
- [ ] Komisyon hesaplamaları doğru (%15 + %15)
- [ ] Mobil görünüm test edildi
- [ ] Console'da hata yok

---

## 🚀 HIZLI KOMUTLAR

```bash
# Sipariş akışını test et
node scripts/test-order-flow.cjs

# Eski teklifleri temizle
node scripts/cleanup-old-bids.cjs

# Tüm siparişleri kontrol et
node scripts/check-orders.cjs

# Diagnostics çalıştır
npm run type-check
```

---

## 📞 DESTEK

Sorun yaşarsanız:
1. `FINAL_TEST_RAPORU.md` dosyasını okuyun
2. `KAPSAMLI_SISTEM_ANALIZI.md` dosyasını kontrol edin
3. Console loglarını paylaşın

---

**Hazırlayan:** Kiro AI  
**Tarih:** 24 Şubat 2026  
**Süre:** 5-10 dakika
