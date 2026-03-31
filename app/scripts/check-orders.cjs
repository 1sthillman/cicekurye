const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'rulopos'
});

const db = admin.firestore();

async function checkOrders() {
  console.log('🔍 Firebase siparişleri kontrol ediliyor...\n');
  
  try {
    // Tüm pending siparişleri al
    const ordersSnapshot = await db.collection('orders')
      .where('status', '==', 'pending')
      .get();
    
    console.log(`📦 Toplam pending sipariş: ${ordersSnapshot.size}\n`);
    
    const now = new Date();
    let publishedCount = 0;
    let scheduledCount = 0;
    
    ordersSnapshot.forEach(doc => {
      const order = doc.data();
      const publishAt = order.publishAt;
      
      console.log('---');
      console.log(`📋 Sipariş: ${order.orderNumber}`);
      console.log(`   ID: ${doc.id}`);
      console.log(`   Durum: ${order.status}`);
      console.log(`   Kurye: ${order.courierId || 'YOK'}`);
      console.log(`   publishAt type: ${typeof publishAt}`);
      console.log(`   publishAt value: ${publishAt}`);
      console.log(`   publishAt === null: ${publishAt === null}`);
      console.log(`   publishAt === undefined: ${publishAt === undefined}`);
      
      if (!publishAt) {
        console.log(`   ✅ YAYINDA (publishAt yok)`);
        publishedCount++;
      } else {
        const publishDate = publishAt.toDate ? publishAt.toDate() : new Date(publishAt);
        const isPast = publishDate <= now;
        
        console.log(`   ⏰ publishAt: ${publishDate.toLocaleString('tr-TR')}`);
        console.log(`   📅 Şu an: ${now.toLocaleString('tr-TR')}`);
        console.log(`   ${isPast ? '✅ YAYINDA (zaman geçti)' : '⏳ ZAMANLANMIŞ (gelecek)'}`);
        
        if (isPast) {
          publishedCount++;
        } else {
          scheduledCount++;
        }
      }
    });
    
    console.log('\n📊 ÖZET:');
    console.log(`   Yayında: ${publishedCount}`);
    console.log(`   Zamanlanmış: ${scheduledCount}`);
    console.log(`   Toplam: ${ordersSnapshot.size}`);
    
  } catch (error) {
    console.error('❌ Hata:', error);
  }
  
  process.exit(0);
}

checkOrders();
