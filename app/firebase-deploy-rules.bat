@echo off
echo ========================================
echo Firebase Rules ve Indexes Deploy
echo ========================================
echo.

echo [1/2] Firestore rules deploy ediliyor...
npx firebase-tools deploy --only firestore:rules
if %errorlevel% neq 0 (
    echo HATA: Firestore rules deploy edilemedi!
    pause
    exit /b 1
)
echo Firestore rules basariyla deploy edildi!
echo.

echo [2/2] Firestore indexes deploy ediliyor...
npx firebase-tools deploy --only firestore:indexes
if %errorlevel% neq 0 (
    echo HATA: Firestore indexes deploy edilemedi!
    pause
    exit /b 1
)
echo Firestore indexes basariyla deploy edildi!
echo.

echo ========================================
echo Firebase deployment tamamlandi!
echo ========================================
echo.
echo Uygulamayi baslatmak icin:
echo npm run dev
echo.
pause
