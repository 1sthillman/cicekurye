const admin = require('firebase-admin');

// Firebase Admin SDK'yı başlat
if (!admin.apps.length) {
  const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function checkOrderDetails() {
  try {
    console.log('🔍 Sipariş detayları kontrol ediliyor...\n');
    
    // Tüm siparişleri al
    const ordersSnapshot = await db.collection('orders').get();
    
    if (ordersSnapshot.empty) {
      console.log('❌ Hiç sipariş bulunamadı!');
      return;
    }
    
    console.log(`📦 Toplam ${ordersSnapshot.size} sipariş bulundu\n`);
    
    ordersSnapshot.forEach(doc => {
      const order = doc.data();
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`📋 Sipariş ID: ${doc.id}`);
      console.log(`📋 Sipariş No: ${order.orderNumber || 'YOK'}`);
      console.log(`👤 Müşteri: ${order.customerName || 'YOK'}`);
      console.log(`📍 Adres: ${order.deliveryAddress || 'YOK'}`);
      console.log(`💰 Teslimat Ücreti: ₺${order.deliveryFee || 0}`);
      console.log(`💰 Max Teslimat Ücreti: ₺${order.maxDeliveryFee || 0}`);
      console.log(`📊 Durum: ${order.status || 'YOK'}`);
      console.log(`💳 Ödeme Durumu: ${order.paymentStatus || 'YOK'}`);
      console.log(`🏪 Çiçekçi ID: ${order.floweristId || 'YOK'}`);
      console.log(`🚚 Kurye ID: ${order.courierId || 'YOK'}`);
      
      if (order.publishAt) {
        const publishDate = order.publishAt.toDate();
        const now = new Date();
        const isPast = publishDate <= now;
        console.log(`⏰ Yayın Zamanı: ${publishDate.toLocaleString('tr-TR')}`);
        console.log(`⏰ Şu An: ${now.toLocaleString('tr-TR')}`);
        console.log(`⏰ Yayınlandı mı: ${isPast ? '✅ EVET' : '❌ HAYIR (Gelecekte)'}`);
      } else {
        console.log(`⏰ Yayın Zamanı: ✅ Hemen yayınlandı (publishAt yok)`);
      }
      
      console.log(`📅 Oluşturulma: ${order.createdAt ? order.createdAt.toDate().toLocaleString('tr-TR') : 'YOK'}`);
      console.log(`📅 Güncellenme: ${order.updatedAt ? order.updatedAt.toDate().toLocaleString('tr-TR') : 'YOK'}`);
      console.log('');
    });
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Kontrol tamamlandı!');
    
  } catch (error) {
    console.error('❌ Hata:', error);
  } finally {
    process.exit(0);
  }
}

checkOrderDetails();
