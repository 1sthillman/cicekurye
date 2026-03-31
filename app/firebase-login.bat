@echo off
echo ========================================
echo Firebase Login
echo ========================================
echo.
echo Firebase Console'da proje olusturmak icin:
echo https://console.firebase.google.com/
echo.
echo Proje olusturduktan sonra bu komutu calistirin:
echo.
npx firebase-tools login
echo.
echo Login basarili!
echo.
echo Simdi rules ve indexes'leri deploy edin:
echo npx firebase-tools deploy --only firestore:rules
echo npx firebase-tools deploy --only firestore:indexes
echo npx firebase-tools deploy --only storage:rules
echo.
pause
