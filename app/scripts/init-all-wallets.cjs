const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function initAllWallets() {
  try {
    console.log('🔧 Initializing wallet balance for all users...\n');
    
    // Get all users
    const usersSnapshot = await db.collection('users').get();
    
    let updated = 0;
    let skipped = 0;
    
    for (const doc of usersSnapshot.docs) {
      const user = doc.data();
      
      if (typeof user.walletBalance === 'undefined') {
        // Initialize walletBalance to 0
        await db.collection('users').doc(doc.id).update({
          walletBalance: 0
        });
        console.log(`✅ Initialized walletBalance for ${user.email} (${user.name})`);
        updated++;
      } else {
        console.log(`⏭️  Skipped ${user.email} - already has walletBalance: ₺${user.walletBalance}`);
        skipped++;
      }
    }
    
    console.log(`\n📊 Summary:`);
    console.log(`   Updated: ${updated} users`);
    console.log(`   Skipped: ${skipped} users`);
    console.log(`   Total: ${usersSnapshot.size} users`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    process.exit(0);
  }
}

initAllWallets();
