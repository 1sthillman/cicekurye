const admin = require('firebase-admin');
const path = require('path');

const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function testAdminService() {
  console.log('🔍 Admin Service Test Başlatılıyor...\n');

  try {
    // 1. Kullanıcıları çek
    console.log('👥 Kullanıcılar kontrol ediliyor...');
    const usersSnapshot = await db.collection('users').get();
    console.log(`   Toplam kullanıcı: ${usersSnapshot.size}`);
    
    const flowerists = [];
    const couriers = [];
    const admins = [];
    
    usersSnapshot.forEach(doc => {
      const data = doc.data();
      if (data.role === 'flowerist') flowerists.push({ id: doc.id, ...data });
      else if (data.role === 'courier') couriers.push({ id: doc.id, ...data });
      else if (data.role === 'admin') admins.push({ id: doc.id, ...data });
    });
    
    console.log(`   Çiçekçi: ${flowerists.length}`);
    console.log(`   Kurye: ${couriers.length}`);
    console.log(`   Admin: ${admins.length}\n`);

    // 2. Siparişleri çek
    console.log('📦 Siparişler kontrol ediliyor...');
    const ordersSnapshot = await db.collection('orders').get();
    console.log(`   Toplam sipariş: ${ordersSnapshot.size}\n`);

    // 3. Cüzdan işlemlerini çek
    console.log('💰 Cüzdan işlemleri kontrol ediliyor...');
    const transactionsSnapshot = await db.collection('wallet_transactions').get();
    console.log(`   Toplam işlem: ${transactionsSnapshot.size}\n`);

    // 4. Bildirimleri çek
    console.log('🔔 Bildirimler kontrol ediliyor...');
    const notificationsSnapshot = await db.collection('notifications').get();
    console.log(`   Toplam bildirim: ${notificationsSnapshot.size}\n`);

    // 5. Audit logları çek
    console.log('📝 Audit logları kontrol ediliyor...');
    const auditSnapshot = await db.collection('audit_logs').get();
    console.log(`   Toplam log: ${auditSnapshot.size}\n`);

    // 6. Mağaza ürünlerini çek
    console.log('🛍️  Mağaza ürünleri kontrol ediliyor...');
    const productsSnapshot = await db.collection('store_products').get();
    console.log(`   Toplam ürün: ${productsSnapshot.size}\n`);

    console.log('═══════════════════════════════════════');
    console.log('✅ FIREBASE VERİLERİ:');
    console.log('═══════════════════════════════════════');
    console.log(`📊 Kullanıcılar: ${usersSnapshot.size} (${flowerists.length} çiçekçi, ${couriers.length} kurye)`);
    console.log(`📦 Siparişler: ${ordersSnapshot.size}`);
    console.log(`💰 Cüzdan İşlemleri: ${transactionsSnapshot.size}`);
    console.log(`🔔 Bildirimler: ${notificationsSnapshot.size}`);
    console.log(`📝 Audit Logları: ${auditSnapshot.size}`);
    console.log(`🛍️  Mağaza Ürünleri: ${productsSnapshot.size}`);
    console.log('═══════════════════════════════════════\n');

    if (usersSnapshot.size > 0) {
      console.log('✅ Firebase\'de GERÇEK VERİ VAR!');
      console.log('⚠️  Admin paneli bu verileri göstermiyorsa:');
      console.log('   1. Browser console\'da hata var mı kontrol edin');
      console.log('   2. Network tab\'da Firebase istekleri başarılı mı kontrol edin');
      console.log('   3. AdminService\'in isFirebaseConfigured = true olduğundan emin olun');
      console.log('   4. .env dosyasının doğru yüklendiğinden emin olun\n');
    } else {
      console.log('⚠️  Firebase\'de veri YOK!');
      console.log('   Gerçek kullanıcılar kayıt olmalı\n');
    }

  } catch (error) {
    console.error('❌ Hata:', error);
  } finally {
    process.exit(0);
  }
}

testAdminService();
