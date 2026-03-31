const admin = require('firebase-admin');
const path = require('path');

const serviceAccount = require(path.join(__dirname, '..', 'rulopos-firebase-adminsdk-fbsvc-f8599f3c50.json'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const auth = admin.auth();
const db = admin.firestore();

async function setupAdminAuth() {
  const email = 'st@gmail.com';
  const password = 'tiespist786593*';
  const uid = 'admin_master';

  try {
    console.log('🔐 Admin kullanıcısı kontrol ediliyor...');
    
    // Check if user exists in Auth
    try {
      const userRecord = await auth.getUser(uid);
      console.log('✅ Admin kullanıcısı zaten var:', userRecord.email);
      
      // Update password
      await auth.updateUser(uid, { password });
      console.log('✅ Şifre güncellendi');
      
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        console.log('📝 Admin kullanıcısı oluşturuluyor...');
        
        // Create user with specific UID
        await auth.createUser({
          uid: uid,
          email: email,
          password: password,
          displayName: 'Super Admin',
          emailVerified: true,
        });
        
        console.log('✅ Admin kullanıcısı oluşturuldu');
      } else {
        throw error;
      }
    }

    // Set custom claims
    await auth.setCustomUserClaims(uid, { admin: true, role: 'admin' });
    console.log('✅ Admin yetkileri ayarlandı');

    console.log('\n🎉 Admin kurulumu tamamlandı!');
    console.log('\n📧 Email: st@gmail.com');
    console.log('🔑 Password: tiespist786593*');
    console.log('🆔 UID: admin_master');

  } catch (error) {
    console.error('❌ Hata:', error);
  } finally {
    process.exit(0);
  }
}

setupAdminAuth();
