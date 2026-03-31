const admin = require('firebase-admin');
const serviceAccount = require('../rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json');

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function checkPublishAt() {
  try {
    console.log('🔍 Checking publishAt fields in orders...\n');
    
    const ordersSnapshot = await db.collection('orders')
      .where('status', '==', 'pending')
      .get();
    
    console.log(`📦 Found ${ordersSnapshot.size} pending orders\n`);
    
    ordersSnapshot.forEach(doc => {
      const data = doc.data();
      const now = new Date();
      
      console.log('---');
      console.log(`Order: ${data.orderNumber}`);
      console.log(`Status: ${data.status}`);
      console.log(`Courier ID: ${data.courierId || 'None'}`);
      console.log(`Has publishAt: ${!!data.publishAt}`);
      
      if (data.publishAt) {
        let publishDate;
        
        // Handle different publishAt formats
        if (data.publishAt.toDate) {
          publishDate = data.publishAt.toDate();
        } else if (data.publishAt._seconds) {
          publishDate = new Date(data.publishAt._seconds * 1000);
        } else if (typeof data.publishAt === 'string') {
          publishDate = new Date(data.publishAt);
        } else {
          publishDate = new Date(data.publishAt);
        }
        
        const isPast = publishDate <= now;
        
        console.log(`publishAt: ${publishDate.toLocaleString('tr-TR')}`);
        console.log(`Current time: ${now.toLocaleString('tr-TR')}`);
        console.log(`Is past: ${isPast}`);
        console.log(`Should show to courier: ${isPast && !data.courierId}`);
      } else {
        console.log(`publishAt: null (should show immediately)`);
        console.log(`Should show to courier: ${!data.courierId}`);
      }
    });
    
    console.log('\n✅ Check complete');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkPublishAt();
