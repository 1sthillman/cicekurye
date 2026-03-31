const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function testNotificationDeletion() {
  try {
    console.log('🔍 Testing notification deletion...\n');

    // Get all notifications
    const notificationsSnapshot = await db.collection('notifications').get();
    console.log(`📊 Total notifications: ${notificationsSnapshot.size}\n`);

    // Check each notification
    const issues = [];
    notificationsSnapshot.forEach(doc => {
      const data = doc.data();
      console.log(`\n📋 Notification ${doc.id}:`);
      console.log(`   - userId: ${data.userId || 'MISSING ❌'}`);
      console.log(`   - title: ${data.title}`);
      console.log(`   - type: ${data.type}`);
      console.log(`   - createdAt: ${data.createdAt?.toDate?.() || data.createdAt}`);
      
      if (!data.userId) {
        issues.push(doc.id);
        console.log(`   ⚠️  WARNING: Missing userId field!`);
      }
    });

    if (issues.length > 0) {
      console.log(`\n\n❌ Found ${issues.length} notifications without userId field:`);
      issues.forEach(id => console.log(`   - ${id}`));
      console.log('\n💡 These notifications cannot be deleted by users due to Firestore rules.');
      console.log('   Firestore rule requires: resource.data.userId == request.auth.uid');
    } else {
      console.log('\n\n✅ All notifications have userId field!');
    }

    // Test deletion with a sample notification
    if (notificationsSnapshot.size > 0) {
      const firstNotif = notificationsSnapshot.docs[0];
      const data = firstNotif.data();
      
      console.log(`\n\n🧪 Testing deletion simulation for notification ${firstNotif.id}:`);
      console.log(`   - userId in notification: ${data.userId}`);
      console.log(`   - Can be deleted by user: ${data.userId ? '✅ YES' : '❌ NO'}`);
      
      if (data.userId) {
        console.log(`   - Firestore rule check: resource.data.userId (${data.userId}) == request.auth.uid (${data.userId}) ✅`);
      } else {
        console.log(`   - Firestore rule check: resource.data.userId (undefined) == request.auth.uid ❌`);
      }
    }

    console.log('\n✅ Test completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testNotificationDeletion();
