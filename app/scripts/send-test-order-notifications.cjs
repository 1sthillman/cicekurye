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

async function sendTestOrderNotifications() {
  try {
    console.log('📤 Sending test order notifications...\n');

    // Get all users
    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    const flowerists = users.filter(u => u.role === 'flowerist');
    const couriers = users.filter(u => u.role === 'courier');
    
    console.log(`👥 Found ${flowerists.length} flowerists and ${couriers.length} couriers\n`);

    let notificationCount = 0;

    // Send notifications to flowerists
    for (const flowerist of flowerists.slice(0, 3)) {
      const notifications = [
        {
          userId: flowerist.id,
          title: '📦 Yeni Sipariş Alındı',
          message: `CK-2024-${Math.floor(Math.random() * 1000)} numaralı yeni bir sipariş oluşturuldu. Teslimat ücreti: ₺${(Math.random() * 50 + 30).toFixed(2)}`,
          type: 'order',
          priority: 'high',
          isRead: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          data: {
            orderNumber: `CK-2024-${Math.floor(Math.random() * 1000)}`,
            amount: Math.random() * 50 + 30,
          },
        },
        {
          userId: flowerist.id,
          title: '💰 Yeni Teklif Geldi',
          message: `Ahmet Yılmaz kuryesi CK-2024-${Math.floor(Math.random() * 1000)} numaralı siparişinize ₺${(Math.random() * 40 + 25).toFixed(2)} teklif verdi.`,
          type: 'delivery',
          priority: 'high',
          isRead: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          data: {
            orderNumber: `CK-2024-${Math.floor(Math.random() * 1000)}`,
            bidAmount: Math.random() * 40 + 25,
            courierName: 'Ahmet Yılmaz',
          },
        },
        {
          userId: flowerist.id,
          title: '✅ Sipariş Teslim Edildi',
          message: `Mehmet Demir kuryesi CK-2024-${Math.floor(Math.random() * 1000)} numaralı siparişi başarıyla teslim etti.`,
          type: 'success',
          priority: 'normal',
          isRead: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          data: {
            orderNumber: `CK-2024-${Math.floor(Math.random() * 1000)}`,
            courierName: 'Mehmet Demir',
          },
        },
      ];

      for (const notif of notifications) {
        await db.collection('notifications').add(notif);
        notificationCount++;
      }
      
      console.log(`✅ Sent 3 notifications to flowerist: ${flowerist.name}`);
    }

    // Send notifications to couriers
    for (const courier of couriers.slice(0, 3)) {
      const notifications = [
        {
          userId: courier.id,
          title: '✅ Teklifiniz Kabul Edildi',
          message: `Çiçek Dünyası çiçekçisi CK-2024-${Math.floor(Math.random() * 1000)} numaralı sipariş için ₺${(Math.random() * 40 + 25).toFixed(2)} teklifinizi kabul etti. Teslimat başlayabilir!`,
          type: 'success',
          priority: 'high',
          isRead: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          data: {
            orderNumber: `CK-2024-${Math.floor(Math.random() * 1000)}`,
            bidAmount: Math.random() * 40 + 25,
            floweristName: 'Çiçek Dünyası',
          },
        },
        {
          userId: courier.id,
          title: '💰 Teslimat Tamamlandı',
          message: `CK-2024-${Math.floor(Math.random() * 1000)} numaralı siparişi başarıyla teslim ettiniz. Kazancınız: ₺${(Math.random() * 30 + 20).toFixed(2)}`,
          type: 'payment',
          priority: 'normal',
          isRead: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          data: {
            orderNumber: `CK-2024-${Math.floor(Math.random() * 1000)}`,
            amount: Math.random() * 30 + 20,
          },
        },
        {
          userId: courier.id,
          title: '⭐ Yeni Değerlendirme',
          message: `CK-2024-${Math.floor(Math.random() * 1000)} numaralı teslimatınız için ${Math.floor(Math.random() * 2) + 4} yıldız değerlendirme aldınız.`,
          type: 'review',
          priority: 'low',
          isRead: false,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          data: {
            orderNumber: `CK-2024-${Math.floor(Math.random() * 1000)}`,
            rating: Math.floor(Math.random() * 2) + 4,
          },
        },
      ];

      for (const notif of notifications) {
        await db.collection('notifications').add(notif);
        notificationCount++;
      }
      
      console.log(`✅ Sent 3 notifications to courier: ${courier.name}`);
    }

    console.log(`\n✅ Total notifications sent: ${notificationCount}`);
    console.log('🎉 All test notifications sent successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

sendTestOrderNotifications();
