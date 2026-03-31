# 🗺️ KURYE TAKİP SİSTEMİ - KAPSAMLI TEST DOKÜMANI

## ✅ DEPLOYMENT KONTROL LİSTESİ

### 1. Firebase Deployment
```bash
# Windows
deploy-tracking-system.bat

# Linux/Mac
firebase deploy --only firestore:rules,firestore:indexes
```

**Kontrol Edilecekler:**
- [ ] Firestore Rules başarıyla deploy edildi
- [ ] Firestore Indexes başarıyla deploy edildi
- [ ] Firebase Console'da `tracking_requests` collection görünüyor
- [ ] Firebase Console'da `courier_locations` collection görünüyor

---

## 🧪 TEST SENARYOLARI

### SENARYO 1: Çiçekçi Kurye Takibi Başlatma

**Adımlar:**
1. Çiçekçi olarak giriş yap
2. Siparişler sayfasına git
3. Aktif bir teslimat seç (status: assigned/picked_up/in_transit)
4. "Kurye Takibi" butonuna tıkla

**Beklenen Sonuçlar:**
- [ ] Harita modal açılır
- [ ] Harita ekranın üst kısmında görünür (scroll otomatik)
- [ ] Body scroll engellenir
- [ ] Firebase Console'da `tracking_requests` collection'ına yeni kayıt eklenir
- [ ] Kayıtta şunlar var: orderId, courierId, floweristId, requestedAt, expiresAt
- [ ] "Kurye konumu bekleniyor..." mesajı görünür

**Firebase Console Kontrolü:**
```
tracking_requests/{requestId}
  - orderId: "xxx"
  - courierId: "yyy"
  - floweristId: "zzz"
  - requestedAt: Timestamp
  - expiresAt: Timestamp (10 dakika sonra)
```

---

### SENARYO 2: Kurye Konum Gönderimi

**Adımlar:**
1. Kurye olarak giriş yap
2. Dashboard'a git
3. Tarayıcı konum iznini ver
4. Çiçekçi'nin tracking request'ini bekle

**Beklenen Sonuçlar:**
- [ ] Kurye Dashboard tracking request'leri dinliyor
- [ ] Request geldiğinde konum gönderimi başlıyor
- [ ] Her 5 saniyede bir konum Firebase'e yazılıyor
- [ ] Firebase Console'da `courier_locations` collection'ına kayıt eklenir
- [ ] Konsol temiz (gereksiz log yok)

**Firebase Console Kontrolü:**
```
courier_locations/{orderId}
  - orderId: "xxx"
  - courierId: "yyy"
  - lat: 41.0082
  - lng: 28.9784
  - accuracy: 20
  - timestamp: Timestamp
  - updatedAt: Timestamp
```

---

### SENARYO 3: Çiçekçi Kurye Konumunu Görme

**Adımlar:**
1. Çiçekçi harita modal'ı açık
2. Kurye konum göndermeye başladı
3. Haritayı izle

**Beklenen Sonuçlar:**
- [ ] Kurye icon'u (mavi daire + beyaz artı) haritada görünür
- [ ] Teslimat adresi icon'u (kırmızı pin) haritada görünür
- [ ] İki nokta arasında mavi kesikli çizgi var
- [ ] Kurye konumu her 5 saniyede güncelleniyor
- [ ] "🟢 Canlı Takip Aktif" mesajı görünür
- [ ] Son güncelleme zamanı gösteriliyor
- [ ] Harita CartoDB Positron teması (minimal, temiz)

---

### SENARYO 4: Çiçekçi Haritayı Kapatma

**Adımlar:**
1. Çiçekçi harita modal'ında X butonuna tıkla
2. Modal kapanır

**Beklenen Sonuçlar:**
- [ ] Modal kapanır
- [ ] Body scroll geri açılır
- [ ] Scroll pozisyonu restore edilir
- [ ] Firebase Console'da `tracking_requests` kaydı silinir
- [ ] Kurye konum göndermeyi durdurur
- [ ] Firebase Console'da `courier_locations` kaydı silinir

**Firebase Console Kontrolü:**
- [ ] `tracking_requests` collection'ında ilgili kayıt YOK
- [ ] `courier_locations` collection'ında ilgili kayıt YOK

---

### SENARYO 5: Çoklu Tracking Request

**Adımlar:**
1. Çiçekçi 1 → Sipariş A için tracking başlat
2. Çiçekçi 2 → Sipariş B için tracking başlat
3. Kurye → Her iki sipariş için konum gönder

**Beklenen Sonuçlar:**
- [ ] Firebase'de 2 ayrı tracking_request var
- [ ] Firebase'de 2 ayrı courier_location var
- [ ] Her çiçekçi sadece kendi siparişinin konumunu görür
- [ ] Kurye her iki sipariş için konum gönderiyor
- [ ] Çiçekçi 1 haritayı kapatınca sadece Sipariş A tracking'i durur
- [ ] Sipariş B tracking'i devam eder

---

### SENARYO 6: Konum İzni Yok

**Adımlar:**
1. Kurye tarayıcı konum iznini reddet
2. Tracking request gelir

**Beklenen Sonuçlar:**
- [ ] Konum gönderimi başlamaz
- [ ] Konsol'da hata yok (sessizce handle edilir)
- [ ] Çiçekçi "Kurye konumu bekleniyor..." mesajını görür
- [ ] Sistem çökmez

---

### SENARYO 7: Ağ Bağlantısı Kesilmesi

**Adımlar:**
1. Tracking aktif
2. İnternet bağlantısını kes
3. 30 saniye bekle
4. İnternet bağlantısını aç

**Beklenen Sonuçlar:**
- [ ] Bağlantı kesildiğinde konum gönderimi durur
- [ ] Çiçekçi son bilinen konumu görür
- [ ] Bağlantı geldiğinde konum gönderimi devam eder
- [ ] Sistem otomatik recover eder

---

### SENARYO 8: Harita Scroll Testi

**Adımlar:**
1. Çiçekçi siparişler sayfasında aşağı scroll et
2. "Kurye Takibi" butonuna tıkla

**Beklenen Sonuçlar:**
- [ ] Harita modal ekranın üst kısmında açılır
- [ ] Arka plan scroll olmaz
- [ ] Modal tam görünür durumda
- [ ] Modal kapatıldığında scroll pozisyonu restore edilir

---

## 🔍 FIREBASE CONSOLE KONTROL NOKTALARI

### 1. Firestore Rules
```
Firebase Console → Firestore Database → Rules
```
- [ ] tracking_requests rules doğru
- [ ] courier_locations rules doğru
- [ ] Çiçekçi sadece kendi request'lerini oluşturabilir
- [ ] Kurye sadece kendi konumunu yazabilir

### 2. Firestore Indexes
```
Firebase Console → Firestore Database → Indexes
```
- [ ] tracking_requests (courierId + requestedAt)
- [ ] tracking_requests (floweristId + requestedAt)
- [ ] courier_locations (courierId + timestamp)

### 3. Collection Data
```
Firebase Console → Firestore Database → Data
```
- [ ] tracking_requests collection var
- [ ] courier_locations collection var
- [ ] Veriler doğru formatta

---

## 🐛 HATA SENARYOLARI

### Hata 1: "No document to update"
**Sebep:** updateDocument yerine setDocument kullanılmalı
**Çözüm:** ✅ Düzeltildi - setDocument kullanılıyor

### Hata 2: "Permission denied"
**Sebep:** Firestore rules yanlış
**Çözüm:** ✅ Düzeltildi - Rules deploy edilmeli

### Hata 3: "Index required"
**Sebep:** Firestore index eksik
**Çözüm:** ✅ Düzeltildi - Indexes deploy edilmeli

### Hata 4: Tracking request'ler birikiyor
**Sebep:** Eski request'ler silinmiyor
**Çözüm:** ✅ Düzeltildi - Cleanup mekanizması eklendi

### Hata 5: Konsol log spam
**Sebep:** Çok fazla log
**Çözüm:** ✅ Düzeltildi - Loglar temizlendi

---

## ✅ BAŞARI KRİTERLERİ

Sistem başarılı sayılır eğer:

1. **Tracking Başlatma:** Çiçekçi haritayı açtığında tracking request oluşur
2. **Konum Gönderimi:** Kurye her 5 saniyede konum gönderir
3. **Konum Görüntüleme:** Çiçekçi kurye konumunu haritada görür
4. **Tracking Durdurma:** Çiçekçi haritayı kapatınca tracking durur
5. **Temiz Konsol:** Gereksiz log yok
6. **Firebase Optimizasyonu:** Sadece gerekli write'lar yapılır
7. **Harita UX:** Scroll otomatik, modal tam görünür
8. **Hata Yönetimi:** Tüm hatalar sessizce handle edilir

---

## 📊 PERFORMANS METRİKLERİ

### Firebase Kullanımı (5 dakikalık tracking)
- **Reads:** ~2 (tracking request + courier location subscription)
- **Writes:** ~60 (her 5 saniyede 1 write × 60 = 12 write/dakika × 5 dakika)
- **Deletes:** ~2 (tracking request + courier location cleanup)

### Toplam: ~64 operation / 5 dakika tracking

**Optimizasyon:** ✅ Sadece on-demand tracking (sürekli değil)

---

## 🎯 SON KONTROL LİSTESİ

Deployment öncesi:
- [ ] Tüm dosyalar kaydedildi
- [ ] `deploy-tracking-system.bat` çalıştırıldı
- [ ] Firebase Console'da rules ve indexes görünüyor
- [ ] Test senaryoları başarılı
- [ ] Konsol temiz
- [ ] Harita düzgün çalışıyor
- [ ] Tracking başlıyor ve duruyor
- [ ] Firebase kullanımı optimize

**SİSTEM HAZIR! 🚀**
