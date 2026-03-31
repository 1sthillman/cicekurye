const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function testAdminAccess() {
  try {
    console.log('🔍 Admin kullanıcısı kontrol ediliyor...\n');
    
    const adminUid = 'admin_master';
    
    // Check users collection
    const userDoc = await db.collection('users').doc(adminUid).get();
    if (userDoc.exists) {
      console.log('✅ Users koleksiyonunda bulundu:');
      console.log(JSON.stringify(userDoc.data(), null, 2));
    } else {
      console.log('❌ Users koleksiyonunda bulunamadı');
    }
    
    console.log('\n---\n');
    
    // Check admins collection
    const adminDoc = await db.collection('admins').doc(adminUid).get();
    if (adminDoc.exists) {
      console.log('✅ Admins koleksiyonunda bulundu:');
      console.log(JSON.stringify(adminDoc.data(), null, 2));
    } else {
      console.log('❌ Admins koleksiyonunda bulunamadı');
    }
    
    console.log('\n---\n');
    
    // Test reading orders
    console.log('📦 Siparişler okunuyor...');
    const ordersSnapshot = await db.collection('orders').limit(5).get();
    console.log(`✅ ${ordersSnapshot.size} sipariş bulundu`);
    
    console.log('\n---\n');
    
    // Test reading users
    console.log('👥 Kullanıcılar okunuyor...');
    const usersSnapshot = await db.collection('users').limit(5).get();
    console.log(`✅ ${usersSnapshot.size} kullanıcı bulundu`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Hata:', error);
    process.exit(1);
  }
}

testAdminAccess();
