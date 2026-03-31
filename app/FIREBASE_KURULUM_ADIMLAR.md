# 🔥 Firebase Kurulum Adımları

## 🎯 ŞU ANDA YAPILMASI GEREKENLER

Firebase'i bağlamak için aşağıdaki adımları sırayla takip edin:

---

## 📋 ADIM 1: Firebase Console'da Proje Oluştur

### 1.1 Firebase Console'a Git
🔗 https://console.firebase.google.com/

### 1.2 Yeni Proje Oluştur
1. **"Add project"** butonuna tıkla
2. **Project name:** `cicek` (veya istediğin isim)
3. **Google Analytics:** ✅ Enable
4. **"Create project"** butonuna tıkla
5. Proje oluşturulmasını bekle (~30 saniye)
6. **"Continue"** butonuna tıkla

---

## 📋 ADIM 2: Web Uygulaması Ekle

### 2.1 Web App Oluştur
1. Project Overview sayfasında **`</>`** (Web) ikonuna tıkla
2. **App nickname:** `ÇiçekKurye Web`
3. **Firebase Hosting:** ✅ İşaretle
4. **"Register app"** butonuna tıkla

### 2.2 Firebase Config'i Kopyala
Ekranda şöyle bir kod görünecek:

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

**Bu değerleri kopyala!** (Sonra kullanacağız)

**"Continue to console"** butonuna tıkla

---

## 📋 ADIM 3: Authentication Etkinleştir

### 3.1 Authentication Sayfasına Git
1. Sol menüden **"Authentication"** seç
2. **"Get started"** butonuna tıkla

### 3.2 Email/Password Provider'ı Etkinleştir
1. **"Sign-in method"** sekmesine git
2. **"Email/Password"** satırına tıkla
3. **"Enable"** toggle'ını aç
4. **"Save"** butonuna tıkla

✅ Authentication hazır!

---

## 📋 ADIM 4: Firestore Database Oluştur

### 4.1 Firestore Sayfasına Git
1. Sol menüden **"Firestore Database"** seç
2. **"Create database"** butonuna tıkla

### 4.2 Database Ayarları
1. **Location:** `eur3 (europe-west)` seç
2. **Security rules:** "Start in production mode" seç
3. **"Enable"** butonuna tıkla
4. Database oluşturulmasını bekle (~30 saniye)

✅ Firestore hazır!

---

## 📋 ADIM 5: Storage Etkinleştir

### 5.1 Storage Sayfasına Git
1. Sol menüden **"Storage"** seç
2. **"Get started"** butonuna tıkla

### 5.2 Storage Ayarları
1. **Security rules:** "Start in production mode" seç
2. **Location:** `eur3` seç (Firestore ile aynı)
3. **"Done"** butonuna tıkla

✅ Storage hazır!

---

## 📋 ADIM 6: Config Değerlerini .env Dosyasına Ekle

### 6.1 .env Dosyasını Aç
`app/.env` dosyasını bir text editör ile aç

### 6.2 Firebase Config Değerlerini Yapıştır
Adım 2.2'de kopyaladığın değerleri şu formatta yapıştır:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=cicek.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=cicek
VITE_FIREBASE_STORAGE_BUCKET=cicek.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

**ÖNEMLİ:** Değerleri `"` işaretleri olmadan yapıştır!

### 6.3 Dosyayı Kaydet
Ctrl+S ile kaydet

✅ Config hazır!

---

## 📋 ADIM 7: Firebase'e Login Ol

### 7.1 Terminal'i Aç
`app` klasöründe terminal aç

### 7.2 Login Komutunu Çalıştır

**Windows:**
```bash
firebase-login.bat
```

**Veya:**
```bash
npx firebase-tools login
```

### 7.3 Tarayıcıda Login Ol
1. Tarayıcı açılacak
2. Google hesabınla login ol
3. Firebase CLI'ye izin ver
4. Terminal'e dön

✅ Login başarılı!

---

## 📋 ADIM 8: Rules ve Indexes'leri Deploy Et

### 8.1 Deployment Scriptini Çalıştır

**Windows:**
```bash
firebase-deploy.bat
```

**Veya manuel:**
```bash
npx firebase-tools deploy --only firestore:rules
npx firebase-tools deploy --only firestore:indexes
npx firebase-tools deploy --only storage:rules
```

### 8.2 Deployment'ı Bekle
Her bir deployment ~10-20 saniye sürer

✅ Rules ve indexes deploy edildi!

---

## 📋 ADIM 9: Test Verileri Ekle

### 9.1 Seed Komutunu Çalıştır
```bash
npm run seed
```

### 9.2 Test Kullanıcıları Oluşturuldu
- **Çiçekçi:** cicekci@test.com / test123456
- **Kurye:** kurye@test.com / test123456

✅ Test verileri eklendi!

---

## 📋 ADIM 10: Uygulamayı Başlat

### 10.1 Development Server'ı Başlat
```bash
npm run dev
```

### 10.2 Tarayıcıda Aç
http://localhost:5173

### 10.3 Login Ol
Test kullanıcılarından biriyle login ol

✅ Uygulama çalışıyor!

---

## 🎉 TAMAMLANDI!

Firebase başarıyla bağlandı! Artık:

- ✅ Real-time database çalışıyor
- ✅ Authentication çalışıyor
- ✅ File storage çalışıyor
- ✅ Güvenlik kuralları aktif
- ✅ Test verileri hazır

---

## 📊 Kontrol Paneli

### Firebase Console
🔗 https://console.firebase.google.com/project/cicek

Buradan şunları kontrol edebilirsin:
- **Authentication:** Kullanıcılar
- **Firestore Database:** Veriler
- **Storage:** Yüklenen dosyalar
- **Usage:** Kullanım istatistikleri

---

## 🔄 Sonraki Adımlar

### Production'a Deploy Et
```bash
npm run build
npx firebase-tools deploy --only hosting
```

### Emulator ile Test Et
```bash
npm run firebase:emulator
```

### Yeni Test Verileri Ekle
```bash
npm run seed
```

---

## 🆘 Sorun mu Yaşıyorsun?

### Config değerleri bulunamıyor
1. Firebase Console → Project settings (⚙️)
2. General sekmesi
3. Your apps → Web app
4. Firebase SDK snippet → Config

### Login çalışmıyor
```bash
npx firebase-tools login --reauth
```

### Rules deploy edilemiyor
```bash
npx firebase-tools deploy --only firestore:rules --force
```

### Test verileri eklenemiyor
- .env dosyasının doğru yapılandırıldığından emin ol
- Firebase Console'da Authentication'ın etkin olduğunu kontrol et

---

## 📚 Yardım Dosyaları

- `FIREBASE_BAGLANTI_REHBERI.md` - Hızlı bağlantı rehberi
- `HIZLI_BASLANGIC.md` - Hızlı başlangıç
- `FIREBASE_SETUP.md` - Detaylı kurulum
- `FIREBASE_COMPLETE.md` - Kapsamlı dokümantasyon

---

## ✅ Kontrol Listesi

Tüm adımları tamamladın mı?

- [ ] Firebase projesi oluşturuldu
- [ ] Web uygulaması eklendi
- [ ] Firebase config kopyalandı
- [ ] Authentication etkinleştirildi
- [ ] Firestore Database oluşturuldu
- [ ] Storage etkinleştirildi
- [ ] Config değerleri .env'ye eklendi
- [ ] Firebase'e login olundu
- [ ] Rules deploy edildi
- [ ] Indexes deploy edildi
- [ ] Test verileri eklendi
- [ ] Uygulama çalışıyor

---

**Tüm adımlar tamamlandı mı? Harika! 🎉**

**Uygulama artık Firebase ile çalışıyor! 🚀**
