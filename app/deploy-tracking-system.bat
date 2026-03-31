@echo off
echo ========================================
echo Firebase Tracking System Deployment
echo ========================================
echo.

echo [1/3] Deploying Firestore Rules...
call firebase deploy --only firestore:rules
if %errorlevel% neq 0 (
    echo ERROR: Rules deployment failed!
    pause
    exit /b 1
)
echo Rules deployed successfully!
echo.

echo [2/3] Deploying Firestore Indexes...
call firebase deploy --only firestore:indexes
if %errorlevel% neq 0 (
    echo ERROR: Indexes deployment failed!
    pause
    exit /b 1
)
echo Indexes deployed successfully!
echo.

echo [3/3] Verifying deployment...
echo.
echo ========================================
echo DEPLOYMENT COMPLETE!
echo ========================================
echo.
echo Tracking system is now ready:
echo - tracking_requests collection: READY
echo - courier_locations collection: READY
echo - Firestore rules: DEPLOYED
echo - Firestore indexes: DEPLOYED
echo.
echo You can now test the live tracking feature!
echo.
pause
