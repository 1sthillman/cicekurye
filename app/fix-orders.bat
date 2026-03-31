@echo off
echo ========================================
echo   SIPARIS DUZELTME SCRIPTI
echo ========================================
echo.
echo Mevcut siparisler duzeltiliyor...
echo deliveryFee = 0 olanlar maxDeliveryFee'ye esitlenecek
echo.
pause

node scripts/fix-existing-orders.cjs

echo.
echo ========================================
echo   TAMAMLANDI
echo ========================================
echo.
echo Uygulamayi yenileyin (F5) ve tekrar kontrol edin.
echo.
pause
