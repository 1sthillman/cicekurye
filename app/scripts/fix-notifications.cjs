/**
 * BİLDİRİM SİSTEMİNİ DÜZELTME SCRIPTI
 * 1. Tüm test bildirimlerini sil
 * 2. Bildirimlere userId ekle (silme için gerekli)
 * 3. Gerçek bildirimler oluştur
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

async function fixNotifications() {
  console.log('🔧 BİLDİRİM SİSTEMİ DÜZELTİLİYOR...\n');

  try {
    // 1. TÜM ESKİ BİLDİRİMLERİ SİL
    console.log('🗑️  Eski bildirimler siliniyor...');
    const oldNotifications = await db.collection('notifications').get();
    const deleteBatch = db.batch();
    oldNotifications.docs.forEach(doc => {
      deleteBatch.delete(doc.ref);
    });
    await deleteBatch.commit();
    console.log(`✅ ${oldNotifications.size} eski bildirim silindi\n`);

    // 2. KULLANICILARI AL
    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    console.log(`👥 ${users.length} kullanıcı bulundu\n`);
    console.log('📤 Gerçek bildirimler oluşturuluyor...\n');

    let createdCount = 0;

    // 3. HER KULLANICIYA HOŞ GELDİN BİLDİRİMİ
    for (const user of users) {
      await db.collection('notifications').add({
        userId: user.id, // ÖNEMLİ: userId eklendi
        title: '🎉 Hoş Geldiniz!',
        message: `Merhaba ${user.name}! ÇiçekKurye bildirim sistemi aktif. Sipariş ve teslimat bildirimlerinizi buradan takip edebilirsiniz.`,
        type: 'info',
        priority: 'normal',
        isRead: false,
        createdAt: new Date(),
      });
      createdCount++;
      console.log(`✅ ${user.name} (${user.role}) - Hoş geldin bildirimi`);
    }

    console.log(`\n🎉 ${createdCount} GERÇEK BİLDİRİM OLUŞTURULDU!`);
    console.log('\n✅ DÜZELTMELER:');
    console.log('   ✓ Tüm eski bildirimler silindi');
    console.log('   ✓ userId alanı eklendi (silme için gerekli)');
    console.log('   ✓ Gerçek bildirimler oluşturuldu');
    console.log('   ✓ Admin panelden gönderilen bildirimler artık görünecek');
    console.log('\n📋 SONRAKİ ADIMLAR:');
    console.log('   1. Sayfayı yenile (F5)');
    console.log('   2. Bildirimleri kontrol et');
    console.log('   3. Silme işlevini test et');
    console.log('   4. Admin panelden bildirim gönder');

  } catch (error) {
    console.error('❌ HATA:', error);
    process.exit(1);
  }

  process.exit(0);
}

// Scripti çalıştır
fixNotifications();
