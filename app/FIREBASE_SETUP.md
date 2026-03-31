# Firebase Kurulum Rehberi

## 🔥 Firebase Projesi Oluşturma

### 1. Firebase Console'a Git
https://console.firebase.google.com/

### 2. Yeni Proje Oluştur
1. "Add project" butonuna tıkla
2. Proje adı: `cicekkurye` (veya istediğin isim)
3. Google Analytics'i etkinleştir (önerilen)
4. "Create project" butonuna tıkla

### 3. Web Uygulaması Ekle
1. Project Overview sayfasında `</>` (Web) ikonuna tıkla
2. App nickname: `ÇiçekKurye Web`
3. Firebase Hosting'i şimdilik atlayabilirsin
4. "Register app" butonuna tıkla
5. Firebase SDK configuration'ı kopyala

### 4. Environment Variables Ayarla
1. `app/.env.example` dosyasını `app/.env` olarak kopyala
2. Firebase Console'dan aldığın değerleri `.env` dosyasına yapıştır:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=cicekkurye.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=cicekkurye
VITE_FIREBASE_STORAGE_BUCKET=cicekkurye.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

---

## 🔐 Authentication Kurulumu

### 1. Authentication'ı Etkinleştir
1. Firebase Console'da sol menüden "Authentication" seç
2. "Get started" butonuna tıkla
3. "Sign-in method" sekmesine git

### 2. Email/Password Provider'ı Etkinleştir
1. "Email/Password" satırına tıkla
2. "Enable" toggle'ını aç
3. "Save" butonuna tıkla

### 3. (Opsiyonel) Google Sign-In Ekle
1. "Google" satırına tıkla
2. "Enable" toggle'ını aç
3. Project support email seç
4. "Save" butonuna tıkla

---

## 📦 Firestore Database Kurulumu

### 1. Firestore'u Oluştur
1. Sol menüden "Firestore Database" seç
2. "Create database" butonuna tıkla
3. Location seç (Europe-west için: `eur3`)
4. "Start in production mode" seç (güvenlik kurallarını sonra ayarlayacağız)
5. "Enable" butonuna tıkla

### 2. Güvenlik Kurallarını Ayarla
"Rules" sekmesine git ve aşağıdaki kuralları yapıştır:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    function isFlowerist() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'flowerist';
    }
    
    function isCourier() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'courier';
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isOwner(userId);
      allow delete: if isOwner(userId);
    }
    
    // Orders collection
    match /orders/{orderId} {
      allow read: if isAuthenticated() && (
        resource.data.floweristId == request.auth.uid ||
        resource.data.courierId == request.auth.uid
      );
      allow create: if isFlowerist();
      allow update: if isAuthenticated() && (
        resource.data.floweristId == request.auth.uid ||
        resource.data.courierId == request.auth.uid
      );
      allow delete: if isFlowerist() && resource.data.floweristId == request.auth.uid;
    }
    
    // Bids collection
    match /bids/{bidId} {
      allow read: if isAuthenticated() && (
        resource.data.courierId == request.auth.uid ||
        get(/databases/$(database)/documents/orders/$(resource.data.orderId)).data.floweristId == request.auth.uid
      );
      allow create: if isCourier();
      allow update: if isAuthenticated() && (
        resource.data.courierId == request.auth.uid ||
        get(/databases/$(database)/documents/orders/$(resource.data.orderId)).data.floweristId == request.auth.uid
      );
      allow delete: if isCourier() && resource.data.courierId == request.auth.uid;
    }
    
    // Products (Inventory) collection
    match /products/{productId} {
      allow read: if isAuthenticated();
      allow create: if isFlowerist();
      allow update: if isFlowerist() && resource.data.floweristId == request.auth.uid;
      allow delete: if isFlowerist() && resource.data.floweristId == request.auth.uid;
    }
    
    // Notifications collection
    match /notifications/{notificationId} {
      allow read: if isOwner(resource.data.userId);
      allow create: if isAuthenticated();
      allow update: if isOwner(resource.data.userId);
      allow delete: if isOwner(resource.data.userId);
    }
    
    // Messages collection
    match /messages/{messageId} {
      allow read: if isAuthenticated() && (
        resource.data.senderId == request.auth.uid ||
        resource.data.receiverId == request.auth.uid
      );
      allow create: if isAuthenticated();
      allow update: if isAuthenticated() && resource.data.senderId == request.auth.uid;
      allow delete: if isAuthenticated() && resource.data.senderId == request.auth.uid;
    }
    
    // Conversations collection
    match /conversations/{conversationId} {
      allow read: if isAuthenticated() && request.auth.uid in resource.data.participants;
      allow create: if isAuthenticated();
      allow update: if isAuthenticated() && request.auth.uid in resource.data.participants;
      allow delete: if false; // Conversations cannot be deleted
    }
  }
}
```

"Publish" butonuna tıkla.

### 3. Indexes Oluştur
"Indexes" sekmesine git ve aşağıdaki composite indexes'leri oluştur:

**Orders Index:**
- Collection: `orders`
- Fields: `floweristId` (Ascending), `createdAt` (Descending)
- Query scope: Collection

**Bids Index:**
- Collection: `bids`
- Fields: `orderId` (Ascending), `bidAmount` (Ascending)
- Query scope: Collection

**Messages Index:**
- Collection: `messages`
- Fields: `conversationId` (Ascending), `createdAt` (Ascending)
- Query scope: Collection

---

## 📁 Storage Kurulumu

### 1. Storage'ı Etkinleştir
1. Sol menüden "Storage" seç
2. "Get started" butonuna tıkla
3. "Start in production mode" seç
4. Location seç (Firestore ile aynı: `eur3`)
5. "Done" butonuna tıkla

### 2. Güvenlik Kurallarını Ayarla
"Rules" sekmesine git ve aşağıdaki kuralları yapıştır:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isValidImageSize() {
      return request.resource.size < 5 * 1024 * 1024; // 5MB
    }
    
    function isValidImageType() {
      return request.resource.contentType.matches('image/.*');
    }
    
    // Product images
    match /products/{floweristId}/{imageId} {
      allow read: if true; // Public read
      allow write: if isAuthenticated() && 
                     request.auth.uid == floweristId &&
                     isValidImageSize() &&
                     isValidImageType();
      allow delete: if isAuthenticated() && request.auth.uid == floweristId;
    }
    
    // Order images
    match /orders/{orderId}/{imageId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated() &&
                     isValidImageSize() &&
                     isValidImageType();
      allow delete: if isAuthenticated();
    }
    
    // User avatars
    match /avatars/{userId} {
      allow read: if true; // Public read
      allow write: if isAuthenticated() && 
                     request.auth.uid == userId &&
                     isValidImageSize() &&
                     isValidImageType();
      allow delete: if isAuthenticated() && request.auth.uid == userId;
    }
  }
}
```

"Publish" butonuna tıkla.

---

## 🔔 Cloud Messaging (Push Notifications) Kurulumu

### 1. Cloud Messaging'i Etkinleştir
1. Sol menüden "Cloud Messaging" seç
2. "Get started" butonuna tıkla

### 2. Web Push Certificates Oluştur
1. "Cloud Messaging" ayarlarına git
2. "Web configuration" sekmesine git
3. "Generate key pair" butonuna tıkla
4. VAPID key'i kopyala ve `.env` dosyasına ekle:

```env
VITE_FIREBASE_VAPID_KEY=BG...
```

---

## 🚀 Deployment (Hosting) Kurulumu

### 1. Firebase CLI Kur
```bash
npm install -g firebase-tools
```

### 2. Firebase'e Login Ol
```bash
firebase login
```

### 3. Firebase Projesini Başlat
```bash
cd app
firebase init
```

Seçenekler:
- Hosting: Yes
- Existing project: cicekkurye
- Public directory: `dist`
- Single-page app: Yes
- GitHub Actions: No (şimdilik)

### 4. Build ve Deploy
```bash
npm run build
firebase deploy
```

---

## 📊 Firestore Veri Yapısı

### Users Collection
```typescript
{
  id: string (auth.uid)
  email: string
  name: string
  role: 'flowerist' | 'courier'
  phone: string
  avatar?: string
  isActive: boolean
  createdAt: Timestamp
  
  // Flowerist specific
  shopName?: string
  shopAddress?: string
  shopLat?: number
  shopLng?: number
  rating?: number
  totalOrders?: number
  balance?: number
  
  // Courier specific
  vehicleType?: 'motorcycle' | 'bicycle' | 'car'
  plateNumber?: string
  currentLat?: number
  currentLng?: number
  isOnline?: boolean
  totalDeliveries?: number
  todayEarnings?: number
}
```

### Orders Collection
```typescript
{
  id: string (auto)
  orderNumber: string
  floweristId: string
  floweristName: string
  shopLat: number
  shopLng: number
  courierId?: string
  courierName?: string
  customerName: string
  customerPhone: string
  deliveryAddress: string
  deliveryLat: number
  deliveryLng: number
  deliveryDate: Timestamp
  deliveryTimeSlot: string
  items: OrderItem[]
  totalAmount: number
  deliveryFee: number
  maxDeliveryFee: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  notes?: string
  createdAt: Timestamp
  updatedAt: Timestamp
  pickedUpAt?: Timestamp
  deliveredAt?: Timestamp
  distance?: number
  estimatedTime?: number
}
```

### Bids Collection
```typescript
{
  id: string (auto)
  orderId: string
  courierId: string
  courierName: string
  courierRating: number
  courierTotalDeliveries: number
  bidAmount: number
  estimatedTime: number
  message?: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: Timestamp
}
```

### Products Collection
```typescript
{
  id: string (auto)
  floweristId: string
  name: string
  description: string
  image?: string
  status: 'draft' | 'published'
  publishDate?: Timestamp
  publishTime?: string
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

### Notifications Collection
```typescript
{
  id: string (auto)
  userId: string
  title: string
  message: string
  type: 'order' | 'delivery' | 'payment' | 'system'
  isRead: boolean
  createdAt: Timestamp
  data?: Record<string, any>
}
```

### Messages Collection
```typescript
{
  id: string (auto)
  conversationId: string
  senderId: string
  receiverId: string
  text: string
  type: 'text' | 'image' | 'location'
  imageUrl?: string
  status: 'sent' | 'delivered' | 'read'
  createdAt: Timestamp
}
```

### Conversations Collection
```typescript
{
  id: string (auto)
  participants: string[] // [userId1, userId2]
  lastMessage: {
    text: string
    senderId: string
    timestamp: Timestamp
  }
  unreadCount: Record<string, number> // { userId: count }
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

---

## 🧪 Test Kullanıcıları Oluşturma

Firebase Console > Authentication > Users sekmesinde "Add user" butonuna tıklayarak test kullanıcıları oluştur:

**Çiçekçi:**
- Email: `cicekci@test.com`
- Password: `test123456`

**Kurye:**
- Email: `kurye@test.com`
- Password: `test123456`

Ardından Firestore'da `users` collection'ına bu kullanıcılar için dökümanlar ekle.

---

## ✅ Kontrol Listesi

- [ ] Firebase projesi oluşturuldu
- [ ] Web uygulaması eklendi
- [ ] `.env` dosyası yapılandırıldı
- [ ] Authentication etkinleştirildi
- [ ] Email/Password provider etkinleştirildi
- [ ] Firestore Database oluşturuldu
- [ ] Firestore güvenlik kuralları ayarlandı
- [ ] Firestore indexes oluşturuldu
- [ ] Storage etkinleştirildi
- [ ] Storage güvenlik kuralları ayarlandı
- [ ] Cloud Messaging etkinleştirildi
- [ ] VAPID key alındı
- [ ] Test kullanıcıları oluşturuldu
- [ ] Uygulama test edildi

---

## 🆘 Sorun Giderme

### "Permission denied" hatası
- Firestore güvenlik kurallarını kontrol et
- Kullanıcının doğru role sahip olduğundan emin ol
- Authentication token'ın geçerli olduğunu kontrol et

### "Index required" hatası
- Firebase Console'da Firestore > Indexes sekmesine git
- Hata mesajındaki linke tıklayarak otomatik index oluştur

### Resim yüklenmiyor
- Storage güvenlik kurallarını kontrol et
- Dosya boyutunun 5MB'dan küçük olduğundan emin ol
- Dosya tipinin image/* olduğunu kontrol et

### Push notifications çalışmıyor
- VAPID key'in doğru olduğundan emin ol
- Service Worker'ın kayıtlı olduğunu kontrol et
- Tarayıcı bildirim izinlerini kontrol et

---

## 📚 Kaynaklar

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Storage](https://firebase.google.com/docs/storage)
- [Cloud Messaging](https://firebase.google.com/docs/cloud-messaging)
- [Firebase Hosting](https://firebase.google.com/docs/hosting)

---

**Not:** Bu rehber Firebase'in temel kurulumunu kapsar. Production ortamı için ek güvenlik önlemleri, monitoring, ve backup stratejileri uygulanmalıdır.
