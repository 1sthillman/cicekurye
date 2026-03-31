/**
 * GERÇEKÇİ SİPARİŞ BİLDİRİMLERİ GÖNDERME SCRIPTI
 * Çiçekçi ve kuryelere gerçekçi sipariş bildirimleri gönderir
 */

const admin = require('firebase-admin');
const path = require('path');

// Service account key
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

// Firebase Admin başlat
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://rulopos.firebaseio.com'
  });
}

const db = admin.firestore();

async function sendOrderNotifications() {
  console.log('📤 GERÇEKÇİ SİPARİŞ BİLDİRİMLERİ GÖNDERİLİYOR...\n');

  try {
    // Kullanıcıları al
    const usersSnapshot = await db.collection('users').get();
    const flowerists = [];
    const couriers = [];

    usersSnapshot.docs.forEach(doc => {
      const user = { id: doc.id, ...doc.data() };
      if (user.role === 'flowerist') flowerists.push(user);
      else if (user.role === 'courier') couriers.push(user);
    });

    console.log(`👥 ${flowerists.length} çiçekçi, ${couriers.length} kurye bulundu\n`);

    let sentCount = 0;

    // Her çiçekçiye sipariş bildirimleri
    for (const flowerist of flowerists) {
      const orderNumber = `ORD-${Math.floor(Math.random() * 10000)}`;
      const deliveryFee = (Math.random() * 50 + 50).toFixed(2);

      // 1. Yeni sipariş alındı
      await db.collection('notifications').add({
        userId: flowerist.id,
        title: '📦 Yeni Sipariş Alındı',
        message: `${orderNumber} numaralı yeni bir sipariş oluşturuldu. Teslimat ücreti: ₺${deliveryFee}`,
        type: 'order',
        priority: 'high',
        isRead: false,
        createdAt: new Date(),
        data: {
          orderNumber,
          amount: parseFloat(deliveryFee),
        },
      });
      sentCount++;

      // 2. Teklif geldi
      if (couriers.length > 0) {
        const randomCourier = couriers[Math.floor(Math.random() * couriers.length)];
        const bidAmount = (parseFloat(deliveryFee) * 0.6).toFixed(2);

        await db.collection('notifications').add({
          userId: flowerist.id,
          title: '💰 Yeni Teklif Geldi',
          message: `${randomCourier.name} kuryesi ${orderNumber} numaralı siparişinize ₺${bidAmount} teklif verdi.`,
          type: 'delivery',
          priority: 'high',
          isRead: false,
          createdAt: new Date(),
          data: {
            orderNumber,
            bidAmount: parseFloat(bidAmount),
            courierName: randomCourier.name,
          },
        });
        sentCount++;
      }

      // 3. Sipariş alındı
      if (couriers.length > 0) {
        const randomCourier = couriers[Math.floor(Math.random() * couriers.length)];

        await db.collection('notifications').add({
          userId: flowerist.id,
          title: '🚚 Sipariş Alındı',
          message: `${randomCourier.name} kuryesi ${orderNumber} numaralı siparişi aldı ve yola çıktı.`,
          type: 'delivery',
          priority: 'normal',
          isRead: false,
          createdAt: new Date(),
          data: {
            orderNumber,
            courierName: randomCourier.name,
          },
        });
        sentCount++;
      }

      console.log(`✅ ${flowerist.name} - 3 bildirim gönderildi`);
    }

    // Her kuryeye teslimat bildirimleri
    for (const courier of couriers) {
      const orderNumber = `ORD-${Math.floor(Math.random() * 10000)}`;
      const bidAmount = (Math.random() * 30 + 30).toFixed(2);
      const earnings = (parseFloat(bidAmount) * 0.6).toFixed(2);

      // 1. Teklif kabul edildi
      if (flowerists.length > 0) {
        const randomFlowerist = flowerists[Math.floor(Math.random() * flowerists.length)];

        await db.collection('notifications').add({
          userId: courier.id,
          title: '✅ Teklifiniz Kabul Edildi',
          message: `${randomFlowerist.name} çiçekçisi ${orderNumber} numaralı sipariş için ₺${bidAmount} teklifinizi kabul etti. Teslimat başlayabilir!`,
          type: 'success',
          priority: 'high',
          isRead: false,
          createdAt: new Date(),
          data: {
            orderNumber,
            bidAmount: parseFloat(bidAmount),
            floweristName: randomFlowerist.name,
          },
        });
        sentCount++;
      }

      // 2. Teslimat tamamlandı
      await db.collection('notifications').add({
        userId: courier.id,
        title: '💰 Teslimat Tamamlandı',
        message: `${orderNumber} numaralı siparişi başarıyla teslim ettiniz. Kazancınız: ₺${earnings}`,
        type: 'payment',
        priority: 'normal',
        isRead: false,
        createdAt: new Date(),
        data: {
          orderNumber,
          amount: parseFloat(earnings),
        },
      });
      sentCount++;

      // 3. Değerlendirme alındı
      const rating = Math.floor(Math.random() * 2) + 4; // 4 veya 5 yıldız

      await db.collection('notifications').add({
        userId: courier.id,
        title: '⭐ Yeni Değerlendirme',
        message: `${orderNumber} numaralı teslimatınız için ${rating} yıldız değerlendirme aldınız.`,
        type: 'review',
        priority: 'low',
        isRead: false,
        createdAt: new Date(),
        data: {
          orderNumber,
          rating,
        },
      });
      sentCount++;

      console.log(`✅ ${courier.name} - 3 bildirim gönderildi`);
    }

    console.log(`\n🎉 TOPLAM ${sentCount} GERÇEKÇİ BİLDİRİM GÖNDERİLDİ!`);
    console.log('\n📱 Bildirim Türleri:');
    console.log('   📦 Yeni sipariş alındı');
    console.log('   💰 Teklif geldi / kabul edildi');
    console.log('   🚚 Sipariş alındı / teslim edildi');
    console.log('   💳 Ödeme alındı');
    console.log('   ⭐ Değerlendirme alındı');
    console.log('\n✨ Özellikler:');
    console.log('   ✓ Detaylı bildirim içeriği');
    console.log('   ✓ Sipariş numarası');
    console.log('   ✓ Tutar bilgisi');
    console.log('   ✓ Kurye/Çiçekçi isimleri');
    console.log('   ✓ Öncelik seviyeleri');
    console.log('   ✓ Tıklayarak detay görme');
    console.log('   ✓ Silme özelliği');

  } catch (error) {
    console.error('❌ HATA:', error);
    process.exit(1);
  }

  process.exit(0);
}

// Scripti çalıştır
sendOrderNotifications();
