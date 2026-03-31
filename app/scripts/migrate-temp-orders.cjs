const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function migrateTempOrders() {
  try {
    console.log('🔄 Checking for temp orders in Firebase...\n');
    
    // Check if there are any temp_ orders
    const tempOrdersSnapshot = await db.collection('orders')
      .where('__name__', '>=', 'temp_')
      .where('__name__', '<', 'temp_~')
      .get();
    
    if (tempOrdersSnapshot.empty) {
      console.log('✅ No temp orders found in Firebase');
      process.exit(0);
    }
    
    console.log(`Found ${tempOrdersSnapshot.size} temp orders\n`);
    
    for (const doc of tempOrdersSnapshot.docs) {
      const data = doc.data();
      console.log(`Migrating: ${doc.id} (${data.orderNumber})`);
      
      // Create new document with proper ID
      const newDocRef = db.collection('orders').doc();
      await newDocRef.set({
        ...data,
        id: newDocRef.id,
        migratedFrom: doc.id,
        migratedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      console.log(`  ✅ Created new order: ${newDocRef.id}`);
      
      // Delete old temp document
      await doc.ref.delete();
      console.log(`  ✅ Deleted temp order: ${doc.id}\n`);
    }
    
    console.log('✅ Migration complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

migrateTempOrders();
