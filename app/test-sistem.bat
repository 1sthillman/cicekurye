@echo off
echo ========================================
echo   CICEKURYE SISTEM TEST ARACLARI
echo ========================================
echo.

:menu
echo Lutfen bir secim yapin:
echo.
echo 1. Siparis Akisi Test Et
echo 2. Eski Teklifleri Temizle
echo 3. Tum Siparisleri Kontrol Et
echo 4. Cikis
echo.

set /p choice="Seciminiz (1-4): "

if "%choice%"=="1" goto test_flow
if "%choice%"=="2" goto cleanup
if "%choice%"=="3" goto check_orders
if "%choice%"=="4" goto end

echo Gecersiz secim! Lutfen 1-4 arasi bir sayi girin.
echo.
goto menu

:test_flow
echo.
echo ========================================
echo   SIPARIS AKISI TEST EDILIYOR...
echo ========================================
echo.
node scripts/test-order-flow.cjs
echo.
pause
goto menu

:cleanup
echo.
echo ========================================
echo   ESKI TEKLIFLER TEMIZLENIYOR...
echo ========================================
echo.
echo UYARI: Bu islem geri alinamaz!
set /p confirm="Devam etmek istiyor musunuz? (E/H): "
if /i "%confirm%"=="E" (
  node scripts/cleanup-old-bids.cjs
) else (
  echo Islem iptal edildi.
)
echo.
pause
goto menu

:check_orders
echo.
echo ========================================
echo   TUM SIPARISLER KONTROL EDILIYOR...
echo ========================================
echo.
node scripts/check-orders.cjs
echo.
pause
goto menu

:end
echo.
echo Cikis yapiliyor...
exit
