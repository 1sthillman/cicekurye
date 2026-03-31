# Firebase Rules Deploy Talimatları

## ❌ Sorun: Missing or insufficient permissions

Cüzdan sayfasında şu hatayı alıyorsunuz:
```
❌ Load wallet error: FirebaseError: Missing or insufficient permissions
❌ iyzico payment error: FirebaseError: Missing or insufficient permissions
```

## ✅ Çözüm: Firebase Rules'u Deploy Edin

### Yöntem 1: Firebase Console (Manuel - ÖNERİLEN)

1. **Firebase Console'a gidin:**
   - https://console.firebase.google.com/
   - Projenizi seçin (rulopos)

2. **Firestore Database'e gidin:**
   - Sol menüden "Firestore Database" seçin
   - Üst menüden "Rules" (Kurallar) sekmesine tıklayın

3. **Rules'u kopyalayın:**
   - `app/firestore.rules` dosyasını açın
   - Tüm içeriği kopyalayın

4. **Rules'u yapıştırın:**
   - Firebase Console'daki editor'e yapıştırın
   - "Publish" (Yayınla) butonuna tıklayın

5. **Doğrulama:**
   - Rules başarıyla deploy edildi mesajını görmelisiniz
   - Uygulamayı yenileyin ve tekrar deneyin

---

### Yöntem 2: Firebase CLI (Komut Satırı)

```bash
# 1. Firebase'e giriş yapın (zaten giriş yaptıysanız atlayın)
firebase login

# 2. Projeyi seçin
firebase use rulopos

# 3. Rules'u deploy edin
firebase deploy --only firestore:rules

# 4. Başarılı mesajını bekleyin
# ✔ Deploy complete!
```

---

## 📋 Mevcut Rules İçeriği

Firestore rules dosyanız (`app/firestore.rules`) şu koleksiyonlar için izinler içeriyor:

### ✅ Wallet İzinleri (Zaten Ekli)
```javascript
// Wallet Transactions collection
match /wallet_transactions/{transactionId} {
  allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
  allow list: if isAuthenticated();
  allow create: if isAuthenticated();
  allow update: if isAuthenticated() && resource.data.userId == request.auth.uid;
  allow delete: if false;
}

// Payment Intents collection
match /payment_intents/{paymentId} {
  allow read: if isAuthenticated() && resource.data.customerId == request.auth.uid;
  allow list: if isAuthenticated();
  allow create: if isAuthenticated();
  allow update: if isAuthenticated();
  allow delete: if false;
}

// Payment Cards collection
match /payment_cards/{cardId} {
  allow read: if isAuthenticated() && resource.data.userId == request.auth.uid;
  allow list: if isAuthenticated();
  allow create: if isAuthenticated();
  allow update: if isAuthenticated() && resource.data.userId == request.auth.uid;
  allow delete: if isAuthenticated() && resource.data.userId == request.auth.uid;
}
```

---

## 🔍 Deploy Sonrası Test

1. **Uygulamayı yenileyin:**
   - Tarayıcıda F5 veya Ctrl+R

2. **Cüzdan sayfasına gidin:**
   - Çiçekçi → Cüzdan

3. **Bakiye yükleme deneyin:**
   - Bir paket seçin (₺100, ₺250, ₺500, ₺1000)
   - Kart bilgilerini girin
   - "Yükle" butonuna tıklayın

4. **Hata kontrolü:**
   - Console'da hata olmamalı
   - İşlem başarılı olmalı

---

## 🚨 Hala Hata Alıyorsanız

### 1. Firebase Emulator Kullanıyorsanız
```bash
# Emulator'u yeniden başlatın
firebase emulators:start
```

### 2. Cache Temizleme
```bash
# Tarayıcı cache'ini temizleyin
# Chrome: Ctrl+Shift+Delete
# Firefox: Ctrl+Shift+Delete
```

### 3. Firebase Bağlantısını Kontrol Edin
```javascript
// app/src/lib/firebase.ts dosyasında
// Firebase config'in doğru olduğundan emin olun
```

---

## ✅ Başarılı Deploy Sonrası

Şu mesajları göreceksiniz:
- ✅ "Bakiye yüklendi!" toast mesajı
- ✅ Console'da hata yok
- ✅ İşlem geçmişinde yeni kayıt
- ✅ Bakiye güncellendi

---

## 📞 Destek

Hala sorun yaşıyorsanız:
1. Firebase Console'da Rules'un deploy edildiğini kontrol edin
2. Tarayıcı console'unda tam hata mesajını kontrol edin
3. Firebase Authentication'ın aktif olduğundan emin olun
