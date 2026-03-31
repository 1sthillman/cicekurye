# ✅ Android APK - TAM İZİNLER VE ARKA PLAN SERVİSİ

## 📱 Yeni APK Bilgileri

**Dosya:** `cicek-kurye-v1.0.1-full.apk`
**Konum:** `C:\cicekurye\app\cicek-kurye-v1.0.1-full.apk`
**Versiyon:** 1.0.1 (Full Permissions)
**Package ID:** com.cicekurye.app

## 🚀 YENİ ÖZELLİKLER

### 1. Otomatik İzin İsteme Sistemi ✅
- Uygulama açıldığında 2 saniye sonra temel izinler istenir
- 3 saniye sonra arka plan konum izni istenir
- 5 saniye sonra batarya optimizasyonu kapatma istenir
- Uygulama ön plana geldiğinde eksik izinler tekrar istenir

### 2. Arka Plan Konum Servisi ✅
- `LocationService.java` - Foreground service olarak çalışır
- Her 10 saniyede bir konum günceller
- Bildirim gösterir: "Teslimat sırasında konumunuz takip ediliyor"
- Uygulama kapatılsa bile çalışmaya devam eder
- Cihaz yeniden başlatıldığında otomatik başlar

### 3. Bildirim Kanalları ✅
5 farklı bildirim kanalı oluşturuldu:

1. **Konum Takibi** (IMPORTANCE_LOW)
   - Arka plan servisi bildirimi
   - Titreşim yok, sessiz

2. **Sipariş Bildirimleri** (IMPORTANCE_HIGH)
   - Yeni siparişler
   - Titreşim + LED + Badge

3. **Teslimat Bildirimleri** (IMPORTANCE_HIGH)
   - Teslimat güncellemeleri
   - Titreşim + LED + Badge

4. **Genel Bildirimler** (IMPORTANCE_DEFAULT)
   - Genel uygulama bildirimleri
   - Badge gösterir

5. **Acil Bildirimler** (IMPORTANCE_HIGH)
   - Acil ve önemli bildirimler
   - Rahatsız Etme modunu bypass eder
   - Titreşim + LED + Badge

### 4. İzin Yönetim Sistemi ✅
`PermissionManager.java` sınıfı:
- `requestAllPermissions()` - Tüm temel izinleri iste
- `requestBackgroundLocation()` - Arka plan konum izni (açıklama ile)
- `requestNotificationPermission()` - Bildirim izni (Android 13+)
- `requestBatteryOptimization()` - Batarya optimizasyonu kapatma
- `hasAllPermissions()` - Tüm izinleri kontrol et
- `hasBackgroundLocation()` - Arka plan konum iznini kontrol et

### 5. Boot Receiver ✅
`BootReceiver.java`:
- Cihaz açıldığında otomatik çalışır
- Konum servisini başlatır
- BOOT_COMPLETED ve QUICKBOOT_POWERON dinler

### 6. Capacitor Plugin ✅
`LocationServicePlugin.java`:
- JavaScript'ten servis kontrolü
- `startLocationService()` - Servisi başlat
- `stopLocationService()` - Servisi durdur
- `checkPermissions()` - İzinleri kontrol et
- `requestPermissions()` - İzinleri iste
- `requestBackgroundLocation()` - Arka plan izni iste
- `requestBatteryOptimization()` - Batarya optimizasyonu

## 📋 TÜM İZİNLER

### Kritik İzinler
```xml
<!-- Konum - En Önemli -->
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_LOCATION" />

<!-- Bildirimler -->
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
<uses-permission android:name="android.permission.USE_EXACT_ALARM" />

<!-- Kamera & Medya -->
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />

<!-- Network -->
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />

<!-- Diğer -->
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />
```

## 🎯 KULLANIM SENARYOSU

### İlk Açılış
1. Uygulama açılır
2. 2 saniye sonra izin popup'ları gelir:
   - Konum izni (İzin ver)
   - Kamera izni (İzin ver)
   - Bildirim izni (İzin ver - Android 13+)
   - Depolama izni (İzin ver)

3. 3 saniye sonra arka plan konum popup'ı:
   - "Her zaman izin ver" seçeneğini seç
   - Açıklama: "Teslimat sırasında konumunuzu takip edebilmek için"

4. 5 saniye sonra batarya optimizasyonu:
   - "Ayarlar" butonuna tıkla
   - "İzin ver" veya "Optimize etme" seç

### Teslimat Sırasında
1. Kurye teslimatı kabul eder
2. JavaScript'ten `LocationServicePlugin.startLocationService()` çağrılır
3. Foreground service başlar
4. Bildirim gösterilir: "Teslimat sırasında konumunuz takip ediliyor"
5. Her 10 saniyede bir konum güncellenir
6. Uygulama kapatılsa bile servis çalışır
7. Teslimat bitince `stopLocationService()` çağrılır

### Cihaz Yeniden Başlatma
1. Cihaz açılır
2. `BootReceiver` tetiklenir
3. Eğer aktif teslimat varsa servis otomatik başlar

## 📱 JavaScript Kullanımı

```typescript
// Servisi başlat
await Capacitor.Plugins.LocationServicePlugin.startLocationService();

// Servisi durdur
await Capacitor.Plugins.LocationServicePlugin.stopLocationService();

// İzinleri kontrol et
const { hasAllPermissions, hasBackgroundLocation } = 
  await Capacitor.Plugins.LocationServicePlugin.checkPermissions();

// İzinleri iste
await Capacitor.Plugins.LocationServicePlugin.requestPermissions();

// Arka plan konum izni iste
await Capacitor.Plugins.LocationServicePlugin.requestBackgroundLocation();

// Batarya optimizasyonu iste
await Capacitor.Plugins.LocationServicePlugin.requestBatteryOptimization();
```

## 🔧 Teknik Detaylar

- **Foreground Service:** Arka planda çalışır, bildirim gösterir
- **Location Updates:** 10 saniye interval, 5 saniye min, 15 saniye max delay
- **Priority:** HIGH_ACCURACY (GPS kullanır)
- **Notification Channel:** IMPORTANCE_LOW (sessiz, titreşimsiz)
- **Service Type:** START_STICKY (kapanırsa yeniden başlar)
- **Boot Receiver:** Cihaz açılışında otomatik başlar

## ⚠️ ÖNEMLİ NOTLAR

1. **"Her zaman izin ver" seçeneği kritik!**
   - Sadece "Uygulama kullanımda" yeterli değil
   - Arka planda çalışması için "Her zaman" gerekli

2. **Batarya optimizasyonu kapatılmalı!**
   - Aksi halde Android servisi öldürebilir
   - Ayarlar > Batarya > Batarya optimizasyonu > Çiçek Kurye > İzin ver

3. **Bildirim kanalları önemli!**
   - Kullanıcı bildirim kanallarını kapatabilir
   - Ayarlar > Bildirimler > Çiçek Kurye

4. **Google Play Services gerekli!**
   - FusedLocationProviderClient kullanıyor
   - Cihazda Google Play Services olmalı

## 🎉 SONUÇ

Bu APK artık tam teşekküllü bir native Android uygulaması gibi çalışıyor:
- ✅ Arka planda konum takibi
- ✅ Otomatik izin isteme
- ✅ Bildirim kanalları
- ✅ Foreground service
- ✅ Boot receiver
- ✅ Batarya optimizasyonu kontrolü
- ✅ JavaScript bridge

Tüm izinler ve servisler profesyonel bir şekilde yapılandırıldı!
