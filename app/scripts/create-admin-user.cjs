const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

async function createAdminUser() {
  try {
    console.log('🔧 Admin kullanıcısı oluşturuluyor...');
    
    const adminEmail = 'st@gmail.com';
    const adminPassword = 'tiespist786593*';
    const adminUid = 'admin_master';
    
    // Check if user already exists
    let userRecord;
    try {
      userRecord = await auth.getUser(adminUid);
      console.log('✅ Admin kullanıcısı zaten mevcut:', adminUid);
    } catch (error) {
      // User doesn't exist, create it
      userRecord = await auth.createUser({
        uid: adminUid,
        email: adminEmail,
        password: adminPassword,
        displayName: 'Super Admin',
        emailVerified: true,
      });
      console.log('✅ Firebase Auth kullanıcısı oluşturuldu:', userRecord.uid);
    }
    
    // Create/Update Firestore document
    const adminData = {
      id: adminUid,
      email: adminEmail,
      name: 'Super Admin',
      role: 'admin',
      phone: '+90 500 000 0000',
      avatar: '',
      isActive: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      permissions: {
        canManageUsers: true,
        canVerifyUsers: true,
        canBanUsers: true,
        canManageOrders: true,
        canCancelOrders: true,
        canReassignOrders: true,
        canManagePayments: true,
        canProcessRefunds: true,
        canAdjustBalances: true,
        canViewFinancials: true,
        canManageSettings: true,
        canViewLogs: true,
        canManageNotifications: true,
      },
      lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
      loginHistory: [],
    };
    
    await db.collection('users').doc(adminUid).set(adminData, { merge: true });
    console.log('✅ Firestore admin belgesi oluşturuldu');
    
    // Also create in admins collection
    await db.collection('admins').doc(adminUid).set(adminData, { merge: true });
    console.log('✅ Admins koleksiyonuna eklendi');
    
    console.log('\n🎉 Admin kullanıcısı başarıyla oluşturuldu!');
    console.log('📧 Email:', adminEmail);
    console.log('🔐 Şifre:', adminPassword);
    console.log('🆔 UID:', adminUid);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Hata:', error);
    process.exit(1);
  }
}

createAdminUser();
