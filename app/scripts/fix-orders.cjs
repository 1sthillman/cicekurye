const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'rulopos'
});

const db = admin.firestore();

async function fixOrders() {
  console.log('🔧 Siparişler düzeltiliyor...\n');
  
  try {
    // Tüm pending siparişleri al
    const ordersSnapshot = await db.collection('orders')
      .where('status', '==', 'pending')
      .get();
    
    console.log(`📦 Toplam pending sipariş: ${ordersSnapshot.size}\n`);
    
    const batch = db.batch();
    let fixedCount = 0;
    
    ordersSnapshot.forEach(doc => {
      const order = doc.data();
      
      // publishAt yoksa null olarak ekle (yayında demek)
      if (order.publishAt === undefined) {
        console.log(`✅ ${order.orderNumber} - publishAt: null ekleniyor (yayında)`);
        batch.update(doc.ref, { publishAt: null });
        fixedCount++;
      }
    });
    
    if (fixedCount > 0) {
      await batch.commit();
      console.log(`\n✅ ${fixedCount} sipariş düzeltildi!`);
    } else {
      console.log('\n✅ Tüm siparişler zaten doğru!');
    }
    
  } catch (error) {
    console.error('❌ Hata:', error);
  }
  
  process.exit(0);
}

fixOrders();
