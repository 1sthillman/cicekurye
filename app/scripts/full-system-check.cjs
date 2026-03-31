const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'rulopos'
});

const db = admin.firestore();

async function fullSystemCheck() {
  console.log('🔍 SİSTEM KAPSAMLI KONTROLÜ\n');
  console.log('=' .repeat(60));
  
  try {
    // 1. USERS KONTROLÜ
    console.log('\n📊 1. KULLANICILAR');
    console.log('-'.repeat(60));
    const usersSnapshot = await db.collection('users').get();
    console.log(`Toplam kullanıcı: ${usersSnapshot.size}`);
    
    let floweristCount = 0;
    let courierCount = 0;
    
    usersSnapshot.forEach(doc => {
      const user = doc.data();
      if (user.role === 'flowerist') floweristCount++;
      if (user.role === 'courier') courierCount++;
    });
    
    console.log(`  - Çiçekçi: ${floweristCount}`);
    console.log(`  - Kurye: ${courierCount}`);
    
    // 2. ORDERS KONTROLÜ
    console.log('\n📦 2. SİPARİŞLER');
    console.log('-'.repeat(60));
    const ordersSnapshot = await db.collection('orders').get();
    console.log(`Toplam sipariş: ${ordersSnapshot.size}`);
    
    const statusCounts = {};
    let withPublishAt = 0;
    let withoutPublishAt = 0;
    let scheduledFuture = 0;
    let scheduledPast = 0;
    
    const now = new Date();
    
    ordersSnapshot.forEach(doc => {
      const order = doc.data();
      const status = order.status || 'unknown';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
      
      if (order.publishAt === null || order.publishAt === undefined) {
        withoutPublishAt++;
      } else {
        withPublishAt++;
        const publishDate = order.publishAt.toDate ? order.publishAt.toDate() : new Date(order.publishAt);
        if (publishDate > now) {
          scheduledFuture++;
        } else {
          scheduledPast++;
        }
      }
    });
    
    console.log('\nDurumlara göre:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`  - ${status}: ${count}`);
    });
    
    console.log('\nYayın durumuna göre:');
    console.log(`  - Yayında (publishAt null): ${withoutPublishAt}`);
    console.log(`  - Zamanlanmış (gelecek): ${scheduledFuture}`);
    console.log(`  - Zamanlanmış (geçmiş): ${scheduledPast}`);
    
    // 3. BIDS KONTROLÜ
    console.log('\n💰 3. TEKLİFLER');
    console.log('-'.repeat(60));
    const bidsSnapshot = await db.collection('bids').get();
    console.log(`Toplam teklif: ${bidsSnapshot.size}`);
    
    let acceptedBids = 0;
    let pendingBids = 0;
    let rejectedBids = 0;
    
    bidsSnapshot.forEach(doc => {
      const bid = doc.data();
      if (bid.status === 'accepted') acceptedBids++;
      else if (bid.status === 'rejected') rejectedBids++;
      else pendingBids++;
    });
    
    console.log(`  - Kabul edildi: ${acceptedBids}`);
    console.log(`  - Bekliyor: ${pendingBids}`);
    console.log(`  - Reddedildi: ${rejectedBids}`);
    
    // 4. DETAYLI SİPARİŞ ANALİZİ
    console.log('\n🔍 4. DETAYLI SİPARİŞ ANALİZİ');
    console.log('-'.repeat(60));
    
    const pendingOrders = await db.collection('orders')
      .where('status', '==', 'pending')
      .get();
    
    console.log(`\nPending siparişler: ${pendingOrders.size}`);
    
    pendingOrders.forEach(doc => {
      const order = doc.data();
      console.log(`\n  📋 ${order.orderNumber}`);
      console.log(`     ID: ${doc.id}`);
      console.log(`     Çiçekçi: ${order.floweristName || 'N/A'}`);
      console.log(`     Müşteri: ${order.customerName || 'N/A'}`);
      console.log(`     Kurye: ${order.courierId ? 'ATANDI' : 'YOK'}`);
      console.log(`     Maks Ücret: ${order.maxDeliveryFee || 0} TL`);
      
      if (order.publishAt === null || order.publishAt === undefined) {
        console.log(`     ✅ YAYINDA (kuryeler görebilir)`);
      } else {
        const publishDate = order.publishAt.toDate ? order.publishAt.toDate() : new Date(order.publishAt);
        const isPast = publishDate <= now;
        console.log(`     ⏰ publishAt: ${publishDate.toLocaleString('tr-TR')}`);
        console.log(`     ${isPast ? '✅ YAYINDA (zaman geçti)' : '⏳ GİZLİ (gelecek tarih)'}`);
      }
      
      console.log(`     Ürün sayısı: ${order.items?.length || 0}`);
      console.log(`     Oluşturma: ${order.createdAt?.toDate?.()?.toLocaleString('tr-TR') || 'N/A'}`);
    });
    
    // 5. KURYE GÖRÜNÜRLÜĞÜ KONTROLÜ
    console.log('\n\n👁️ 5. KURYE GÖRÜNÜRLÜĞÜ');
    console.log('-'.repeat(60));
    
    let visibleToCouriers = 0;
    let hiddenFromCouriers = 0;
    
    pendingOrders.forEach(doc => {
      const order = doc.data();
      
      // Kurye atanmışsa zaten görünmez
      if (order.courierId) {
        hiddenFromCouriers++;
        return;
      }
      
      // publishAt kontrolü
      if (!order.publishAt) {
        visibleToCouriers++;
      } else {
        const publishDate = order.publishAt.toDate ? order.publishAt.toDate() : new Date(order.publishAt);
        if (publishDate <= now) {
          visibleToCouriers++;
        } else {
          hiddenFromCouriers++;
        }
      }
    });
    
    console.log(`Kuryeler için görünür: ${visibleToCouriers}`);
    console.log(`Kuryelerden gizli: ${hiddenFromCouriers}`);
    
    // 6. SİSTEM SAĞLIĞI
    console.log('\n\n💚 6. SİSTEM SAĞLIĞI');
    console.log('-'.repeat(60));
    
    const issues = [];
    
    // Kurye atanmamış ama yayında olan siparişler
    if (visibleToCouriers > 0) {
      console.log(`✅ ${visibleToCouriers} sipariş kuryeler tarafından görülebilir`);
    } else {
      issues.push('⚠️ Kuryeler için görünür sipariş yok');
    }
    
    // Zamanlanmış siparişler
    if (scheduledFuture > 0) {
      console.log(`✅ ${scheduledFuture} sipariş zamanlanmış (gelecek)`);
    }
    
    // Geçmiş zamanlanmış siparişler (otomatik yayınlanmalı)
    if (scheduledPast > 0) {
      issues.push(`⚠️ ${scheduledPast} sipariş zamanı geçmiş ama hala publishAt var (otomatik yayınlanmalı)`);
    }
    
    console.log('\n' + '='.repeat(60));
    if (issues.length === 0) {
      console.log('✅ SİSTEM SAĞLIKLI - Sorun tespit edilmedi');
    } else {
      console.log('⚠️ TESPİT EDİLEN SORUNLAR:');
      issues.forEach(issue => console.log(`   ${issue}`));
    }
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n❌ HATA:', error);
  }
  
  process.exit(0);
}

fullSystemCheck();
