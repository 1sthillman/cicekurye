const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function setupAdminRole() {
  try {
    console.log('🔍 Looking for admin user with email: st@gmail.com');
    
    // Find user by email
    const usersSnapshot = await db.collection('users')
      .where('email', '==', 'st@gmail.com')
      .get();
    
    if (usersSnapshot.empty) {
      console.log('❌ No user found with email st@gmail.com');
      console.log('📝 Please create an account with this email first, then run this script again.');
      process.exit(1);
    }
    
    const userDoc = usersSnapshot.docs[0];
    const userId = userDoc.id;
    const userData = userDoc.data();
    
    console.log(`✅ Found user: ${userData.name} (${userId})`);
    console.log(`📧 Email: ${userData.email}`);
    console.log(`👤 Current role: ${userData.role}`);
    
    // Update user role to admin
    await db.collection('users').doc(userId).update({
      role: 'admin',
      isAdmin: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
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
      }
    });
    
    console.log('✅ User role updated to admin');
    console.log('🎉 Admin setup complete!');
    console.log('');
    console.log('You can now log in with:');
    console.log('  Email: st@gmail.com');
    console.log('  Password: tiespist786593*');
    
  } catch (error) {
    console.error('❌ Error setting up admin role:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

setupAdminRole();
