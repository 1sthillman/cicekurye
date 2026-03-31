@echo off
echo ========================================
echo Firebase Firestore Indexes Deployment
echo ========================================
echo.

echo Deploying Firestore indexes...
call npx firebase-tools deploy --only firestore:indexes

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo SUCCESS! Indexes deployed
    echo ========================================
) else (
    echo.
    echo ========================================
    echo ERROR! Deployment failed
    echo ========================================
)

pause
