# Google Sign-In APK Kurulum Rehberi

APK'da Google Sign-In çalışması için Firebase Console'da şu adımları takip edin:

## 1. Firebase Console'a Giriş
- https://console.firebase.google.com adresine gidin
- **rulopos** projesini seçin

## 2. Android Uygulaması Ekleyin (Eğer yoksa)
- Sol menüden **Project Settings** (⚙️) tıklayın
- **Your apps** bölümüne gidin
- **Add app** > **Android** seçin
- **Android package name**: `com.cicekurye.app`
- **App nickname**: ÇiçekKurye
- **Register app** tıklayın

## 3. google-services.json İndirin
- Firebase Console'dan **google-services.json** dosyasını indirin
- İndirdiğiniz dosyayı şu konuma kopyalayın:
  ```
  C:\cicekurye\app\android\app\google-services.json
  ```
- Mevcut dosyanın üzerine yazın

## 4. SHA-1 Fingerprint Ekleyin

### Debug SHA-1 (Test için):
Komut satırında çalıştırın:
```bash
keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```

Çıktıda **SHA1** satırını bulun ve kopyalayın. Örnek:
```
SHA1: A1:B2:C3:D4:E5:F6:G7:H8:I9:J0:K1:L2:M3:N4:O5:P6:Q7:R8:S9:T0
```

### Firebase Console'a Ekleyin:
1. **Project Settings** > **Your apps** > **ÇiçekKurye (Android)**
2. **SHA certificate fingerprints** bölümüne gidin
3. **Add fingerprint** tıklayın
4. SHA-1'i yapıştırın
5. **Save** tıklayın

## 5. Authentication Ayarları
1. Sol menüden **Authentication** tıklayın
2. **Sign-in method** sekmesine gidin
3. **Google** provider'ı etkinleştirin
4. **Project support email** seçin
5. **Save** tıklayın

## 6. Yeni APK Oluşturun
Firebase ayarlarını yaptıktan sonra:
```bash
cd C:\cicekurye\app
npm run build
npx cap sync android
cd android
.\gradlew assembleRelease
```

APK hazır: `android\app\build\outputs\apk\release\app-release.apk`

## 7. Test Edin
- APK'yı telefona yükleyin
- **Google ile Devam Et** butonuna tıklayın
- Google hesabı seçin
- Giriş başarılı olmalı!

## Sorun Giderme

### "Beyaz Ekran" Sorunu
- SHA-1 fingerprint doğru mu kontrol edin
- google-services.json dosyası doğru konumda mı kontrol edin
- Firebase Console'da Android app kayıtlı mı kontrol edin

### "Sign-in Failed" Hatası
- Firebase Console'da Google provider etkin mi kontrol edin
- Package name doğru mu: `com.cicekurye.app`
- İnternet bağlantısı var mı kontrol edin

## Önemli Notlar
- ⚠️ **google-services.json** dosyası olmadan Google Sign-In çalışmaz!
- ⚠️ **SHA-1 fingerprint** olmadan Google Sign-In çalışmaz!
- ✅ Domain gerekmez, APK için sadece SHA-1 yeterli
- ✅ Her APK build'inden sonra aynı SHA-1 kullanılır (debug keystore)
