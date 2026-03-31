const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function createTestData() {
  console.log('🚀 Test verileri oluşturuluyor...\n');

  try {
    // 1. Çiçekçiler oluştur
    console.log('📦 Çiçekçiler oluşturuluyor...');
    const flowerists = [];
    for (let i = 1; i <= 5; i++) {
      const floweristData = {
        name: `Çiçekçi ${i}`,
        email: `cicekci${i}@test.com`,
        phone: `+90 555 ${100 + i}00 00 00`,
        role: 'flowerist',
        shopName: `${i}. Çiçek Dükkanı`,
        shopAddress: `Test Mahallesi, ${i}. Sokak No:${i}, İstanbul`,
        shopLat: 41.0082 + (i * 0.01),
        shopLng: 28.9784 + (i * 0.01),
        isActive: true,
        isVerified: i <= 3,
        balance: Math.random() * 1000,
        totalOrders: Math.floor(Math.random() * 50),
        rating: 4 + Math.random(),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      const ref = await db.collection('users').add(floweristData);
      flowerists.push({ id: ref.id, ...floweristData });
      console.log(`  ✓ ${floweristData.name} oluşturuldu`);
    }

    // 2. Kuryeler oluştur
    console.log('\n🚴 Kuryeler oluşturuluyor...');
    const couriers = [];
    const vehicles = ['motorcycle', 'bicycle', 'car'];
    for (let i = 1; i <= 5; i++) {
      const courierData = {
        name: `Kurye ${i}`,
        email: `kurye${i}@test.com`,
        phone: `+90 555 ${200 + i}00 00 00`,
        role: 'courier',
        vehicleType: vehicles[i % 3],
        plateNumber: `34 ABC ${1000 + i}`,
        isActive: true,
        isVerified: i <= 4,
        isOnline: i <= 2,
        balance: Math.random() * 500,
        totalDeliveries: Math.floor(Math.random() * 100),
        rating: 4 + Math.random(),
        currentLat: 41.0082 + (i * 0.01),
        currentLng: 28.9784 + (i * 0.01),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      const ref = await db.collection('users').add(courierData);
      couriers.push({ id: ref.id, ...courierData });
      console.log(`  ✓ ${courierData.name} oluşturuldu`);
    }

    // 3. Siparişler oluştur
    console.log('\n📦 Siparişler oluşturuluyor...');
    const statuses = ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled'];
    for (let i = 1; i <= 20; i++) {
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const flowerist = flowerists[Math.floor(Math.random() * flowerists.length)];
      const courier = status !== 'pending' ? couriers[Math.floor(Math.random() * couriers.length)] : null;
      
      const orderData = {
        orderNumber: `ORD-${Date.now()}-${i}`,
        floweristId: flowerist.id,
        courierId: courier?.id || null,
        status,
        customerName: `Müşteri ${i}`,
        customerPhone: `+90 555 ${300 + i}00 00 00`,
        deliveryAddress: `Teslimat Adresi ${i}, İstanbul`,
        deliveryLat: 41.0082 + (Math.random() * 0.1),
        deliveryLng: 28.9784 + (Math.random() * 0.1),
        deliveryDate: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000),
        deliveryFee: 50 + Math.random() * 150,
        estimatedTime: 30 + Math.floor(Math.random() * 60),
        paymentStatus: status === 'delivered' ? 'paid' : status === 'cancelled' ? 'refunded' : 'pending',
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      
      await db.collection('orders').add(orderData);
      console.log(`  ✓ Sipariş ${orderData.orderNumber} oluşturuldu (${status})`);
    }

    // 4. Cüzdan işlemleri oluştur
    console.log('\n💰 Cüzdan işlemleri oluşturuluyor...');
    for (const user of [...flowerists, ...couriers]) {
      for (let i = 0; i < 5; i++) {
        const transactionData = {
          userId: user.id,
          type: Math.random() > 0.5 ? 'credit' : 'debit',
          amount: 10 + Math.random() * 100,
          balance: user.balance,
          description: `Test işlem ${i + 1}`,
          reference: `REF-${Date.now()}-${i}`,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        };
        await db.collection('wallet_transactions').add(transactionData);
      }
    }
    console.log(`  ✓ ${(flowerists.length + couriers.length) * 5} işlem oluşturuldu`);

    // 5. Bildirimler oluştur
    console.log('\n🔔 Bildirimler oluşturuluyor...');
    for (const user of [...flowerists, ...couriers].slice(0, 3)) {
      for (let i = 0; i < 3; i++) {
        const notificationData = {
          userId: user.id,
          title: `Test Bildirim ${i + 1}`,
          message: `Bu bir test bildirimidir. Kullanıcı: ${user.name}`,
          type: ['info', 'success', 'warning'][i % 3],
          isRead: Math.random() > 0.5,
          createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        };
        await db.collection('notifications').add(notificationData);
      }
    }
    console.log(`  ✓ 9 bildirim oluşturuldu`);

    console.log('\n✅ Tüm test verileri başarıyla oluşturuldu!');
    console.log('\n📊 Özet:');
    console.log(`  - ${flowerists.length} çiçekçi`);
    console.log(`  - ${couriers.length} kurye`);
    console.log(`  - 20 sipariş`);
    console.log(`  - ${(flowerists.length + couriers.length) * 5} cüzdan işlemi`);
    console.log(`  - 9 bildirim`);

  } catch (error) {
    console.error('❌ Hata:', error);
  } finally {
    process.exit(0);
  }
}

createTestData();
