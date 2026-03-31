/**
 * Cleanup Old Bids Script
 * 
 * Bu script eski ve gereksiz teklifleri temizler:
 * - 7 günden eski rejected bids
 * - Orphan bids (orderId olmayan veya silinmiş siparişe ait)
 * - Duplicate bids (aynı kurye, aynı sipariş, birden fazla teklif)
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

async function cleanupOldBids() {
  console.log('🧹 ESKİ TEKLİFLER TEMİZLENİYOR...\n');

  try {
    let totalDeleted = 0;

    // 1. 7 günden eski rejected bids'leri sil
    console.log('📅 1. ESKİ REDDEDİLMİŞ TEKLİFLER:');
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    const oldRejectedBids = await db.collection('bids')
      .where('status', '==', 'rejected')
      .where('createdAt', '<', sevenDaysAgo)
      .get();
    
    console.log(`   Bulundu: ${oldRejectedBids.size}`);
    
    if (oldRejectedBids.size > 0) {
      const batch = db.batch();
      oldRejectedBids.forEach(doc => {
        batch.delete(doc.ref);
      });
      await batch.commit();
      totalDeleted += oldRejectedBids.size;
      console.log(`   ✅ ${oldRejectedBids.size} eski rejected bid silindi`);
    } else {
      console.log('   ℹ️  Silinecek eski rejected bid yok');
    }
    console.log('');

    // 2. Orphan bids'leri sil (orderId olmayan veya silinmiş siparişe ait)
    console.log('🔗 2. ORPHAN TEKLİFLER:');
    const allBids = await db.collection('bids').get();
    const orphanBids = [];
    
    for (const bidDoc of allBids.docs) {
      const bid = bidDoc.data();
      
      if (!bid.orderId) {
        orphanBids.push(bidDoc.ref);
        continue;
      }
      
      // Check if order exists
      const orderDoc = await db.collection('orders').doc(bid.orderId).get();
      if (!orderDoc.exists) {
        orphanBids.push(bidDoc.ref);
      }
    }
    
    console.log(`   Bulundu: ${orphanBids.length}`);
    
    if (orphanBids.length > 0) {
      // Delete in batches of 500 (Firestore limit)
      for (let i = 0; i < orphanBids.length; i += 500) {
        const batch = db.batch();
        const batchRefs = orphanBids.slice(i, i + 500);
        batchRefs.forEach(ref => batch.delete(ref));
        await batch.commit();
      }
      totalDeleted += orphanBids.length;
      console.log(`   ✅ ${orphanBids.length} orphan bid silindi`);
    } else {
      console.log('   ℹ️  Silinecek orphan bid yok');
    }
    console.log('');

    // 3. Duplicate bids'leri sil (aynı kurye, aynı sipariş, birden fazla pending teklif)
    console.log('🔄 3. DUPLICATE TEKLİFLER:');
    const pendingBids = await db.collection('bids')
      .where('status', '==', 'pending')
      .get();
    
    const bidsByOrderAndCourier = {};
    
    pendingBids.forEach(doc => {
      const bid = doc.data();
      const key = `${bid.orderId}_${bid.courierId}`;
      
      if (!bidsByOrderAndCourier[key]) {
        bidsByOrderAndCourier[key] = [];
      }
      bidsByOrderAndCourier[key].push({ id: doc.id, createdAt: bid.createdAt, ref: doc.ref });
    });
    
    const duplicateBids = [];
    
    Object.values(bidsByOrderAndCourier).forEach(bids => {
      if (bids.length > 1) {
        // Keep the newest, delete the rest
        bids.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
          return dateB.getTime() - dateA.getTime();
        });
        
        // Add all except the first (newest) to delete list
        duplicateBids.push(...bids.slice(1).map(b => b.ref));
      }
    });
    
    console.log(`   Bulundu: ${duplicateBids.length}`);
    
    if (duplicateBids.length > 0) {
      const batch = db.batch();
      duplicateBids.forEach(ref => batch.delete(ref));
      await batch.commit();
      totalDeleted += duplicateBids.length;
      console.log(`   ✅ ${duplicateBids.length} duplicate bid silindi`);
    } else {
      console.log('   ℹ️  Silinecek duplicate bid yok');
    }
    console.log('');

    // 4. Özet
    console.log('📊 4. TEMİZLİK ÖZETİ:\n');
    console.log(`   Toplam silinen teklif: ${totalDeleted}`);
    
    const remainingBids = await db.collection('bids').get();
    console.log(`   Kalan teklif sayısı: ${remainingBids.size}`);
    
    const statusCounts = {};
    remainingBids.forEach(doc => {
      const bid = doc.data();
      statusCounts[bid.status] = (statusCounts[bid.status] || 0) + 1;
    });
    
    console.log('   Durum dağılımı:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`   - ${status}: ${count}`);
    });
    console.log('');

    console.log('✅ TEMİZLİK TAMAMLANDI!\n');

  } catch (error) {
    console.error('❌ HATA:', error);
    process.exit(1);
  }

  process.exit(0);
}

// Run cleanup
cleanupOldBids();
