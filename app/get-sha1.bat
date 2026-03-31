@echo off
echo ========================================
echo CICEKURYE APK - SHA-1 FINGERPRINT
echo ========================================
echo.
echo Debug SHA-1 (Test icin):
echo ----------------------------------------
keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android | findstr "SHA1"
echo.
echo.
echo ========================================
echo BU SHA-1'i FIREBASE CONSOLE'a EKLEYIN!
echo ========================================
echo.
echo 1. https://console.firebase.google.com
echo 2. rulopos projesini sec
echo 3. Project Settings (ayarlar simgesi)
echo 4. Your apps bolumu
echo 5. Android app (com.cicekurye.app)
echo 6. SHA certificate fingerprints
echo 7. Add fingerprint
echo 8. Yukaridaki SHA1'i yapistir
echo.
pause
