/**
 * Clear Test Data Script
 * Tüm test verilerini temizler
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword,
  deleteUser as deleteAuthUser
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  getDocs,
  deleteDoc,
  doc
} from 'firebase/firestore';

// Firebase config
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function clearTestData() {
  console.log('🗑️  Test verileri temizleniyor...\n');

  try {
    // Admin olarak giriş yap
    console.log('📝 Admin girişi yapılıyor...');
    await signInWithEmailAndPassword(auth, 'cicekci@test.com', 'test123456');
    console.log('✅ Giriş başarılı\n');

    // Orders temizle
    console.log('🗑️  Orders temizleniyor...');
    const ordersSnapshot = await getDocs(collection(db, 'orders'));
    for (const docSnapshot of ordersSnapshot.docs) {
      await deleteDoc(doc(db, 'orders', docSnapshot.id));
    }
    console.log(`✅ ${ordersSnapshot.size} sipariş silindi\n`);

    // Bids temizle
    console.log('🗑️  Bids temizleniyor...');
    const bidsSnapshot = await getDocs(collection(db, 'bids'));
    for (const docSnapshot of bidsSnapshot.docs) {
      await deleteDoc(doc(db, 'bids', docSnapshot.id));
    }
    console.log(`✅ ${bidsSnapshot.size} teklif silindi\n`);

    // Products temizle
    console.log('🗑️  Products temizleniyor...');
    const productsSnapshot = await getDocs(collection(db, 'products'));
    for (const docSnapshot of productsSnapshot.docs) {
      await deleteDoc(doc(db, 'products', docSnapshot.id));
    }
    console.log(`✅ ${productsSnapshot.size} ürün silindi\n`);

    // Notifications temizle
    console.log('🗑️  Notifications temizleniyor...');
    const notificationsSnapshot = await getDocs(collection(db, 'notifications'));
    for (const docSnapshot of notificationsSnapshot.docs) {
      await deleteDoc(doc(db, 'notifications', docSnapshot.id));
    }
    console.log(`✅ ${notificationsSnapshot.size} bildirim silindi\n`);

    // Messages temizle
    console.log('🗑️  Messages temizleniyor...');
    const messagesSnapshot = await getDocs(collection(db, 'messages'));
    for (const docSnapshot of messagesSnapshot.docs) {
      await deleteDoc(doc(db, 'messages', docSnapshot.id));
    }
    console.log(`✅ ${messagesSnapshot.size} mesaj silindi\n`);

    // Test kullanıcılarını temizle (users collection'dan)
    console.log('🗑️  Test users temizleniyor...');
    const usersSnapshot = await getDocs(collection(db, 'users'));
    let deletedUsers = 0;
    for (const docSnapshot of usersSnapshot.docs) {
      const userData = docSnapshot.data();
      // Sadece test kullanıcılarını sil
      if (userData.email?.includes('test.com')) {
        await deleteDoc(doc(db, 'users', docSnapshot.id));
        deletedUsers++;
      }
    }
    console.log(`✅ ${deletedUsers} test kullanıcısı silindi\n`);

    console.log('🎉 Tüm test verileri temizlendi!');
    console.log('\n⚠️  NOT: Authentication kullanıcıları Firebase Console\'dan manuel silinmeli:');
    console.log('   https://console.firebase.google.com/project/rulopos/authentication');

  } catch (error) {
    console.error('❌ Hata:', error);
  }

  process.exit(0);
}

clearTestData();
