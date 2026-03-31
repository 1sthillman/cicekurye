/**
 * Firebase Test Data Seed Script
 * Bu script Firebase'e test verileri ekler
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc,
  serverTimestamp 
} from 'firebase/firestore';

// Firebase config - .env dosyasından alınacak
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Test kullanıcıları
const testUsers = [
  {
    email: 'cicekci@test.com',
    password: 'test123456',
    userData: {
      email: 'cicekci@test.com',
      name: 'Test Çiçekçi',
      role: 'flowerist',
      phone: '+90 532 123 4567',
      shopName: 'Gül Bahçesi',
      shopAddress: 'Kadıköy, İstanbul',
      shopLat: 40.9902,
      shopLng: 29.0241,
      rating: 4.8,
      totalOrders: 0,
      balance: 0,
      isActive: true,
    }
  },
  {
    email: 'kurye@test.com',
    password: 'test123456',
    userData: {
      email: 'kurye@test.com',
      name: 'Test Kurye',
      role: 'courier',
      phone: '+90 532 987 6543',
      vehicleType: 'motorcycle',
      plateNumber: '34 ABC 123',
      rating: 4.7,
      totalDeliveries: 0,
      balance: 0,
      todayEarnings: 0,
      isOnline: false,
      isActive: true,
    }
  }
];

// Test ürünleri
const testProducts = [
  {
    name: 'Kırmızı Gül Buketi',
    description: '11 adet kırmızı gül',
    status: 'published',
  },
  {
    name: 'Beyaz Lilyum',
    description: 'Premium lilyum aranjmanı',
    status: 'published',
  },
  {
    name: 'Karışık Buket',
    description: 'Mevsim çiçekleri',
    status: 'draft',
    publishDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
    publishTime: '10:00',
  }
];

async function seedData() {
  console.log('🌱 Test verileri ekleniyor...\n');

  try {
    // 1. Test kullanıcıları oluştur
    console.log('👥 Kullanıcılar oluşturuluyor...');
    
    for (const testUser of testUsers) {
      try {
        // Kullanıcıyı oluştur
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          testUser.email,
          testUser.password
        );
        
        const userId = userCredential.user.uid;
        
        // Firestore'a kullanıcı verisini ekle
        await setDoc(doc(db, 'users', userId), {
          ...testUser.userData,
          createdAt: serverTimestamp(),
        });
        
        console.log(`✅ ${testUser.email} oluşturuldu (UID: ${userId})`);
        
        // Logout
        await auth.signOut();
        
      } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
          console.log(`⚠️  ${testUser.email} zaten mevcut`);
          
          // Mevcut kullanıcıyla login ol ve Firestore'u güncelle
          try {
            const userCredential = await signInWithEmailAndPassword(
              auth,
              testUser.email,
              testUser.password
            );
            
            const userId = userCredential.user.uid;
            
            await setDoc(doc(db, 'users', userId), {
              ...testUser.userData,
              updatedAt: serverTimestamp(),
            }, { merge: true });
            
            console.log(`✅ ${testUser.email} güncellendi`);
            
            await auth.signOut();
          } catch (updateError) {
            console.error(`❌ ${testUser.email} güncellenemedi:`, updateError);
          }
        } else {
          console.error(`❌ ${testUser.email} oluşturulamadı:`, error.message);
        }
      }
    }
    
    console.log('\n');
    
    // 2. Çiçekçi ile login ol ve ürünleri ekle
    console.log('🌸 Ürünler ekleniyor...');
    
    const floweristCredential = await signInWithEmailAndPassword(
      auth,
      'cicekci@test.com',
      'test123456'
    );
    
    const floweristId = floweristCredential.user.uid;
    
    for (const product of testProducts) {
      const productRef = doc(collection(db, 'products'));
      
      await setDoc(productRef, {
        ...product,
        floweristId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      
      console.log(`✅ ${product.name} eklendi`);
    }
    
    await auth.signOut();
    
    console.log('\n');
    
    // 3. Örnek sipariş oluştur
    console.log('📦 Örnek sipariş oluşturuluyor...');
    
    await signInWithEmailAndPassword(auth, 'cicekci@test.com', 'test123456');
    
    const orderRef = doc(collection(db, 'orders'));
    
    await setDoc(orderRef, {
      orderNumber: `CK-${Date.now()}`,
      floweristId,
      floweristName: 'Gül Bahçesi',
      shopLat: 40.9902,
      shopLng: 29.0241,
      customerName: 'Ahmet Yılmaz',
      customerPhone: '+90 532 111 2233',
      deliveryAddress: 'Beşiktaş, Ortaköy Mahallesi, İstanbul',
      deliveryLat: 41.0422,
      deliveryLng: 29.0089,
      deliveryDate: new Date(),
      deliveryTimeSlot: '14:00-16:00',
      items: [
        {
          id: '1',
          name: 'Kırmızı Gül Buketi',
          description: '11 adet kırmızı gül',
          quantity: 1,
        }
      ],
      totalAmount: 0,
      deliveryFee: 0,
      maxDeliveryFee: 50,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    console.log('✅ Örnek sipariş oluşturuldu');
    
    await auth.signOut();
    
    console.log('\n');
    console.log('🎉 Test verileri başarıyla eklendi!\n');
    console.log('Test Kullanıcıları:');
    console.log('  Çiçekçi: cicekci@test.com / test123456');
    console.log('  Kurye: kurye@test.com / test123456');
    
  } catch (error) {
    console.error('❌ Hata:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Script'i çalıştır
seedData();
