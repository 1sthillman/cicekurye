# 🔥 Firebase Bağlantı Rehberi

## ⚡ HIZLI BAĞLANTI (5 Dakika)

### Adım 1: Firebase Projesi Oluştur (2 dakika)

1. **Firebase Console'a git:** https://console.firebase.google.com/

2. **"Add project" butonuna tıkla**

3. **Proje bilgilerini gir:**
   - Project name: `cicek` (veya istediğin isim)
   - Project ID: `cicek` (veya otomatik oluşan ID)
   - Google Analytics: ✅ Enable (önerilen)
   - Analytics location: Turkey
   - "Create project" butonuna tıkla

4. **Proje oluşturuldu!** "Continue" butonuna tıkla

---

### Adım 2: Web Uygulaması Ekle (1 dakika)

1. **Project Overview sayfasında `</>` (Web) ikonuna tıkla**

2. **App bilgilerini gir:**
   - App nickname: `ÇiçekKurye Web`
   - Firebase Hosting: ✅ Also set up Firebase Hosting (işaretle)
   - "Register app" butonuna tıkla

3. **Firebase SDK configuration'ı KOPYALA:**
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "cicek.firebaseapp.com",
     projectId: "cicek",
     storageBucket: "cicek.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abc123"
   };
   ```

4. **"Continue to console" butonuna tıkla**

---

### Adım 3: Servisleri Etkinleştir (2 dakika)

#### A. Authentication
1. Sol menü → **Authentication**
2. "Get started" butonuna tıkla
3. **Sign-in method** sekmesi
4. **Email/Password** satırına tıkla
5. **Enable** toggle'ını aç
6. "Save" butonuna tıkla

#### B. Firestore Database
1. Sol menü → **Firestore Database**
2. "Create database" butonuna tıkla
3. Location: **eur3 (europe-west)**
4. **Start in production mode** seç
5. "Enable" butonuna tıkla

#### C. Storage
1. Sol menü → **Storage**
2. "Get started" butonuna tıkla
3. **Start in production mode** seç
4. Location: **eur3** (Firestore ile aynı)
5. "Done" butonuna tıkla

---

### Adım 4: Config Değerlerini .env Dosyasına Ekle

1. **app/.env dosyasını aç**

2. **Firebase Console'dan kopyaladığın değerleri yapıştır:**

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=cicek.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=cicek
VITE_FIREBASE_STORAGE_BUCKET=cicek.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

3. **Dosyayı kaydet**

---

### Adım 5: Firebase'e Login Ol ve Deploy Et

Terminal'de şu komutları çalıştır:

```bash
# Firebase'e login ol
npx firebase-tools login

# Firestore rules ve indexes'leri deploy et
npx firebase-tools deploy --only firestore:rules
npx firebase-tools deploy --only firestore:indexes

# Storage rules'u deploy et
npx firebase-tools deploy --only storage:rules

# Test verileri ekle
npm run seed

# Uygulamayı başlat
npm run dev
```

---

## 🎯 ÖZET

### Yapılacaklar:
1. ✅ Firebase Console'da proje oluştur
2. ✅ Web uygulaması ekle ve config'i kopyala
3. ✅ Authentication, Firestore, Storage'ı etkinleştir
4. ✅ Config değerlerini .env dosyasına ekle
5. ✅ Firebase'e login ol
6. ✅ Rules ve indexes'leri deploy et
7. ✅ Test verileri ekle
8. ✅ Uygulamayı başlat

### Toplam Süre: ~5 dakika

---

## 📝 Config Değerleri Nerede?

Firebase Console'da config değerlerini bulmak için:

1. **Project Overview** sayfasına git
2. **Project settings** (⚙️ ikonu) → "General" sekmesi
3. Aşağı kaydır → "Your apps" bölümü
4. Web app'ine tıkla
5. **Firebase SDK snippet** → "Config" seç
6. Değerleri kopyala

---

## 🔒 Güvenlik Kuralları

Firestore ve Storage güvenlik kuralları otomatik olarak deploy edilecek:

- ✅ Role-based access control
- ✅ Owner-only updates
- ✅ 5MB file size limit
- ✅ Image files only

---

## 🧪 Test Kullanıcıları

`npm run seed` komutu otomatik olarak şu kullanıcıları oluşturacak:

**Çiçekçi:**
- Email: `cicekci@test.com`
- Password: `test123456`

**Kurye:**
- Email: `kurye@test.com`
- Password: `test123456`

---

## ✅ Kontrol Listesi

- [ ] Firebase projesi oluşturuldu
- [ ] Web uygulaması eklendi
- [ ] Firebase config kopyalandı
- [ ] Authentication etkinleştirildi
- [ ] Firestore Database oluşturuldu
- [ ] Storage etkinleştirildi
- [ ] Config değerleri .env'ye eklendi
- [ ] Firebase'e login olundu
- [ ] Rules deploy edildi
- [ ] Test verileri eklendi
- [ ] Uygulama çalışıyor

---

## 🆘 Sorun mu Yaşıyorsun?

### "Permission denied" hatası
- Firestore rules'un deploy edildiğinden emin ol
- `npx firebase-tools deploy --only firestore:rules`

### "Index required" hatası
- Firestore indexes'leri deploy et
- `npx firebase-tools deploy --only firestore:indexes`

### Config değerleri bulunamıyor
- Project settings → General → Your apps → Config

### Firebase login çalışmıyor
- `npx firebase-tools login --reauth`

---

## 🚀 Hazır!

Tüm adımları tamamladıktan sonra:

```bash
npm run dev
```

Uygulama http://localhost:5173 adresinde çalışacak!

---

## 📚 Daha Fazla Bilgi

- `HIZLI_BASLANGIC.md` - Hızlı başlangıç
- `FIREBASE_SETUP.md` - Detaylı kurulum
- `FIREBASE_COMPLETE.md` - Kapsamlı dokümantasyon

---

**Firebase Console:** https://console.firebase.google.com/
