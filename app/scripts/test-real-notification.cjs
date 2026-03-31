/**
 * GERÇEK BİLDİRİM TEST SCRIPTI
 * Admin panelden gönderilmiş gibi gerçek bildirim oluşturur
 */

const admin = require('firebase-admin');
const path = require('path');

// Service account key
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

// Firebase Admin başlat
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://rulopos.firebaseio.com'
  });
}

const db = admin.firestore();

async function testRealNotification() {
  console.log('📤 GERÇEK BİLDİRİM TESTİ...\n');

  try {
    // İlk çiçekçiyi al
    const usersSnapshot = await db.collection('users').where('role', '==', 'flowerist').limit(1).get();
    
    if (usersSnapshot.empty) {
      console.log('❌ Çiçekçi bulunamadı');
      process.exit(1);
    }

    const flowerist = { id: usersSnapshot.docs[0].id, ...usersSnapshot.docs[0].data() };
    
    console.log(`👤 Test kullanıcısı: ${flowerist.name} (${flowerist.id})\n`);

    // Gerçek sipariş bildirimi oluştur
    const orderNumber = `ORD-${Date.now()}`;
    const deliveryFee = 75.50;

    const notificationData = {
      userId: flowerist.id, // ÖNEMLİ: userId var
      title: '📦 Yeni Sipariş Alındı',
      message: `${orderNumber} numaralı yeni bir sipariş oluşturuldu. Teslimat ücreti: ₺${deliveryFee.toFixed(2)}. Kuryeler teklif verebilir.`,
      type: 'order',
      priority: 'high',
      isRead: false,
      createdAt: new Date(),
      data: {
        orderNumber: orderNumber,
        amount: deliveryFee,
      },
    };

    console.log('📋 Bildirim verisi:');
    console.log(JSON.stringify(notificationData, null, 2));
    console.log('');

    const docRef = await db.collection('notifications').add(notificationData);
    
    console.log(`✅ Bildirim oluşturuldu: ${docRef.id}\n`);
    console.log('🎯 TEST ADIMLARI:');
    console.log(`   1. ${flowerist.name} olarak giriş yap`);
    console.log('   2. Bildirimler sayfasına git');
    console.log('   3. Yeni bildirimi gör');
    console.log('   4. Tıklayarak detayları aç');
    console.log('   5. Sil butonuna tıkla');
    console.log('   6. Başarıyla silinmeli!');

  } catch (error) {
    console.error('❌ HATA:', error);
    process.exit(1);
  }

  process.exit(0);
}

// Scripti çalıştır
testRealNotification();
