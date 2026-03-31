@echo off
echo ========================================
echo Firebase Deployment
echo ========================================
echo.

echo [1/4] Firestore rules deploy ediliyor...
npx firebase-tools deploy --only firestore:rules
if %errorlevel% neq 0 (
    echo HATA: Firestore rules deploy edilemedi!
    pause
    exit /b 1
)
echo Firestore rules basariyla deploy edildi!
echo.

echo [2/4] Firestore indexes deploy ediliyor...
npx firebase-tools deploy --only firestore:indexes
if %errorlevel% neq 0 (
    echo HATA: Firestore indexes deploy edilemedi!
    pause
    exit /b 1
)
echo Firestore indexes basariyla deploy edildi!
echo.

echo [3/4] Storage rules deploy ediliyor...
npx firebase-tools deploy --only storage:rules
if %errorlevel% neq 0 (
    echo HATA: Storage rules deploy edilemedi!
    pause
    exit /b 1
)
echo Storage rules basariyla deploy edildi!
echo.

echo [4/4] Test verileri ekleniyor...
call npm run seed
if %errorlevel% neq 0 (
    echo UYARI: Test verileri eklenemedi. Manuel olarak ekleyebilirsiniz.
)
echo.

echo ========================================
echo Firebase deployment tamamlandi!
echo ========================================
echo.
echo Uygulamayi baslatmak icin:
echo npm run dev
echo.
pause
