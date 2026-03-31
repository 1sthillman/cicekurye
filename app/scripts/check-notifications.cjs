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

async function checkNotifications() {
  try {
    console.log('🔍 Checking all notifications...\n');

    // Get all notifications
    const notificationsSnapshot = await db.collection('notifications').get();
    console.log(`📊 Total notifications: ${notificationsSnapshot.size}\n`);

    if (notificationsSnapshot.size === 0) {
      console.log('✅ No notifications found - database is clean!');
      process.exit(0);
    }

    // Group by user
    const userNotifications = {};
    notificationsSnapshot.forEach(doc => {
      const data = doc.data();
      const userId = data.userId;
      
      if (!userNotifications[userId]) {
        userNotifications[userId] = [];
      }
      
      userNotifications[userId].push({
        id: doc.id,
        title: data.title,
        type: data.type,
        createdAt: data.createdAt?.toDate?.() || data.createdAt
      });
    });

    // Display by user
    for (const [userId, notifications] of Object.entries(userNotifications)) {
      // Get user info
      const userDoc = await db.collection('users').doc(userId).get();
      const userData = userDoc.exists ? userDoc.data() : null;
      
      console.log(`\n👤 User: ${userData?.name || 'Unknown'} (${userId})`);
      console.log(`   Email: ${userData?.email || 'N/A'}`);
      console.log(`   Role: ${userData?.role || 'N/A'}`);
      console.log(`   Notifications: ${notifications.length}`);
      
      notifications.forEach((notif, index) => {
        console.log(`   ${index + 1}. ${notif.title} (${notif.type}) - ${notif.id}`);
      });
    }

    console.log('\n✅ Check completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkNotifications();
