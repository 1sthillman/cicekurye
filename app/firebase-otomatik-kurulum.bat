@echo off
chcp 65001 >nul
echo ========================================
echo 🔥 Firebase Otomatik Kurulum
echo ========================================
echo.
echo ✅ Firebase CLI hazır
echo ✅ Login başarılı (minifinise@gmail.com)
echo.
echo ⚠️  ŞİMDİ YAPILMASI GEREKEN:
echo.
echo 1. Firebase Console'a git:
echo    https://console.firebase.google.com/
echo.
echo 2. "Add project" butonuna tıkla
echo.
echo 3. Proje bilgilerini gir:
echo    - Project name: cicek (veya istediğin isim)
echo    - Google Analytics: Enable
echo    - Create project
echo.
echo 4. Web uygulaması ekle:
echo    - ^<^/^> (Web) ikonuna tıkla
echo    - App nickname: ÇiçekKurye Web
echo    - Firebase Hosting: İşaretle
echo    - Register app
echo.
echo 5. Firebase Config'i KOPYALA ve bu pencereye yapıştır
echo.
echo ========================================
echo.
set /p apiKey="VITE_FIREBASE_API_KEY: "
set /p authDomain="VITE_FIREBASE_AUTH_DOMAIN: "
set /p projectId="VITE_FIREBASE_PROJECT_ID: "
set /p storageBucket="VITE_FIREBASE_STORAGE_BUCKET: "
set /p messagingSenderId="VITE_FIREBASE_MESSAGING_SENDER_ID: "
set /p appId="VITE_FIREBASE_APP_ID: "

echo.
echo ========================================
echo 📝 .env dosyası oluşturuluyor...
echo ========================================
echo.

(
echo VITE_FIREBASE_API_KEY=%apiKey%
echo VITE_FIREBASE_AUTH_DOMAIN=%authDomain%
echo VITE_FIREBASE_PROJECT_ID=%projectId%
echo VITE_FIREBASE_STORAGE_BUCKET=%storageBucket%
echo VITE_FIREBASE_MESSAGING_SENDER_ID=%messagingSenderId%
echo VITE_FIREBASE_APP_ID=%appId%
) > .env

echo ✅ .env dosyası oluşturuldu!
echo.

echo ========================================
echo 🔧 Firebase projesi yapılandırılıyor...
echo ========================================
echo.

echo Proje ID: %projectId%
npx firebase-tools use %projectId%

echo.
echo ========================================
echo 🚀 Servisleri etkinleştir (Firebase Console'da):
echo ========================================
echo.
echo 1. Authentication ^> Email/Password ^> Enable
echo 2. Firestore Database ^> Create ^> Location: eur3
echo 3. Storage ^> Get started ^> Location: eur3
echo.
echo Servisleri etkinleştirdin mi? (E/H)
set /p servicesReady=""

if /i "%servicesReady%"=="E" (
    echo.
    echo ========================================
    echo 📤 Rules ve indexes deploy ediliyor...
    echo ========================================
    echo.
    
    echo [1/3] Firestore rules...
    npx firebase-tools deploy --only firestore:rules
    
    echo [2/3] Firestore indexes...
    npx firebase-tools deploy --only firestore:indexes
    
    echo [3/3] Storage rules...
    npx firebase-tools deploy --only storage:rules
    
    echo.
    echo ========================================
    echo 🌱 Test verileri ekleniyor...
    echo ========================================
    echo.
    
    call npm run seed
    
    echo.
    echo ========================================
    echo ✅ KURULUM TAMAMLANDI!
    echo ========================================
    echo.
    echo Test Kullanıcıları:
    echo - Çiçekçi: cicekci@test.com / test123456
    echo - Kurye: kurye@test.com / test123456
    echo.
    echo Uygulamayı başlatmak için:
    echo npm run dev
    echo.
) else (
    echo.
    echo ⚠️  Servisleri etkinleştirdikten sonra tekrar çalıştır:
    echo firebase-otomatik-kurulum.bat
    echo.
)

pause
