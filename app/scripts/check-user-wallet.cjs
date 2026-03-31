const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function checkUserWallet() {
  try {
    console.log('🔍 Checking user wallet data...\n');
    
    // Get all users
    const usersSnapshot = await db.collection('users').get();
    
    console.log(`📊 Total users: ${usersSnapshot.size}\n`);
    
    usersSnapshot.forEach(doc => {
      const user = doc.data();
      console.log('👤 User:', doc.id);
      console.log('   Email:', user.email);
      console.log('   Name:', user.name);
      console.log('   Role:', user.role);
      console.log('   💰 walletBalance:', user.walletBalance !== undefined ? user.walletBalance : '❌ NOT SET');
      console.log('   Balance:', user.balance !== undefined ? user.balance : '❌ NOT SET');
      console.log('---');
    });
    
    // Check wallet transactions
    const txSnapshot = await db.collection('wallet_transactions').get();
    console.log(`\n📝 Total wallet transactions: ${txSnapshot.size}`);
    
    if (txSnapshot.size > 0) {
      console.log('\nRecent transactions:');
      txSnapshot.docs.slice(0, 5).forEach(doc => {
        const tx = doc.data();
        console.log(`  - ${tx.type}: ₺${tx.amount} (${tx.description})`);
      });
    }
    
    // Check orders
    const ordersSnapshot = await db.collection('orders')
      .where('status', '==', 'delivered')
      .get();
    
    console.log(`\n📦 Delivered orders: ${ordersSnapshot.size}`);
    
    if (ordersSnapshot.size > 0) {
      let totalDeliveryFees = 0;
      ordersSnapshot.forEach(doc => {
        const order = doc.data();
        totalDeliveryFees += order.deliveryFee || 0;
      });
      console.log(`💵 Total delivery fees: ₺${totalDeliveryFees}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    process.exit(0);
  }
}

checkUserWallet();
