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

async function testAdminSendNotification() {
  try {
    console.log('🧪 Testing admin notification sending...\n');

    // Get a test user
    const usersSnapshot = await db.collection('users')
      .where('role', '==', 'flowerist')
      .limit(1)
      .get();

    if (usersSnapshot.empty) {
      console.log('❌ No flowerist found');
      process.exit(1);
    }

    const user = usersSnapshot.docs[0];
    const userId = user.id;
    const userData = user.data();
    
    console.log(`👤 Test User: ${userData.name} (${userId})`);
    console.log(`   Email: ${userData.email}`);
    console.log(`   Role: ${userData.role}\n`);

    // Create admin notification
    console.log('📤 Creating admin notification...');
    const notificationData = {
      userId: userId,
      title: '🎉 Admin Test Bildirimi',
      message: 'Bu bir admin test bildirimidir. Eğer bunu görüyorsanız, sistem çalışıyor demektir!',
      type: 'info',
      priority: 'high',
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const notifRef = await db.collection('notifications').add(notificationData);
    console.log(`✅ Notification created: ${notifRef.id}\n`);

    // Verify notification
    const notifDoc = await notifRef.get();
    const notifData = notifDoc.data();
    
    console.log('📋 Notification Details:');
    console.log(`   ID: ${notifRef.id}`);
    console.log(`   userId: ${notifData.userId}`);
    console.log(`   title: ${notifData.title}`);
    console.log(`   message: ${notifData.message}`);
    console.log(`   type: ${notifData.type}`);
    console.log(`   priority: ${notifData.priority}`);
    console.log(`   isRead: ${notifData.isRead}\n`);

    // Check if user can see it
    console.log('🔍 Checking if user can see this notification...');
    const userNotifications = await db.collection('notifications')
      .where('userId', '==', userId)
      .get();
    
    console.log(`✅ User has ${userNotifications.size} total notifications`);
    
    const justCreated = userNotifications.docs.find(doc => doc.id === notifRef.id);
    if (justCreated) {
      console.log('✅ User CAN see the notification!');
    } else {
      console.log('❌ User CANNOT see the notification!');
    }

    console.log('\n✅ Test completed!');
    console.log('\n💡 Kullanıcı şimdi bildirimler sayfasına gidip bu bildirimi görebilmeli.');
    console.log(`   Kullanıcı: ${userData.email}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testAdminSendNotification();
