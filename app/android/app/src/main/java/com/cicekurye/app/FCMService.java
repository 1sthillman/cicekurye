package com.cicekurye.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.Color;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

public class FCMService extends FirebaseMessagingService {
    
    private static final String TAG = "FCMService";
    
    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {
        super.onMessageReceived(remoteMessage);
        
        // Bildirim verilerini al
        Map<String, String> data = remoteMessage.getData();
        String title = remoteMessage.getNotification() != null ? 
            remoteMessage.getNotification().getTitle() : "Çiçek Kurye";
        String body = remoteMessage.getNotification() != null ? 
            remoteMessage.getNotification().getBody() : "";
        
        // Bildirim tipini belirle
        String notificationType = data.get("type");
        String orderId = data.get("orderId");
        String channelId = getChannelId(notificationType);
        
        // Bildirimi göster
        showNotification(title, body, channelId, notificationType, orderId);
    }
    
    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);
        // Token'ı JavaScript'e gönder
        sendTokenToJS(token);
    }
    
    private String getChannelId(String type) {
        if (type == null) return "general_notifications";
        
        switch (type) {
            case "new_order":
            case "order_update":
                return "order_notifications";
            case "new_bid":
            case "bid_accepted":
            case "delivery_update":
                return "delivery_notifications";
            case "urgent":
                return "urgent_notifications";
            default:
                return "general_notifications";
        }
    }
    
    private void showNotification(String title, String body, String channelId, String type, String orderId) {
        NotificationManager notificationManager = 
            (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        
        // Intent oluştur - deep link ile
        Intent intent = new Intent(this, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
        intent.putExtra("notificationType", type);
        intent.putExtra("orderId", orderId);
        
        PendingIntent pendingIntent = PendingIntent.getActivity(
            this, 
            (int) System.currentTimeMillis(), 
            intent,
            PendingIntent.FLAG_ONE_SHOT | PendingIntent.FLAG_IMMUTABLE
        );
        
        // Bildirim sesi
        Uri defaultSoundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        
        // Bildirim oluştur
        NotificationCompat.Builder notificationBuilder = new NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setSound(defaultSoundUri)
            .setContentIntent(pendingIntent)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE);
        
        // Acil bildirimler için ekstra özellikler
        if ("urgent_notifications".equals(channelId)) {
            notificationBuilder
                .setVibrate(new long[]{0, 500, 200, 500})
                .setLights(Color.RED, 3000, 3000)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body));
        }
        
        // Sipariş bildirimleri için ekstra özellikler
        if ("order_notifications".equals(channelId) || "delivery_notifications".equals(channelId)) {
            notificationBuilder
                .setVibrate(new long[]{0, 300, 200, 300})
                .setLights(Color.GREEN, 1000, 1000)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body));
        }
        
        // Bildirimi göster
        int notificationId = orderId != null ? orderId.hashCode() : (int) System.currentTimeMillis();
        notificationManager.notify(notificationId, notificationBuilder.build());
    }
    
    private void sendTokenToJS(String token) {
        // Token'ı broadcast ile gönder
        Intent intent = new Intent("FCM_TOKEN_RECEIVED");
        intent.putExtra("token", token);
        sendBroadcast(intent);
    }
}
