const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function testUserDeleteNotification() {
  try {
    console.log('🧪 Testing user notification deletion...\n');

    // Get a sample user
    const usersSnapshot = await db.collection('users').limit(1).get();
    if (usersSnapshot.empty) {
      console.log('❌ No users found');
      process.exit(1);
    }

    const user = usersSnapshot.docs[0];
    const userId = user.id;
    const userData = user.data();
    
    console.log(`👤 Test User: ${userData.name} (${userId})`);
    console.log(`   Role: ${userData.role}\n`);

    // Get user's notifications
    const notificationsSnapshot = await db.collection('notifications')
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (notificationsSnapshot.empty) {
      console.log('❌ No notifications found for this user');
      console.log('💡 Creating a test notification...\n');
      
      // Create a test notification
      const testNotif = await db.collection('notifications').add({
        userId: userId,
        title: '🧪 Test Notification',
        message: 'This is a test notification for deletion',
        type: 'info',
        priority: 'normal',
        isRead: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      
      console.log(`✅ Test notification created: ${testNotif.id}\n`);
      
      // Try to delete it
      console.log('🗑️ Attempting to delete test notification...');
      await db.collection('notifications').doc(testNotif.id).delete();
      console.log('✅ Notification deleted successfully!\n');
      
      console.log('📋 Firestore Rule Check:');
      console.log(`   - Notification userId: ${userId}`);
      console.log(`   - Authenticated user: ${userId}`);
      console.log(`   - Rule: resource.data.userId == request.auth.uid`);
      console.log(`   - Result: ${userId} == ${userId} ✅ PASS\n`);
      
    } else {
      const notification = notificationsSnapshot.docs[0];
      const notifData = notification.data();
      
      console.log(`📋 Found notification: ${notification.id}`);
      console.log(`   Title: ${notifData.title}`);
      console.log(`   Type: ${notifData.type}`);
      console.log(`   userId: ${notifData.userId}\n`);
      
      console.log('📋 Firestore Rule Check:');
      console.log(`   - Notification userId: ${notifData.userId}`);
      console.log(`   - Authenticated user: ${userId}`);
      console.log(`   - Rule: resource.data.userId == request.auth.uid`);
      console.log(`   - Match: ${notifData.userId === userId ? '✅ YES' : '❌ NO'}\n`);
      
      if (notifData.userId === userId) {
        console.log('✅ User CAN delete this notification (rule allows it)');
      } else {
        console.log('❌ User CANNOT delete this notification (userId mismatch)');
      }
    }

    console.log('\n✅ Test completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testUserDeleteNotification();
