# ÇiçekKurye - Kurulum Rehberi

Modern, profesyonel çiçek teslimat uygulaması. Çiçekçiler ve kuryeler için kapsamlı bir platform.

## 🚀 Özellikler

### Çiçekçi Özellikleri
- ✅ Sipariş yönetimi (oluşturma, düzenleme, takip)
- ✅ Görsel yükleme (5MB'a kadar sıkıştırma)
- ✅ Teslimat takibi (gerçek zamanlı)
- ✅ Konum belirleme (Google Maps entegrasyonu)
- ✅ Ödeme takibi
- ✅ Müşteri yönetimi
- ✅ İstatistikler ve raporlar
- ✅ Profil ve ayarlar

### Kurye Özellikleri
- ✅ Müsait siparişler listesi
- ✅ Teslimatlarım (aktif ve tamamlanan)
- ✅ Google Maps yol tarifi entegrasyonu
- ✅ Kazanç takibi
- ✅ Online/Offline durum
- ✅ Konum paylaşımı
- ✅ Performans istatistikleri
- ✅ Profil ve ayarlar

### Genel Özellikler
- ✅ Firebase Authentication (kayıt ve giriş)
- ✅ Firestore Database (gerçek zamanlı veri)
- ✅ Firebase Storage (görsel yükleme)
- ✅ Toast bildirimleri (tarayıcı bildirimleri değil)
- ✅ Mesajlaşma sistemi
- ✅ Bildirim merkezi
- ✅ Responsive tasarım (mobil uyumlu)
- ✅ Modern animasyonlar (Framer Motion)
- ✅ Çiçek temalı geçişler ve animasyonlar

## 📋 Gereksinimler

- Node.js 20 veya üzeri
- npm veya yarn
- Firebase hesabı
- Google Maps API anahtarı (opsiyonel, konum özellikleri için)

## 🔧 Kurulum

### 1. Projeyi Klonlayın

```bash
git clone <repository-url>
cd app
```

### 2. Bağımlılıkları Yükleyin

```bash
npm install
```

### 3. Firebase Projesi Oluşturun

1. [Firebase Console](https://console.firebase.google.com/) adresine gidin
2. Yeni proje oluşturun
3. Authentication'ı etkinleştirin:
   - Email/Password yöntemini aktif edin
4. Firestore Database oluşturun:
   - Test modunda başlatın (production'da güvenlik kurallarını güncelleyin)
5. Storage'ı etkinleştirin:
   - Test modunda başlatın

### 4. Firebase Yapılandırması

1. Firebase Console'da Project Settings > General > Your apps bölümüne gidin
2. Web app ekleyin
3. Firebase SDK snippet'ini kopyalayın
4. `.env` dosyası oluşturun (`.env.example` dosyasını kopyalayın):

```bash
cp .env.example .env
```

5. `.env` dosyasını Firebase bilgilerinizle doldurun:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 5. Google Maps API (Opsiyonel)

Konum özellikleri için Google Maps API anahtarı gereklidir:

1. [Google Cloud Console](https://console.cloud.google.com/) adresine gidin
2. Yeni proje oluşturun veya mevcut projeyi seçin
3. Maps JavaScript API'yi etkinleştirin
4. API anahtarı oluşturun
5. `.env` dosyasına ekleyin:

```env
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

### 6. Firestore Güvenlik Kuralları

Production için Firestore güvenlik kurallarını güncelleyin:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Orders collection
    match /orders/{orderId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        (resource.data.floweristId == request.auth.uid || 
         resource.data.courierId == request.auth.uid);
    }
    
    // Messages collection
    match /messages/{messageId} {
      allow read, write: if request.auth != null;
    }
    
    // Notifications collection
    match /notifications/{notificationId} {
      allow read: if request.auth != null && 
        resource.data.userId == request.auth.uid;
      allow create: if request.auth != null;
    }
  }
}
```

### 7. Storage Güvenlik Kuralları

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /orders/{orderId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.resource.size < 5 * 1024 * 1024 && // 5MB limit
        request.resource.contentType.matches('image/.*');
    }
    
    match /users/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.uid == userId &&
        request.resource.size < 5 * 1024 * 1024 && // 5MB limit
        request.resource.contentType.matches('image/.*');
    }
  }
}
```

## 🚀 Çalıştırma

### Development Modu

```bash
npm run dev
```

Uygulama `http://localhost:5173` adresinde çalışacaktır.

### Production Build

```bash
npm run build
```

Build dosyaları `dist` klasöründe oluşturulacaktır.

### Preview

```bash
npm run preview
```

## 📱 Kullanım

### Kayıt Olma

1. Ana sayfada "Hesap Oluştur" butonuna tıklayın
2. Çiçekçi veya Kurye rolünü seçin
3. Gerekli bilgileri doldurun:
   - Ad Soyad
   - E-posta
   - Telefon
   - Şifre
   - Çiçekçi ise: Dükkan adı
   - Kurye ise: Araç türü
4. "Hesap Oluştur" butonuna tıklayın

### Giriş Yapma

1. Ana sayfada "Giriş Yap" butonuna tıklayın
2. E-posta ve şifrenizi girin
3. "Giriş Yap" butonuna tıklayın

### Çiçekçi İşlemleri

#### Yeni Sipariş Oluşturma
1. Dashboard'da "Yeni Sipariş" butonuna tıklayın
2. Ürün bilgilerini girin:
   - Ürün adı
   - Açıklama
   - Fiyat
   - Adet
   - Görsel (opsiyonel, 5MB'a kadar otomatik sıkıştırma)
3. "Ürün Ekle" ile listeye ekleyin
4. Müşteri bilgilerini girin
5. Teslimat detaylarını belirleyin
6. "Siparişi Oluştur" butonuna tıklayın

#### Konum Belirleme
1. Ayarlar > Konum bölümüne gidin
2. "Mevcut Konumu Kullan" butonuna tıklayın
3. Tarayıcı konum izni verin
4. Haritada konumunuzu düzenleyin (tıklayarak veya marker'ı sürükleyerek)
5. "Konumu Kaydet" butonuna tıklayın

### Kurye İşlemleri

#### Teslimat Alma
1. "Müsait Siparişler" sekmesine gidin
2. Uygun siparişi seçin
3. "Kabul Et" butonuna tıklayın

#### Yol Tarifi
1. "Teslimatlarım" sekmesinde aktif teslimatı açın
2. "Yol Tarifi" butonuna tıklayın
3. Google Maps'te yol tarifi açılacaktır

#### Teslimat Durumu Güncelleme
1. "Teslimatlarım" sekmesinde teslimatı açın
2. Duruma göre butonlara tıklayın:
   - "Aldım" - Siparişi çiçekçiden aldınız
   - "Yola Çıktım" - Teslimat adresine gidiyorsunuz
   - "Teslim Ettim" - Teslimatı tamamladınız

## 🎨 Özelleştirme

### Renkler

Tailwind config dosyasında (`tailwind.config.js`) ana renkleri değiştirebilirsiniz:

```javascript
colors: {
  primary: '#2d5a27', // Ana yeşil
  secondary: '#4a7c43', // İkincil yeşil
  // ...
}
```

### Animasyonlar

`src/components/common/FlowerAnimation.tsx` dosyasında animasyonları özelleştirebilirsiniz.

## 🐛 Sorun Giderme

### Firebase Bağlantı Hatası
- `.env` dosyasındaki Firebase bilgilerini kontrol edin
- Firebase Console'da projenin aktif olduğundan emin olun
- Authentication ve Firestore'un etkinleştirildiğini kontrol edin

### Google Maps Yüklenmiyor
- `.env` dosyasında `VITE_GOOGLE_MAPS_API_KEY` değerini kontrol edin
- Google Cloud Console'da Maps JavaScript API'nin etkin olduğundan emin olun
- API anahtarının kısıtlamalarını kontrol edin

### Görsel Yüklenmiyor
- Firebase Storage'ın etkinleştirildiğini kontrol edin
- Storage güvenlik kurallarını kontrol edin
- Dosya boyutunun 5MB'dan küçük olduğundan emin olun

### Konum İzni Alınamıyor
- Tarayıcı ayarlarından konum iznini kontrol edin
- HTTPS üzerinden çalıştığınızdan emin olun (localhost hariç)

## 📦 Teknolojiler

- **Frontend Framework**: React 19 + TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS 3.4
- **UI Components**: Radix UI + shadcn/ui
- **Animations**: Framer Motion
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Maps**: Google Maps JavaScript API
- **Image Compression**: browser-image-compression
- **Notifications**: react-hot-toast
- **Icons**: Lucide React

## 📄 Lisans

Bu proje özel bir projedir.

## 🤝 Destek

Sorularınız için:
- GitHub Issues
- E-posta: support@cicekkurye.com

## 🎯 Gelecek Özellikler

- [ ] Push notifications (FCM)
- [ ] Gerçek zamanlı konum takibi
- [ ] Ödeme entegrasyonu (Stripe/iyzico)
- [ ] SMS bildirimleri
- [ ] Çoklu dil desteği
- [ ] Dark mode
- [ ] PWA desteği
- [ ] Admin paneli
- [ ] Analitik dashboard
- [ ] Müşteri uygulaması

---

**Not**: Bu uygulama production kullanımı için Firebase güvenlik kurallarının ve API anahtarlarının güvenli bir şekilde yapılandırılması gerekmektedir.
