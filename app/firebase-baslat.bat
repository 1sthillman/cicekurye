@echo off
chcp 65001 >nul
echo ========================================
echo 🔥 Firebase Başlatma
echo ========================================
echo.
echo ✅ Config hazır (rulopos)
echo ✅ Storage devre dışı (ücretli)
echo.
echo ⚠️  Firebase Console'da servisleri etkinleştirdin mi?
echo.
echo 1. Authentication ^> Email/Password ^> Enable
echo 2. Firestore Database ^> Create ^> Location: eur3
echo.
echo NOT: Storage etkinleştirilmeyecek (ücretli)
echo.
echo Servisleri etkinleştirdin mi? (E/H)
set /p ready=""

if /i "%ready%"=="E" (
    echo.
    echo ========================================
    echo 📤 Rules ve indexes deploy ediliyor...
    echo ========================================
    echo.
    
    echo [1/2] Firestore rules...
    npx firebase-tools deploy --only firestore:rules --project rulopos
    if %errorlevel% neq 0 (
        echo ⚠️  Firestore rules deploy edilemedi, devam ediliyor...
    ) else (
        echo ✅ Firestore rules başarıyla deploy edildi!
    )
    
    echo.
    echo [2/2] Firestore indexes...
    npx firebase-tools deploy --only firestore:indexes --project rulopos
    if %errorlevel% neq 0 (
        echo ⚠️  Firestore indexes deploy edilemedi, devam ediliyor...
    ) else (
        echo ✅ Firestore indexes başarıyla deploy edildi!
    )
    
    echo.
    echo ========================================
    echo 🌱 Test verileri ekleniyor...
    echo ========================================
    echo.
    
    call npm run seed
    if %errorlevel% neq 0 (
        echo ⚠️  Test verileri eklenemedi. Manuel olarak ekleyebilirsiniz.
        echo.
        echo Hata nedeni: Firebase Authentication'da kullanıcı oluşturma izni olmayabilir.
        echo Çözüm: Firebase Console'da manuel olarak test kullanıcıları oluştur:
        echo   - cicekci@test.com / test123456
        echo   - kurye@test.com / test123456
    ) else (
        echo ✅ Test verileri başarıyla eklendi!
    )
    
    echo.
    echo ========================================
    echo ✅ HAZIR!
    echo ========================================
    echo.
    echo Test Kullanıcıları:
    echo - Çiçekçi: cicekci@test.com / test123456
    echo - Kurye: kurye@test.com / test123456
    echo.
    echo NOT: Resim yükleme base64 ile çalışacak (Storage olmadan)
    echo.
    echo Uygulamayı başlatmak için:
    echo npm run dev
    echo.
) else (
    echo.
    echo ⚠️  Önce Firebase Console'da servisleri etkinleştir:
    echo https://console.firebase.google.com/project/rulopos
    echo.
    echo 1. Authentication: https://console.firebase.google.com/project/rulopos/authentication
    echo 2. Firestore: https://console.firebase.google.com/project/rulopos/firestore
    echo.
    echo Sonra tekrar çalıştır: firebase-baslat.bat
    echo.
)

pause
