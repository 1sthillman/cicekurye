/**
 * KAPSAMLI TEST VERİSİ TEMİZLEME SCRIPTI
 * Tüm test verilerini Firebase'den siler
 */

const admin = require('firebase-admin');
const path = require('path');

// Service account key
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

// Firebase Admin başlat
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://rulopos.firebaseio.com'
});

const db = admin.firestore();
const auth = admin.auth();

async function clearAllTestData() {
  console.log('🗑️  KAPSAMLI TEST VERİSİ TEMİZLEME BAŞLIYOR...\n');
  console.log('⚠️  Bu işlem GERİ ALINAMAZ!\n');

  try {
    // 1. TÜM SİPARİŞLERİ SİL
    console.log('📦 Tüm siparişler siliniyor...');
    const ordersSnapshot = await db.collection('orders').get();
    const orderBatch = db.batch();
    ordersSnapshot.docs.forEach(doc => {
      orderBatch.delete(doc.ref);
    });
    await orderBatch.commit();
    console.log(`✅ ${ordersSnapshot.size} sipariş silindi\n`);

    // 2. TÜM TEKLİFLERİ SİL
    console.log('💰 Tüm teklifler siliniyor...');
    const bidsSnapshot = await db.collection('bids').get();
    const bidBatch = db.batch();
    bidsSnapshot.docs.forEach(doc => {
      bidBatch.delete(doc.ref);
    });
    await bidBatch.commit();
    console.log(`✅ ${bidsSnapshot.size} teklif silindi\n`);

    // 3. TÜM ÜRÜNLERİ SİL
    console.log('🌸 Tüm ürünler siliniyor...');
    const productsSnapshot = await db.collection('products').get();
    const productBatch = db.batch();
    productsSnapshot.docs.forEach(doc => {
      productBatch.delete(doc.ref);
    });
    await productBatch.commit();
    console.log(`✅ ${productsSnapshot.size} ürün silindi\n`);

    // 4. TÜM BİLDİRİMLERİ SİL
    console.log('🔔 Tüm bildirimler siliniyor...');
    const notificationsSnapshot = await db.collection('notifications').get();
    const notificationBatch = db.batch();
    notificationsSnapshot.docs.forEach(doc => {
      notificationBatch.delete(doc.ref);
    });
    await notificationBatch.commit();
    console.log(`✅ ${notificationsSnapshot.size} bildirim silindi\n`);

    // 5. TÜM MESAJLARI SİL
    console.log('💬 Tüm mesajlar siliniyor...');
    const messagesSnapshot = await db.collection('messages').get();
    const messageBatch = db.batch();
    messagesSnapshot.docs.forEach(doc => {
      messageBatch.delete(doc.ref);
    });
    await messageBatch.commit();
    console.log(`✅ ${messagesSnapshot.size} mesaj silindi\n`);

    // 6. TÜM KONUŞMALARI SİL
    console.log('💬 Tüm konuşmalar siliniyor...');
    const conversationsSnapshot = await db.collection('conversations').get();
    const conversationBatch = db.batch();
    conversationsSnapshot.docs.forEach(doc => {
      conversationBatch.delete(doc.ref);
    });
    await conversationBatch.commit();
    console.log(`✅ ${conversationsSnapshot.size} konuşma silindi\n`);

    // 7. TÜM WALLET TRANSACTION'LARI SİL
    console.log('💳 Tüm cüzdan işlemleri siliniyor...');
    const walletSnapshot = await db.collection('wallet_transactions').get();
    const walletBatch = db.batch();
    walletSnapshot.docs.forEach(doc => {
      walletBatch.delete(doc.ref);
    });
    await walletBatch.commit();
    console.log(`✅ ${walletSnapshot.size} cüzdan işlemi silindi\n`);

    // 8. TÜM AUDIT LOGLARI SİL
    console.log('📋 Tüm audit logları siliniyor...');
    const auditSnapshot = await db.collection('audit_logs').get();
    const auditBatch = db.batch();
    auditSnapshot.docs.forEach(doc => {
      auditBatch.delete(doc.ref);
    });
    await auditBatch.commit();
    console.log(`✅ ${auditSnapshot.size} audit log silindi\n`);

    // 9. TÜM REVIEWS SİL
    console.log('⭐ Tüm yorumlar siliniyor...');
    const reviewsSnapshot = await db.collection('reviews').get();
    const reviewBatch = db.batch();
    reviewsSnapshot.docs.forEach(doc => {
      reviewBatch.delete(doc.ref);
    });
    await reviewBatch.commit();
    console.log(`✅ ${reviewsSnapshot.size} yorum silindi\n`);

    // 10. TEST KULLANICILARI SİL (Firestore)
    console.log('👥 Test kullanıcıları siliniyor (Firestore)...');
    const usersSnapshot = await db.collection('users').get();
    const userBatch = db.batch();
    let testUserCount = 0;
    const testUserIds = [];
    
    usersSnapshot.docs.forEach(doc => {
      const userData = doc.data();
      // Test kullanıcılarını tespit et
      if (userData.email && (
        userData.email.includes('test.com') ||
        userData.email.includes('example.com') ||
        userData.name?.toLowerCase().includes('test')
      )) {
        userBatch.delete(doc.ref);
        testUserIds.push(doc.id);
        testUserCount++;
      }
    });
    
    await userBatch.commit();
    console.log(`✅ ${testUserCount} test kullanıcısı silindi (Firestore)\n`);

    // 11. TEST KULLANICILARI SİL (Authentication)
    console.log('🔐 Test kullanıcıları siliniyor (Authentication)...');
    let authDeleteCount = 0;
    for (const uid of testUserIds) {
      try {
        await auth.deleteUser(uid);
        authDeleteCount++;
        console.log(`   ✓ ${uid} silindi`);
      } catch (error) {
        console.log(`   ⚠️  ${uid} silinemedi (zaten silinmiş olabilir)`);
      }
    }
    console.log(`✅ ${authDeleteCount} test kullanıcısı silindi (Authentication)\n`);

    // 12. GERÇEK KULLANICILARI GÖSTER
    console.log('👥 Kalan gerçek kullanıcılar:');
    const remainingUsers = await db.collection('users').get();
    console.log(`   Toplam: ${remainingUsers.size} kullanıcı\n`);
    
    remainingUsers.docs.forEach(doc => {
      const user = doc.data();
      console.log(`   - ${user.name} (${user.email}) - ${user.role} - Bakiye: ₺${(user.balance || 0).toFixed(2)}`);
    });

    console.log('\n🎉 TÜM TEST VERİLERİ TEMİZLENDİ!');
    console.log('\n📊 ÖZET:');
    console.log(`   ✓ ${ordersSnapshot.size} sipariş`);
    console.log(`   ✓ ${bidsSnapshot.size} teklif`);
    console.log(`   ✓ ${productsSnapshot.size} ürün`);
    console.log(`   ✓ ${notificationsSnapshot.size} bildirim`);
    console.log(`   ✓ ${messagesSnapshot.size} mesaj`);
    console.log(`   ✓ ${conversationsSnapshot.size} konuşma`);
    console.log(`   ✓ ${walletSnapshot.size} cüzdan işlemi`);
    console.log(`   ✓ ${auditSnapshot.size} audit log`);
    console.log(`   ✓ ${reviewsSnapshot.size} yorum`);
    console.log(`   ✓ ${testUserCount} test kullanıcısı (Firestore)`);
    console.log(`   ✓ ${authDeleteCount} test kullanıcısı (Authentication)`);
    console.log(`\n   📌 Kalan gerçek kullanıcı: ${remainingUsers.size}`);

  } catch (error) {
    console.error('❌ HATA:', error);
    process.exit(1);
  }

  process.exit(0);
}

// Scripti çalıştır
clearAllTestData();
