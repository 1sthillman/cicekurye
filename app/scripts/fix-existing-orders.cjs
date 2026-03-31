const admin = require('firebase-admin');
const path = require('path');

// Firebase Admin SDK'yı başlat
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function fixExistingOrders() {
  console.log('🔧 Mevcut siparişleri düzeltiliyor...\n');
  
  try {
    // Tüm pending siparişleri al
    const ordersSnapshot = await db.collection('orders')
      .where('status', '==', 'pending')
      .get();
    
    console.log(`📦 Toplam ${ordersSnapshot.size} pending sipariş bulundu\n`);
    
    let fixedCount = 0;
    let alreadyOkCount = 0;
    
    for (const doc of ordersSnapshot.docs) {
      const order = doc.data();
      const orderId = doc.id;
      
      console.log(`\n📋 Sipariş: ${order.orderNumber || orderId}`);
      console.log(`   deliveryFee: ₺${order.deliveryFee || 0}`);
      console.log(`   maxDeliveryFee: ₺${order.maxDeliveryFee || 0}`);
      
      // Eğer deliveryFee 0 veya undefined ama maxDeliveryFee varsa düzelt
      if ((!order.deliveryFee || order.deliveryFee === 0) && order.maxDeliveryFee && order.maxDeliveryFee > 0) {
        console.log(`   ⚠️  deliveryFee 0, düzeltiliyor...`);
        
        await db.collection('orders').doc(orderId).update({
          deliveryFee: order.maxDeliveryFee,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        console.log(`   ✅ Düzeltildi: deliveryFee = ₺${order.maxDeliveryFee}`);
        fixedCount++;
      } else if (order.deliveryFee && order.deliveryFee > 0) {
        console.log(`   ✅ Zaten doğru`);
        alreadyOkCount++;
      } else {
        console.log(`   ⚠️  maxDeliveryFee de yok, atlanıyor`);
      }
    }
    
    console.log('\n' + '='.repeat(50));
    console.log('📊 ÖZET:');
    console.log(`   Toplam sipariş: ${ordersSnapshot.size}`);
    console.log(`   Düzeltilen: ${fixedCount}`);
    console.log(`   Zaten doğru: ${alreadyOkCount}`);
    console.log(`   Atlanan: ${ordersSnapshot.size - fixedCount - alreadyOkCount}`);
    console.log('='.repeat(50));
    
    if (fixedCount > 0) {
      console.log('\n✅ Siparişler başarıyla düzeltildi!');
      console.log('🔄 Uygulamayı yenileyin ve tekrar kontrol edin.');
    } else {
      console.log('\n✅ Tüm siparişler zaten doğru durumda!');
    }
    
  } catch (error) {
    console.error('❌ Hata:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Scripti çalıştır
fixExistingOrders();
