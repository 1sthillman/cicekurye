@echo off
echo ========================================
echo Firebase Firestore Rules Deployment
echo ========================================
echo.

echo Deploying Firestore security rules...
call npx firebase-tools deploy --only firestore:rules

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo ✅ Firestore rules deployed successfully!
    echo ========================================
) else (
    echo.
    echo ========================================
    echo ❌ Deployment failed!
    echo ========================================
)

pause
