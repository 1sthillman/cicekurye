const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function fixPublishAt() {
  try {
    console.log('🔧 Fixing publishAt fields in orders...\n');
    
    const ordersSnapshot = await db.collection('orders')
      .where('status', '==', 'pending')
      .get();
    
    console.log(`📦 Found ${ordersSnapshot.size} pending orders\n`);
    
    const batch = db.batch();
    let fixedCount = 0;
    
    ordersSnapshot.forEach(doc => {
      const data = doc.data();
      
      if (data.publishAt) {
        console.log(`Fixing order: ${data.orderNumber}`);
        
        // Remove publishAt field (will show immediately)
        batch.update(doc.ref, {
          publishAt: admin.firestore.FieldValue.delete()
        });
        
        fixedCount++;
      }
    });
    
    if (fixedCount > 0) {
      await batch.commit();
      console.log(`\n✅ Fixed ${fixedCount} orders - they will now show immediately to couriers`);
    } else {
      console.log('\n✅ No orders need fixing');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixPublishAt();
