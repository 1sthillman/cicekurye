const admin = require('firebase-admin');

// Firebase Admin SDK'yı başlat
if (!admin.apps.length) {
  const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function fixOrderDeliveryFee() {
  try {
    console.log('🔧 Sipariş teslimat ücretleri düzeltiliyor...\n');
    
    // deliveryFee = 0 olan siparişleri bul
    const ordersSnapshot = await db.collection('orders')
      .where('deliveryFee', '==', 0)
      .get();
    
    if (ordersSnapshot.empty) {
      console.log('✅ Düzeltilecek sipariş bulunamadı (tüm siparişlerin deliveryFee değeri var)');
      return;
    }
    
    console.log(`📦 ${ordersSnapshot.size} sipariş düzeltilecek\n`);
    
    const batch = db.batch();
    let count = 0;
    
    ordersSnapshot.forEach(doc => {
      const order = doc.data();
      const maxDeliveryFee = order.maxDeliveryFee || 50;
      
      console.log(`🔧 Düzeltiliyor: ${order.orderNumber || doc.id}`);
      console.log(`   Eski deliveryFee: ₺${order.deliveryFee || 0}`);
      console.log(`   Yeni deliveryFee: ₺${maxDeliveryFee}`);
      console.log(`   maxDeliveryFee: ₺${maxDeliveryFee}`);
      console.log('');
      
      batch.update(doc.ref, {
        deliveryFee: maxDeliveryFee,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      count++;
    });
    
    if (count > 0) {
      await batch.commit();
      console.log(`✅ ${count} sipariş başarıyla düzeltildi!`);
    }
    
  } catch (error) {
    console.error('❌ Hata:', error);
  } finally {
    process.exit(0);
  }
}

fixOrderDeliveryFee();
