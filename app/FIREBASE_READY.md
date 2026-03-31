# 🔥 Firebase Hazır!

## ✅ Oluşturulan Dosyalar ve Scriptler

### 📁 Yapılandırma Dosyaları
- ✅ `firebase.json` - Firebase hosting ve servis yapılandırması
- ✅ `firestore.rules` - Firestore güvenlik kuralları
- ✅ `firestore.indexes.json` - Firestore indexes
- ✅ `storage.rules` - Storage güvenlik kuralları
- ✅ `.firebaserc` - Firebase proje yapılandırması

### 🤖 Otomatik Scriptler
- ✅ `scripts/setup-firebase.sh` - Otomatik Firebase kurulum
- ✅ `scripts/deploy-firebase.sh` - Otomatik deployment
- ✅ `scripts/seed-data.ts` - Test verileri ekleme

### 📦 NPM Scripts
- ✅ `npm run firebase:setup` - Firebase kurulum
- ✅ `npm run firebase:deploy` - Firebase deployment
- ✅ `npm run firebase:emulator` - Local emulator
- ✅ `npm run seed` - Test verileri ekle

---

## 🚀 Hızlı Başlangıç

### 1. Firebase Kurulumu (Tek Seferlik)

```bash
cd app
npm run firebase:setup
```

Bu komut:
- Firebase CLI'yi kurar
- Firebase'e login yapar
- Proje yapılandırmasını yapar
- Dependencies'leri kurar
- (Opsiyonel) Test verilerini ekler

### 2. Environment Variables Ayarla

`.env` dosyasını düzenle ve Firebase Console'dan aldığın değerleri yapıştır:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=cicek.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=cicek
VITE_FIREBASE_STORAGE_BUCKET=cicek.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

Firebase Console: https://console.firebase.google.com/

### 3. Test Verileri Ekle

```bash
npm run seed
```

Bu komut otomatik olarak:
- Test kullanıcıları oluşturur (cicekci@test.com, kurye@test.com)
- Örnek ürünler ekler
- Örnek sipariş oluşturur

### 4. Local Development

```bash
npm run dev
```

Veya Firebase Emulator ile:

```bash
npm run firebase:emulator
```

### 5. Production Deployment

```bash
npm run firebase:deploy
```

Bu komut otomatik olarak:
- Uygulamayı build eder
- Firestore rules'u deploy eder
- Firestore indexes'leri deploy eder
- Storage rules'u deploy eder
- Hosting'e deploy eder

---

## 🎯 Firebase Console'da Yapılacaklar

### 1. Authentication Etkinleştir
1. Firebase Console > Authentication
2. "Get started" > "Sign-in method"
3. "Email/Password" provider'ı etkinleştir

### 2. Firestore Database Oluştur
1. Firebase Console > Firestore Database
2. "Create database"
3. Location: `eur3 (europe-west)`
4. "Start in production mode"

### 3. Storage Etkinleştir
1. Firebase Console > Storage
2. "Get started"
3. Location: `eur3` (Firestore ile aynı)

### 4. Cloud Messaging Etkinleştir (Opsiyonel)
1. Firebase Console > Cloud Messaging
2. "Web configuration" > "Generate key pair"
3. VAPID key'i `.env` dosyasına ekle

---

## 📊 Test Kullanıcıları

Otomatik olarak oluşturulan test kullanıcıları:

**Çiçekçi:**
- Email: `cicekci@test.com`
- Password: `test123456`
- Role: `flowerist`

**Kurye:**
- Email: `kurye@test.com`
- Password: `test123456`
- Role: `courier`

---

## 🔧 Manuel Kurulum (Alternatif)

Eğer otomatik scriptler çalışmazsa:

### 1. Firebase CLI Kur
```bash
npm install -g firebase-tools
```

### 2. Firebase Login
```bash
firebase login
```

### 3. Firebase Init
```bash
firebase init
```

Seçenekler:
- Firestore: Yes
- Storage: Yes
- Hosting: Yes
- Existing project: `cicek`
- Public directory: `dist`
- Single-page app: Yes

### 4. Deploy
```bash
# Build
npm run build

# Deploy rules
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
firebase deploy --only firestore:indexes

# Deploy hosting
firebase deploy --only hosting
```

---

## 🧪 Firebase Emulator (Local Test)

Firebase Emulator ile local'de test edebilirsin:

```bash
# Emulator'u başlat
npm run firebase:emulator
```

Emulator UI: http://localhost:4000

Emulator servisleri:
- Authentication: http://localhost:9099
- Firestore: http://localhost:8080
- Storage: http://localhost:9199

---

## 📝 Veri Yapısı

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

## 🆘 Sorun Giderme

### Script çalışmıyor
**Windows'ta:**
```bash
# Git Bash kullan veya
npm run firebase:setup
```

**Linux/Mac:**
```bash
chmod +x scripts/*.sh
npm run firebase:setup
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
# Manuel olarak ekle
npm run seed
```

---

## 📚 Dokümantasyon

- `FIREBASE_SETUP.md` - Detaylı kurulum rehberi
- `FIREBASE_COMPLETE.md` - Kapsamlı Firebase dokümantasyonu
- `FIREBASE_READY.md` - Bu dosya

---

## ✅ Kontrol Listesi

- [ ] Firebase CLI kuruldu
- [ ] Firebase'e login olundu
- [ ] `.env` dosyası yapılandırıldı
- [ ] Firebase Console'da Authentication etkinleştirildi
- [ ] Firebase Console'da Firestore oluşturuldu
- [ ] Firebase Console'da Storage etkinleştirildi
- [ ] `npm run firebase:setup` çalıştırıldı
- [ ] Test verileri eklendi (`npm run seed`)
- [ ] Uygulama test edildi (`npm run dev`)
- [ ] Production'a deploy edildi (`npm run firebase:deploy`)

---

## 🎉 Hazır!

Artık Firebase tamamen entegre ve kullanıma hazır!

**Komutlar:**
```bash
# Development
npm run dev

# Test verileri ekle
npm run seed

# Deploy
npm run firebase:deploy

# Emulator
npm run firebase:emulator
```

**Firebase Console:**
https://console.firebase.google.com/project/cicek

🔥 Başarılar!
