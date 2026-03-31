# 🚀 Hızlı Başlangıç Rehberi

## 📌 Özet

ÇiçekKurye uygulaması tamamen hazır! Şu anda **Mock Mode**'da çalışıyor (test verileri ile). Firebase'i etkinleştirmek için aşağıdaki adımları takip et.

---

## ⚡ 3 Adımda Firebase Kurulumu

### 1️⃣ Firebase Console'da Servisleri Etkinleştir

https://console.firebase.google.com/ adresine git ve:

1. **Yeni Proje Oluştur**
   - Proje adı: `cicekkurye`
   - Google Analytics: Etkinleştir

2. **Web Uygulaması Ekle**
   - `</>` ikonuna tıkla
   - App nickname: `ÇiçekKurye Web`
   - Firebase config'i kopyala

3. **Servisleri Etkinleştir**
   - ✅ Authentication > Email/Password
   - ✅ Firestore Database > Location: `eur3`
   - ✅ Storage > Location: `eur3`

### 2️⃣ Environment Variables Ayarla

```bash
cd app
copy .env.example .env
```

`.env` dosyasını aç ve Firebase Console'dan aldığın değerleri yapıştır:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=cicekkurye.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=cicekkurye
VITE_FIREBASE_STORAGE_BUCKET=cicekkurye.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 3️⃣ Kurulum ve Test

```bash
# Firebase kurulumu
npm run firebase:setup

# Test verileri ekle
npm run seed

# Uygulamayı başlat
npm run dev

# Production'a deploy et
npm run firebase:deploy
```

---

## 🎯 Test Kullanıcıları

Otomatik olarak oluşturulacak:

**Çiçekçi:**
- Email: `cicekci@test.com`
- Password: `test123456`

**Kurye:**
- Email: `kurye@test.com`
- Password: `test123456`

---

## 📱 Özellikler

### Çiçekçi (Flowerist)
- ✅ Sipariş oluşturma (ürün adı, açıklama, adet)
- ✅ Maksimum kurye ücreti belirleme
- ✅ Kurye tekliflerini görüntüleme ve kabul etme
- ✅ Sipariş takibi (pending, assigned, picked_up, in_transit, delivered)
- ✅ Envanter yönetimi (draft/published, zamanlı yayınlama)
- ✅ Ödeme takibi
- ✅ İstatistikler ve raporlar

### Kurye (Courier)
- ✅ Müsait siparişleri görüntüleme
- ✅ Teklif verme (ücret, tahmini süre, mesaj)
- ✅ Sipariş kabul etme
- ✅ Teslimat durumu güncelleme
- ✅ Kazanç takibi
- ✅ GPS konum paylaşımı

### Ortak Özellikler
- ✅ Real-time bildirimler
- ✅ Mesajlaşma sistemi
- ✅ Profil yönetimi
- ✅ Ayarlar
- ✅ Modern dark theme UI
- ✅ Mobile responsive

---

## 🔄 Çalışma Modları

### Mock Mode (Şu Anki)
- Test verileri kullanılır
- Firebase'e bağlantı yok
- Hızlı development
- Tüm özellikler çalışır

### Firebase Mode (Production)
- Real-time database
- Cloud storage
- Authentication
- Push notifications
- Production-ready

**Not:** `.env` dosyası yapılandırıldığında otomatik olarak Firebase Mode'a geçer.

---

## 📂 Proje Yapısı

```
app/
├── src/
│   ├── components/
│   │   ├── auth/          # Login, Register
│   │   ├── flowerist/     # Çiçekçi dashboard, siparişler, envanter
│   │   ├── courier/       # Kurye dashboard, müsait siparişler
│   │   ├── common/        # Ortak componentler
│   │   └── ui/            # UI componentleri
│   ├── services/
│   │   ├── orderService.ts      # Sipariş işlemleri
│   │   ├── bidService.ts        # Teklif işlemleri
│   │   ├── userService.ts       # Kullanıcı işlemleri
│   │   └── notificationService.ts
│   ├── lib/
│   │   └── firebase.ts    # Firebase SDK
│   └── store/
│       └── index.tsx      # Global state
├── scripts/
│   ├── setup-firebase.sh  # Otomatik kurulum
│   ├── deploy-firebase.sh # Otomatik deployment
│   └── seed-data.ts       # Test verileri
├── firebase.json          # Firebase config
├── firestore.rules        # Güvenlik kuralları
├── firestore.indexes.json # Database indexes
└── storage.rules          # Storage güvenlik
```

---

## 🛠️ Komutlar

```bash
# Development
npm run dev              # Uygulamayı başlat (http://localhost:5173)

# Firebase
npm run firebase:setup   # Firebase kurulumu
npm run firebase:deploy  # Production'a deploy
npm run firebase:emulator # Local emulator
npm run seed            # Test verileri ekle

# Build
npm run build           # Production build
npm run preview         # Build'i önizle
```

---

## 🔒 Güvenlik

### Firestore Rules
- Role-based access control
- Owner-only updates
- Secure read/write permissions

### Storage Rules
- 5MB file size limit
- Image files only
- Owner-only write/delete

---

## 📊 Veri Yapısı

### Collections
1. **users** - Kullanıcı profilleri
2. **orders** - Siparişler
3. **bids** - Kurye teklifleri
4. **products** - Envanter ürünleri
5. **notifications** - Bildirimler
6. **messages** - Mesajlar
7. **conversations** - Konuşmalar

Detaylı veri yapısı için: `FIREBASE_COMPLETE.md`

---

## 🆘 Sorun Giderme

### Script çalışmıyor
```bash
# Git Bash kullan (Windows)
bash scripts/setup-firebase.sh
```

### "Permission denied" hatası
- Firestore rules'u kontrol et
- Kullanıcının doğru role sahip olduğunu doğrula

### "Index required" hatası
```bash
firebase deploy --only firestore:indexes
```

### Test verileri eklenmiyor
```bash
npm run seed
```

---

## 📚 Dokümantasyon

- `HIZLI_BASLANGIC.md` - Bu dosya
- `FIREBASE_READY.md` - Hızlı başlangıç
- `FIREBASE_SETUP.md` - Detaylı kurulum
- `FIREBASE_COMPLETE.md` - Kapsamlı dokümantasyon
- `FIREBASE_INTEGRATION_STATUS.md` - Entegrasyon durumu

---

## ✅ Kontrol Listesi

### Firebase Console
- [ ] Proje oluşturuldu
- [ ] Web uygulaması eklendi
- [ ] Authentication etkinleştirildi
- [ ] Firestore oluşturuldu
- [ ] Storage etkinleştirildi

### Local
- [ ] `.env` dosyası oluşturuldu
- [ ] Firebase config eklendi
- [ ] `npm run firebase:setup` çalıştırıldı
- [ ] `npm run seed` çalıştırıldı
- [ ] `npm run dev` ile test edildi
- [ ] `npm run firebase:deploy` ile deploy edildi

---

## 🎉 Hazır!

Tüm adımlar tamamlandığında uygulamanız production-ready!

**Firebase Console:** https://console.firebase.google.com/

**Local:** http://localhost:5173

**Production:** https://cicekkurye.web.app (deploy sonrası)

---

## 💡 İpuçları

1. **Development**: Mock mode'da çalış, hızlı test et
2. **Testing**: Firebase emulator kullan
3. **Production**: `.env` ile Firebase mode'a geç
4. **Deployment**: Otomatik scriptleri kullan
5. **Monitoring**: Firebase Console'dan takip et

---

## 🚀 Başarılar!

Sorularınız için: `FIREBASE_SETUP.md` dosyasına bakın.
