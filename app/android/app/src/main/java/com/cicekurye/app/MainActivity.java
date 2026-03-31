package com.cicekurye.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        // Custom plugin'i kaydet
        registerPlugin(LocationServicePlugin.class);
        
        // Bildirim kanallarını oluştur
        createNotificationChannels();
        
        // İzinleri iste (2 saniye sonra)
        new Handler().postDelayed(() -> {
            requestPermissions();
        }, 2000);
    }
    
    private void createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = getSystemService(NotificationManager.class);
            
            // Konum Takibi Kanalı
            NotificationChannel locationChannel = new NotificationChannel(
                "location_service_channel",
                "Konum Takibi",
                NotificationManager.IMPORTANCE_LOW
            );
            locationChannel.setDescription("Teslimat sırasında konumunuz takip ediliyor");
            locationChannel.setShowBadge(false);
            locationChannel.enableVibration(false);
            manager.createNotificationChannel(locationChannel);
            
            // Sipariş Bildirimleri Kanalı
            NotificationChannel orderChannel = new NotificationChannel(
                "order_notifications",
                "Sipariş Bildirimleri",
                NotificationManager.IMPORTANCE_HIGH
            );
            orderChannel.setDescription("Yeni siparişler ve güncellemeler");
            orderChannel.setShowBadge(true);
            orderChannel.enableVibration(true);
            orderChannel.enableLights(true);
            manager.createNotificationChannel(orderChannel);
            
            // Teslimat Bildirimleri Kanalı
            NotificationChannel deliveryChannel = new NotificationChannel(
                "delivery_notifications",
                "Teslimat Bildirimleri",
                NotificationManager.IMPORTANCE_HIGH
            );
            deliveryChannel.setDescription("Teslimat durumu güncellemeleri");
            deliveryChannel.setShowBadge(true);
            deliveryChannel.enableVibration(true);
            deliveryChannel.enableLights(true);
            manager.createNotificationChannel(deliveryChannel);
            
            // Genel Bildirimler Kanalı
            NotificationChannel generalChannel = new NotificationChannel(
                "general_notifications",
                "Genel Bildirimler",
                NotificationManager.IMPORTANCE_DEFAULT
            );
            generalChannel.setDescription("Genel uygulama bildirimleri");
            generalChannel.setShowBadge(true);
            manager.createNotificationChannel(generalChannel);
            
            // Acil Bildirimler Kanalı
            NotificationChannel urgentChannel = new NotificationChannel(
                "urgent_notifications",
                "Acil Bildirimler",
                NotificationManager.IMPORTANCE_HIGH
            );
            urgentChannel.setDescription("Acil ve önemli bildirimler");
            urgentChannel.setShowBadge(true);
            urgentChannel.enableVibration(true);
            urgentChannel.enableLights(true);
            urgentChannel.setBypassDnd(true);
            manager.createNotificationChannel(urgentChannel);
        }
    }
    
    private void requestPermissions() {
        // Temel izinleri iste
        PermissionManager.requestAllPermissions(this);
        
        // 3 saniye sonra arka plan konum izni iste
        new Handler().postDelayed(() -> {
            if (PermissionManager.hasAllPermissions(this)) {
                PermissionManager.requestBackgroundLocation(this);
            }
        }, 3000);
        
        // Pil optimizasyonu popup'ı kaldırıldı - kullanıcı rahatsız olmasın
    }
    
    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        
        // İzinler verildikten sonra arka plan konum izni iste
        if (requestCode == 1000) {
            new Handler().postDelayed(() -> {
                if (PermissionManager.hasAllPermissions(this) && 
                    !PermissionManager.hasBackgroundLocation(this)) {
                    PermissionManager.requestBackgroundLocation(this);
                }
            }, 1000);
        }
    }
    
    @Override
    public void onResume() {
        super.onResume();
        
        // Uygulama ön plana geldiğinde izinleri kontrol et
        if (!PermissionManager.hasAllPermissions(this)) {
            new Handler().postDelayed(() -> {
                PermissionManager.requestAllPermissions(this);
            }, 1000);
        }
    }
}
