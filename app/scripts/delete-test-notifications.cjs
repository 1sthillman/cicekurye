const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function deleteTestNotifications() {
  try {
    console.log('🗑️ Deleting all test notifications...\n');

    // Get all notifications
    const notificationsSnapshot = await db.collection('notifications').get();
    console.log(`📊 Total notifications found: ${notificationsSnapshot.size}\n`);

    let deletedCount = 0;

    // Delete all notifications
    for (const doc of notificationsSnapshot.docs) {
      const data = doc.data();
      console.log(`🗑️ Deleting: ${doc.id} - ${data.title}`);
      await db.collection('notifications').doc(doc.id).delete();
      deletedCount++;
    }

    console.log(`\n✅ Deleted ${deletedCount} notifications`);
    console.log('🎉 All test notifications removed!');
    console.log('\n💡 Gerçek bildirimler sadece sipariş işlemleri sırasında otomatik oluşturulacak.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

deleteTestNotifications();
