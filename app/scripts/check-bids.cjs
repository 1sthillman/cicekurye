const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function checkBids() {
  try {
    console.log('🔍 Checking bids and orders...\n');
    
    // Get all orders
    const ordersSnapshot = await db.collection('orders').get();
    
    console.log(`📦 Total orders: ${ordersSnapshot.size}\n`);
    
    for (const orderDoc of ordersSnapshot.docs) {
      const orderData = orderDoc.data();
      
      // Get bids for this order
      const bidsSnapshot = await db.collection('bids')
        .where('orderId', '==', orderDoc.id)
        .get();
      
      if (bidsSnapshot.size > 0) {
        console.log('---');
        console.log(`Order: ${orderData.orderNumber} (${orderDoc.id})`);
        console.log(`Status: ${orderData.status}`);
        console.log(`Courier ID: ${orderData.courierId || 'None'}`);
        console.log(`Bids: ${bidsSnapshot.size}`);
        
        bidsSnapshot.forEach(bidDoc => {
          const bidData = bidDoc.data();
          console.log(`  - Bid ${bidDoc.id}:`);
          console.log(`    Courier: ${bidData.courierName}`);
          console.log(`    Amount: ₺${bidData.bidAmount}`);
          console.log(`    Status: ${bidData.status}`);
          
          let createdAt = 'Unknown';
          if (bidData.createdAt) {
            if (bidData.createdAt.toDate) {
              createdAt = bidData.createdAt.toDate().toLocaleString('tr-TR');
            } else if (bidData.createdAt._seconds) {
              createdAt = new Date(bidData.createdAt._seconds * 1000).toLocaleString('tr-TR');
            }
          }
          console.log(`    Created: ${createdAt}`);
        });
        
        // Check for inconsistencies
        const acceptedBids = bidsSnapshot.docs.filter(d => d.data().status === 'accepted');
        if (acceptedBids.length > 0 && orderData.status === 'pending') {
          console.log(`  ⚠️ PROBLEM: Bid accepted but order still pending!`);
        }
        if (acceptedBids.length > 0 && !orderData.courierId) {
          console.log(`  ⚠️ PROBLEM: Bid accepted but no courier assigned!`);
        }
        console.log('');
      }
    }
    
    console.log('✅ Check complete');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkBids();
