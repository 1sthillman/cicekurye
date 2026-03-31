const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function addTestBalance() {
  try {
    console.log('💰 Adding test balance to users...\n');
    
    // Test users to add balance
    const testEmails = [
      'cicekci@test.com',
      'daglihaci846@gmail.com',
      'minirashst@gmail.com'
    ];
    
    // Get all users
    const usersSnapshot = await db.collection('users').get();
    
    for (const doc of usersSnapshot.docs) {
      const user = doc.data();
      
      if (testEmails.includes(user.email) && user.role === 'flowerist') {
        // Add 500 TL test balance
        await db.collection('users').doc(doc.id).update({
          walletBalance: 500
        });
        
        // Create a transaction record
        const txId = `tx_test_${Date.now()}_${doc.id}`;
        await db.collection('wallet_transactions').doc(txId).set({
          id: txId,
          userId: doc.id,
          type: 'deposit',
          amount: 500,
          description: 'Test Bakiye Yükleme - ₺500',
          status: 'completed',
          createdAt: admin.firestore.Timestamp.now()
        });
        
        console.log(`✅ Added ₺500 to ${user.email} (${user.name})`);
      }
    }
    
    console.log('\n✨ Test balance added successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    process.exit(0);
  }
}

addTestBalance();
