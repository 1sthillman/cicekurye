/**
 * Test Order Flow - Pending Payment Verification
 * 
 * Bu script siparişlerin pending_payment durumuna geçişini test eder
 */

const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function testOrderFlow() {
  console.log('🧪 SİPARİŞ AKIŞI TEST EDİLİYOR...\n');

  try {
    // 1. Tüm siparişleri kontrol et
    console.log('📊 1. TÜM SİPARİŞLER:');
    const ordersSnapshot = await db.collection('orders').get();
    console.log(`   Toplam sipariş: ${ordersSnapshot.size}`);
    
    const statusCounts = {};
    ordersSnapshot.forEach(doc => {
      const order = doc.data();
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
    });
    
    console.log('   Durum dağılımı:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`   - ${status}: ${count}`);
    });
    console.log('');

    // 2. Pending_payment siparişleri kontrol et
    console.log('💳 2. PENDING_PAYMENT SİPARİŞLER:');
    const pendingPaymentSnapshot = await db.collection('orders')
      .where('status', '==', 'pending_payment')
      .get();
    
    console.log(`   Toplam: ${pendingPaymentSnapshot.size}`);
    
    if (pendingPaymentSnapshot.size > 0) {
      console.log('   Detaylar:');
      pendingPaymentSnapshot.forEach(doc => {
        const order = doc.data();
        console.log(`   - ${order.orderNumber}`);
        console.log(`     Çiçekçi: ${order.floweristName}`);
        console.log(`     Kurye: ${order.courierName || 'Atanmadı'}`);
        console.log(`     Ücret: ₺${order.deliveryFee}`);
      });
    } else {
      console.log('   ⚠️  Pending_payment durumunda sipariş yok!');
      console.log('   Bu normal olabilir - henüz kurye kabul etmemiş olabilir.');
    }
    console.log('');

    // 3. Pending siparişleri kontrol et (kurye kabul edebilir)
    console.log('⏳ 3. PENDING SİPARİŞLER (Kurye kabul edebilir):');
    const pendingSnapshot = await db.collection('orders')
      .where('status', '==', 'pending')
      .get();
    
    console.log(`   Toplam: ${pendingSnapshot.size}`);
    
    if (pendingSnapshot.size > 0) {
      console.log('   Detaylar:');
      pendingSnapshot.forEach(doc => {
        const order = doc.data();
        console.log(`   - ${order.orderNumber}`);
        console.log(`     Çiçekçi: ${order.floweristName}`);
        console.log(`     Maks. Ücret: ₺${order.maxDeliveryFee || order.deliveryFee}`);
        console.log(`     Kurye: ${order.courierId ? 'Atandı' : 'Bekliyor'}`);
      });
    }
    console.log('');

    // 4. Teklifleri kontrol et
    console.log('💼 4. TEKLİFLER:');
    const bidsSnapshot = await db.collection('bids').get();
    console.log(`   Toplam teklif: ${bidsSnapshot.size}`);
    
    const bidStatusCounts = {};
    const bidsByOrder = {};
    
    bidsSnapshot.forEach(doc => {
      const bid = doc.data();
      bidStatusCounts[bid.status] = (bidStatusCounts[bid.status] || 0) + 1;
      
      if (!bidsByOrder[bid.orderId]) {
        bidsByOrder[bid.orderId] = [];
      }
      bidsByOrder[bid.orderId].push(bid);
    });
    
    console.log('   Durum dağılımı:');
    Object.entries(bidStatusCounts).forEach(([status, count]) => {
      console.log(`   - ${status}: ${count}`);
    });
    console.log('');

    // 5. Sipariş başına teklif sayısı
    console.log('📈 5. SİPARİŞ BAŞINA TEKLİF SAYISI:');
    const orderBidCounts = Object.entries(bidsByOrder)
      .map(([orderId, bids]) => ({ orderId, count: bids.length }))
      .sort((a, b) => b.count - a.count);
    
    if (orderBidCounts.length > 0) {
      console.log('   En çok teklif alan siparişler:');
      orderBidCounts.slice(0, 5).forEach(({ orderId, count }) => {
        console.log(`   - ${orderId}: ${count} teklif`);
      });
    }
    console.log('');

    // 6. Test önerileri
    console.log('🎯 6. TEST ÖNERİLERİ:\n');
    
    if (pendingSnapshot.size > 0) {
      console.log('   ✅ Pending siparişler var - kurye kabul edebilir');
      console.log('   📝 Test adımları:');
      console.log('      1. Kurye olarak giriş yap');
      console.log('      2. Müsait siparişlerden birini kabul et');
      console.log('      3. Çiçekçi olarak giriş yap');
      console.log('      4. "Ödeme Bekliyor" sekmesine git');
      console.log('      5. Sipariş görünmeli ve ödeme modalı açılmalı');
    } else {
      console.log('   ⚠️  Pending sipariş yok - önce sipariş oluştur');
      console.log('   📝 Test adımları:');
      console.log('      1. Çiçekçi olarak giriş yap');
      console.log('      2. Yeni sipariş oluştur');
      console.log('      3. Kurye olarak giriş yap');
      console.log('      4. Siparişi kabul et');
      console.log('      5. Çiçekçi olarak "Ödeme Bekliyor" sekmesini kontrol et');
    }
    console.log('');

    // 7. Veri temizliği önerileri
    console.log('🧹 7. VERİ TEMİZLİĞİ ÖNERİLERİ:\n');
    
    const rejectedBids = bidsSnapshot.docs.filter(doc => doc.data().status === 'rejected');
    if (rejectedBids.length > 0) {
      console.log(`   ⚠️  ${rejectedBids.length} reddedilmiş teklif var`);
      console.log('   Önerilen temizlik:');
      console.log('   - 7 günden eski rejected bids\'leri sil');
      console.log('   - Orphan bids\'leri (orderId olmayan) sil');
    }
    
    const cancelledOrders = ordersSnapshot.docs.filter(doc => doc.data().status === 'cancelled');
    if (cancelledOrders.length > 0) {
      console.log(`   ℹ️  ${cancelledOrders.length} iptal edilmiş sipariş var`);
      console.log('   Bu normal - arşiv amaçlı tutulabilir');
    }
    console.log('');

    console.log('✅ TEST TAMAMLANDI!\n');

  } catch (error) {
    console.error('❌ HATA:', error);
    process.exit(1);
  }

  process.exit(0);
}

// Run test
testOrderFlow();
