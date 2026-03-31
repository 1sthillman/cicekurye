import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flower2, ArrowLeft } from 'lucide-react';
import { AppProvider, useAuth, useUI } from '@/store';
import { LoginForm } from '@/components/auth';
import { EnhancedRegisterForm } from '@/components/auth/EnhancedRegisterForm';
import { RoleSelectionModal } from '@/components/auth/RoleSelectionModal';
import { SetPasswordModal } from '@/components/auth/SetPasswordModal';
import { Sidebar, Header, BottomNav } from '@/components/layout';
import { ToastProvider, showToast } from '@/components/common/ToastProvider';
import { LoadingScreen, IntroVideo } from '@/components/common';
import { FloatingPetals, CourierSpeedLines } from '@/components/common/FlowerAnimation';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { FloweristDashboard, FloweristOrders, FloweristPayments, FloweristInventory } from '@/components/flowerist';
import { CourierDashboard, CourierAvailableOrders, CourierEarnings } from '@/components/courier';
import { StoreView } from '@/components/store';
import { ProfilePage } from '@/components/profile/ProfilePage';
import { HelpCenter } from '@/components/help';
import { MyDeliveries } from '@/components/deliveries/MyDeliveries';
import { MessagesPage } from '@/components/messages/MessagesPage';
import { NotificationsPage } from '@/components/notifications/NotificationsPage';
import { NotificationSystem } from '@/components/notifications/NotificationSystem';
import { WalletDashboard } from '@/components/wallet/WalletDashboard';
import { PaymentHistory } from '@/components/payments/PaymentHistory';
import { BankInfoSetup } from '@/components/courier/BankInfoSetup';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { cn } from '@/lib/utils';
import { initHybridSystem } from '@/services/hybridDataService';
import { initOptimizationService } from '@/services/firebaseOptimizationService';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, updatePassword } from 'firebase/auth';

// Auth Screen Component
function AuthScreen() {
  const [authMode, setAuthMode] = useState<'select' | 'login' | 'register'>('select');
  const [isLoading, setIsLoading] = useState(false);
  const [showRoleSelection, setShowRoleSelection] = useState(false);
  const [showPasswordSetup, setShowPasswordSetup] = useState(false);
  const [pendingGoogleUser, setPendingGoogleUser] = useState<any>(null);
  const [googleUserEmail, setGoogleUserEmail] = useState('');
  const { login } = useAuth();

  // Initialize hybrid system on mount
  useEffect(() => {
    initHybridSystem().then(() => {

    });
    initOptimizationService();
    
    // Check for Google redirect result
    const checkRedirectResult = async () => {
      try {
        const { handleRedirectResult } = await import('@/lib/firebase');
        const { default: userService } = await import('@/services/userService');
        
        const firebaseUser = await handleRedirectResult();
        
        if (firebaseUser) {
          // Google redirect'ten döndü
          let userData = await userService.getUserById(firebaseUser.uid);
          
          if (!userData) {
            // Yeni kullanıcı - rol seçimi göster
            setPendingGoogleUser(firebaseUser);
            setShowRoleSelection(true);
          } else {
            // Mevcut kullanıcı - direkt giriş yap
            login(userData, (userData.role || 'flowerist') as 'flowerist' | 'courier');
            showToast.success('Google ile giriş başarılı!', 'Hoş geldiniz');
          }
        }
      } catch (error) {
        console.error('Redirect result error:', error);
      }
    };
    
    checkRedirectResult();
  }, []);

  const handleLogin = async (email: string, password: string) => {
    setIsLoading(true);
    
    try {
      // Check for admin credentials first
      const { default: adminAuthService } = await import('@/services/adminAuthService');
      
      if (adminAuthService.isAdminCredentials(email, password)) {
        // Admin login - authenticate with Firebase first
        const { loginUser } = await import('@/lib/firebase');
        const { default: userService } = await import('@/services/userService');
        
        try {
          const firebaseUser = await loginUser(email, password);
          const userData = await userService.getUserById(firebaseUser.uid);
          
          if (userData && userData.role === 'admin') {
            adminAuthService.setAdminSession();
            login(userData, 'admin');
            showToast.success('Admin girişi başarılı!', 'Hoş geldiniz');
            setIsLoading(false);
            return;
          }
        } catch (error) {
          console.error('Admin Firebase auth error:', error);
          showToast.error('Admin girişi başarısız', 'Firebase kimlik doğrulaması gerekli');
          setIsLoading(false);
          return;
        }
      }

      // Regular user login
      const { loginUser } = await import('@/lib/firebase');
      const { default: userService } = await import('@/services/userService');
      
      const firebaseUser = await loginUser(email, password);
      const userData = await userService.getUserById(firebaseUser.uid);
      
      if (userData) {
        login(userData, (userData.role || 'flowerist') as 'flowerist' | 'courier');
        showToast.success('Giris basarili!', 'Hos geldiniz');
        
        // Initialize push notifications (Native + Web)
        const { pushNotificationService } = await import('@/services/pushNotificationService');
        const { fcmService } = await import('@/services/fcmService');
        
        // Native push (Capacitor)
        pushNotificationService.initialize(userData.id, userData.role as 'flowerist' | 'courier');
        
        // Web push (FCM)
        fcmService.initialize(userData.id, userData.role as 'flowerist' | 'courier')
          .then(success => {
            if (success) {
              console.log('✅ FCM initialized');
            }
          })
          .catch(err => console.warn('FCM init failed:', err));
        
        // Prefetch user data in background
        const { prefetchService } = await import('@/services/prefetchService');
        prefetchService.prefetchUserData(userData.id, userData.role as 'flowerist' | 'courier');
      } else {
        showToast.error('Kullanici bulunamadi');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      showToast.error('Giris basarisiz', error.message || 'Email veya sifre hatali');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (data: any) => {
    setIsLoading(true);
    
    try {
      const { registerUser } = await import('@/lib/firebase');
      const { default: userService } = await import('@/services/userService');
      
      // Upload ID card images to base64
      const idCardFrontBase64 = data.idCardFront ? await fileToBase64(data.idCardFront) : '';
      const idCardBackBase64 = data.idCardBack ? await fileToBase64(data.idCardBack) : '';
      
      const firebaseUser = await registerUser(data.email, data.password, data.name);
      
      const newUserData = {
        email: data.email,
        name: data.name,
        phone: data.phone,
        role: data.role!,
        avatar: '',
        isActive: true,
        createdAt: new Date(),
        tcNo: data.tcNo,
        idCardFront: idCardFrontBase64,
        idCardBack: idCardBackBase64,
        termsAcceptedAt: new Date(),
        privacyAcceptedAt: new Date(),
        kvkkAcceptedAt: new Date(),
        ...(data.role === 'flowerist' ? {
          shopName: data.shopName || '',
          shopAddress: '',
          shopLat: 0,
          shopLng: 0,
          rating: 0,
          totalOrders: 0,
          balance: 0,
        } : {
          vehicleType: 'motorcycle' as const,
          plateNumber: '',
          currentLat: 0,
          currentLng: 0,
          isOnline: false,
          rating: 0,
          totalDeliveries: 0,
          balance: 0,
          todayEarnings: 0,
        }),
      };
      
      await userService.createUser(firebaseUser.uid, newUserData as any);
      const userData = await userService.getUserById(firebaseUser.uid);
      
      if (userData) {
        login(userData, data.role!);
        showToast.flowerSuccess('Kayıt başarılı! Hoş geldiniz.');
      }
    } catch (error: any) {
      console.error('Register error:', error);
      
      // Email zaten kullanımda hatası
      if (error.code === 'auth/email-already-in-use') {
        showToast.error(
          'Bu email zaten kayıtlı', 
          'Lütfen giriş yapın veya farklı bir email kullanın'
        );
      } else if (error.code === 'auth/weak-password') {
        showToast.error('Zayıf şifre', 'Şifre en az 6 karakter olmalıdır');
      } else if (error.code === 'auth/invalid-email') {
        showToast.error('Geçersiz email', 'Lütfen geçerli bir email adresi girin');
      } else {
        showToast.error('Kayıt başarısız', error.message || 'Bir hata oluştu');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    
    try {
      // Firebase Google login
      const { loginWithGoogle } = await import('@/lib/firebase');
      const { default: userService } = await import('@/services/userService');
      
      const firebaseUser = await loginWithGoogle();
      
      if (!firebaseUser) {
        setIsLoading(false);
        return;
      }
      
      // Check if user exists in Firestore
      let userData = await userService.getUserById(firebaseUser.uid);
      
      if (!userData) {
        // Yeni kullanıcı - rol seçimi göster
        setPendingGoogleUser(firebaseUser);
        setGoogleUserEmail(firebaseUser.email || '');
        setShowRoleSelection(true);
        setIsLoading(false);
      } else {
        // Mevcut kullanıcı - direkt giriş yap
        login(userData, (userData.role || 'flowerist') as 'flowerist' | 'courier');
        showToast.success('Google ile giriş başarılı!', 'Hoş geldiniz');
        
        // Google ile giriş yapan kullanıcıya şifre belirleme öner
        // Sadece Google provider'ı varsa ve şifre yoksa
        if (firebaseUser.providerData.length === 1 && firebaseUser.providerData[0].providerId === 'google.com') {
          setGoogleUserEmail(firebaseUser.email || '');
          setPendingGoogleUser(firebaseUser);
          setShowPasswordSetup(true);
        }
        
        setIsLoading(false);
      }
    } catch (error: any) {
      console.error('Google login error:', error);
      showToast.error('Google ile giriş başarısız', error.message || 'Lütfen tekrar deneyin');
      setIsLoading(false);
    }
  };

  const handleRoleSelection = async (role: 'flowerist' | 'courier') => {
    if (!pendingGoogleUser) return;
    
    setIsLoading(true);
    
    try {
      const { default: userService } = await import('@/services/userService');
      
      // Minimal bilgilerle kullanıcı oluştur - kimlik doğrulama profilde yapılacak
      const newUserData = {
        email: pendingGoogleUser.email || '',
        name: pendingGoogleUser.displayName || '',
        phone: '',
        role: role,
        avatar: pendingGoogleUser.photoURL || '',
        isActive: true,
        createdAt: new Date(),
        // Kimlik bilgileri boş - profilde doldurulacak
        tcNo: '',
        idCardFront: '',
        idCardBack: '',
        idVerified: false,
        termsAccepted: false,
        ...(role === 'flowerist' ? {
          shopName: '',
          shopAddress: '',
          shopLat: 0,
          shopLng: 0,
          rating: 0,
          totalOrders: 0,
          balance: 0,
        } : {
          vehicleType: 'motorcycle' as const,
          plateNumber: '',
          currentLat: 0,
          currentLng: 0,
          isOnline: false,
          rating: 0,
          totalDeliveries: 0,
          balance: 0,
          todayEarnings: 0,
        }),
      };
      
      await userService.createUser(pendingGoogleUser.uid, newUserData as any);
      const userData = await userService.getUserById(pendingGoogleUser.uid);
      
      if (userData) {
        // Rol seçimini kapat
        setShowRoleSelection(false);
        
        // ÖNEMLİ: Henüz login() çağırma! Önce şifre belirlenecek
        // Şifre belirleme modalını ZORUNLU olarak göster
        setGoogleUserEmail(pendingGoogleUser.email || '');
        setShowPasswordSetup(true);
        
        showToast.success('Rol seçildi!', 'Lütfen şifrenizi belirleyin');
      }
    } catch (error: any) {
      console.error('Role selection error:', error);
      showToast.error('Kayıt başarısız', error.message || 'Bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetPassword = async (password: string) => {
    if (!pendingGoogleUser) return;
    
    try {
      const { default: userService } = await import('@/services/userService');
      
      // Firebase Authentication'da şifre belirle
      await updatePassword(pendingGoogleUser, password);
      
      // Şifre belirlendikten SONRA kullanıcıyı giriş yaptır
      const userData = await userService.getUserById(pendingGoogleUser.uid);
      
      if (userData) {
        login(userData, (userData.role || 'flowerist') as 'flowerist' | 'courier');
        showToast.success('Şifre başarıyla kaydedildi!', 'Artık email ve şifre ile de giriş yapabilirsiniz');
      }
      
      setPendingGoogleUser(null);
      setGoogleUserEmail('');
    } catch (error: any) {
      console.error('Set password error:', error);
      throw new Error(error.message || 'Şifre belirlenirken hata oluştu');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] flex items-center justify-center p-3 sm:p-4 relative overflow-hidden">
      {/* Animated Background - GPU Optimized */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Gradient Orbs - GPU Accelerated */}
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          style={{ 
            willChange: 'transform',
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden'
          }}
          className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            scale: [1.1, 1, 1.1],
            rotate: [360, 180, 0],
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          style={{ 
            willChange: 'transform',
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden'
          }}
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-pink-500/20 to-rose-500/20 rounded-full blur-3xl"
        />
        
        {/* Grid Pattern - Static */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
        
        {/* Floating Particles - Mobile: 4, Desktop: 8 */}
        {Array.from({ length: typeof window !== 'undefined' && window.innerWidth < 768 ? 4 : 8 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920),
              y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1080),
              scale: Math.random() * 0.5 + 0.5,
            }}
            animate={{ 
              y: [null, Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1080)],
              x: [null, Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920)],
            }}
            transition={{ 
              duration: Math.random() * 20 + 20,
              repeat: Infinity,
              ease: "linear"
            }}
            style={{ 
              willChange: 'transform',
              transform: 'translateZ(0)'
            }}
            className="absolute w-1 h-1 bg-white/20 rounded-full"
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{ 
          willChange: 'transform, opacity',
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden'
        }}
        className="relative w-full max-w-md z-10"
      >
        {/* Glow Effect - GPU Accelerated */}
        <div 
          className="absolute -inset-1 bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-500 rounded-3xl blur-xl opacity-20 animate-pulse"
          style={{ 
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden'
          }}
        />
        
        <div className="relative bg-slate-900/90 backdrop-blur-2xl rounded-2xl sm:rounded-3xl shadow-2xl border border-white/10 overflow-hidden">
          <div className="p-4 sm:p-6 pb-0">
            <AnimatePresence mode="wait">
              {authMode === 'select' ? (
                <motion.div
                  key="select-header"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 150, damping: 12, duration: 0.4 }}
                    style={{ 
                      willChange: 'transform',
                      transform: 'translateZ(0)',
                      backfaceVisibility: 'hidden'
                    }}
                    className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4"
                  >
                    <div 
                      className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl blur-lg opacity-50 animate-pulse"
                      style={{ transform: 'translateZ(0)' }}
                    />
                    <div className="relative w-full h-full rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-2xl">
                      <Flower2 className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                    </div>
                  </motion.div>
                  <h1 className="text-xl sm:text-3xl font-bold bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text text-transparent">
                    ÇiçekKurye
                  </h1>
                  <p className="text-sm sm:text-base text-slate-400 mt-2">Hoş geldiniz! Devam etmek için giriş yapın</p>
                  <p className="text-xs text-slate-500 mt-1">Test: cicekci@test.com veya kurye@test.com</p>
                </motion.div>
              ) : (
                <motion.div
                  key="auth-header"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <button
                    onClick={() => setAuthMode('select')}
                    className="flex items-center gap-2 text-slate-400 hover:text-emerald-400 transition-colors mb-4 group"
                  >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span className="text-sm">Geri</span>
                  </button>
                  <div className="flex items-center gap-3 mb-4">
                    <motion.div 
                      initial={{ rotate: -90, scale: 0 }}
                      animate={{ rotate: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 150, duration: 0.4 }}
                      style={{ 
                        willChange: 'transform',
                        transform: 'translateZ(0)',
                        backfaceVisibility: 'hidden'
                      }}
                      className="relative w-10 h-10 sm:w-12 sm:h-12"
                    >
                      <div 
                        className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl blur-md opacity-50"
                        style={{ transform: 'translateZ(0)' }}
                      />
                      <div className="relative w-full h-full rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                        <Flower2 className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                      </div>
                    </motion.div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-white">
                        {authMode === 'login' ? 'Giriş Yap' : 'Hesap Oluştur'}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-400">
                        ÇiçekKurye'ye hoş geldiniz
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="p-4 sm:p-6">
            <AnimatePresence mode="wait">
              {authMode === 'select' && (
                <motion.div
                  key="select"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-3"
                >
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setAuthMode('login')}
                    style={{ 
                      willChange: 'transform',
                      transform: 'translateZ(0)'
                    }}
                    className="relative w-full p-4 rounded-xl overflow-hidden group"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-green-600" />
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="relative text-white font-semibold">Giriş Yap</span>
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setAuthMode('register')}
                    style={{ 
                      willChange: 'transform',
                      transform: 'translateZ(0)'
                    }}
                    className="relative w-full p-4 rounded-xl border-2 border-emerald-500/50 text-emerald-400 font-semibold hover:bg-emerald-500/10 transition-all group overflow-hidden"
                  >
                    <span className="relative">Hesap Oluştur</span>
                  </motion.button>
                </motion.div>
              )}

              {authMode === 'login' && (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <LoginForm 
                    onSubmit={handleLogin} 
                    onGoogleLogin={handleGoogleLogin}
                    isLoading={isLoading} 
                  />
                  
                  <div className="mt-6 text-center">
                    <p className="text-sm text-slate-400">
                      Hesabiniz yok mu?{' '}
                      <button 
                        onClick={() => setAuthMode('register')}
                        className="text-emerald-400 font-medium hover:text-emerald-300 transition-colors"
                      >
                        Kaydolun
                      </button>
                    </p>
                  </div>
                </motion.div>
              )}

              {authMode === 'register' && (
                <motion.div
                  key="register"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="max-h-[60vh] sm:max-h-[500px] overflow-y-auto custom-scrollbar-dark pr-2"
                >
                  <EnhancedRegisterForm 
                    onSubmit={handleRegister} 
                    isLoading={isLoading}
                    googleUser={pendingGoogleUser}
                    onGoogleLogin={handleGoogleLogin}
                  />
                  
                  <div className="mt-6 text-center">
                    <p className="text-sm text-slate-400">
                      Zaten hesabiniz var mi?{' '}
                      <button 
                        onClick={() => {
                          setAuthMode('login');
                          setPendingGoogleUser(null);
                        }}
                        className="text-emerald-400 font-medium hover:text-emerald-300 transition-colors"
                      >
                        Giris yapin
                      </button>
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center text-xs sm:text-sm text-slate-500 mt-4 sm:mt-6 px-4"
        >
          Devam ederek{' '}
          <a href="#" className="text-emerald-400 hover:text-emerald-300 transition-colors">Kullanım Koşulları</a>
          {' '}ve{' '}
          <a href="#" className="text-emerald-400 hover:text-emerald-300 transition-colors">Gizlilik Politikası</a>
          {' '}nı kabul etmiş olursunuz
        </motion.p>
      </motion.div>

      {/* Role Selection Modal */}
      <RoleSelectionModal
        isOpen={showRoleSelection}
        onClose={() => {
          setShowRoleSelection(false);
          setPendingGoogleUser(null);
        }}
        onSelectRole={handleRoleSelection}
        userName={pendingGoogleUser?.displayName}
      />

      {/* Set Password Modal */}
      <SetPasswordModal
        isOpen={showPasswordSetup}
        onClose={() => {
          setShowPasswordSetup(false);
          setPendingGoogleUser(null);
          setGoogleUserEmail('');
        }}
        onSetPassword={handleSetPassword}
        userEmail={googleUserEmail}
        isRequired={true}
      />
    </div>
  );
}

function Dashboard() {
  const { userRole } = useAuth();
  const { activeTab } = useUI();

  // Admin Views
  if (userRole === 'admin') {
    return <AdminDashboard />;
  }

  // Flowerist Views
  if (userRole === 'flowerist') {
    switch (activeTab) {
      case 'dashboard':
        return <FloweristDashboard />;
      case 'orders':
        return <FloweristOrders />;
      case 'customers':
        return <FloweristOrders />; // TODO: Create separate Customers component
      case 'inventory':
        return <FloweristInventory />;
      case 'deliveries':
        return <FloweristOrders />; // Shows orders with delivery status
      case 'payments':
        return <FloweristPayments />;
      case 'wallet':
        return <WalletDashboard />;
      case 'payment-history':
        return <PaymentHistory />;
      case 'store':
        return <StoreView />;
      case 'messages':
        return <MessagesPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'reports':
        return <FloweristPayments />; // Payments page has reports
      case 'profile':
        return <ProfilePage />;
      case 'help':
        return <HelpCenter />;
      default:
        return <FloweristDashboard />;
    }
  }

  // Courier Views
  if (userRole === 'courier') {
    switch (activeTab) {
      case 'dashboard':
        return <CourierDashboard />;
      case 'available':
        return <CourierAvailableOrders />;
      case 'my-deliveries':
        return <MyDeliveries />;
      case 'earnings':
        return <CourierEarnings />;
      case 'bank-info':
        return <BankInfoSetup />;
      case 'payment-history':
        return <PaymentHistory />;
      case 'store':
        return <StoreView />;
      case 'messages':
        return <MessagesPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'help':
        return <HelpCenter />;
      default:
        return <CourierDashboard />;
    }
  }

  return null;
}

function AppContent() {
  const { isAuthenticated, userRole, login, user } = useAuth();
  const { sidebarOpen } = useUI();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Session persistence - Firebase auth state listener
  useEffect(() => {
    const checkRedirectResult = async () => {
      try {
        const { handleRedirectResult } = await import('@/lib/firebase');
        const { default: userService } = await import('@/services/userService');
        
        const firebaseUser = await handleRedirectResult();
        
        if (firebaseUser && !isAuthenticated) {
          // Google redirect'ten döndü
          let userData = await userService.getUserById(firebaseUser.uid);
          
          if (userData) {
            // Mevcut kullanıcı
            login(userData, (userData.role || 'flowerist') as 'flowerist' | 'courier');
            showToast.success('Google ile giriş başarılı!', 'Hoş geldiniz');
          }
          // Yeni kullanıcı için rol seçimi AuthScreen'de handle edilecek
        }
      } catch (error) {
        console.error('Redirect result error:', error);
      }
    };
    
    checkRedirectResult();
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && !isAuthenticated) {
        // User is signed in but not in app state - restore session
        try {
          const { default: userService } = await import('@/services/userService');
          const userData = await userService.getUserById(firebaseUser.uid);
          
          if (userData) {
            login(userData, (userData.role || 'flowerist') as 'flowerist' | 'courier');

            // Prefetch user data in background
            const { prefetchService } = await import('@/services/prefetchService');
            prefetchService.prefetchUserData(userData.id, userData.role as 'flowerist' | 'courier');
            
            // Start location tracking for couriers
            if (userData.role === 'courier') {
              const { locationService } = await import('@/services/locationService');
              const result = await locationService.requestLocationPermission(userData.id);
              if (result.granted) {

                showToast.courierSuccess('Konum takibi aktif');
              } else {
                console.warn('⚠️ Konum izni alınamadı:', result.message);
                showToast.error('Konum izni gerekli', result.message);
              }
            }
          }
        } catch (error) {
          console.error('Session restore error:', error);
        }
      }
      setIsInitializing(false);
    });

    return () => unsubscribe();
  }, [isAuthenticated, login]);

  // Continuous location tracking for couriers
  useEffect(() => {
    if (isAuthenticated && userRole === 'courier') {
      const startTracking = async () => {
        const { locationService } = await import('@/services/locationService');
        
        // Request permission if not already granted
        if (!locationService.isTrackingActive()) {
          const result = await locationService.requestLocationPermission();
          if (!result.granted) {
            showToast.error('Konum izni gerekli', result.message);
            return;
          }
        }

        // Start watching
        locationService.startWatching((position) => {
          // Location updates are logged in locationService
          // You can add additional logic here if needed
        });

      };

      startTracking();

      // Cleanup on unmount or role change
      return () => {
        // Don't stop tracking - keep it running in background

      };
    }
  }, [isAuthenticated, userRole]);

  if (isInitializing) {
    return <LoadingScreen type={userRole || 'flowerist'} message="Yükleniyor..." />;
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  // Kimlik doğrulaması artık profil sayfasından yapılacak
  // Kullanıcı direkt panele girebilir

  // Admin gets its own layout - no Sidebar, Header, or BottomNav
  if (userRole === 'admin') {
    return <Dashboard />;
  }

  // Regular users (flowerist/courier) get the normal layout
  return (
    <div className="min-h-screen bg-[#faf9f6] dark:bg-gradient-to-br dark:from-[#0f172a] dark:via-[#1e293b] dark:to-[#0f172a] transition-colors duration-500">
      {/* Animated Background for Dark Mode - GPU Optimized */}
      <div className="hidden dark:block fixed inset-0 overflow-hidden pointer-events-none">
        {/* Gradient Orbs - GPU Accelerated */}
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            scale: [1.1, 1, 1.1],
            rotate: [360, 180, 0],
          }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          style={{ 
            willChange: 'transform',
            transform: 'translateZ(0)',
            backfaceVisibility: 'hidden'
          }}
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-pink-500/20 to-rose-500/20 rounded-full blur-3xl"
        />
        
        {/* Grid Pattern - Static */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
        
        {/* Floating Particles - Mobile: 4, Desktop: 8 */}
        {Array.from({ length: typeof window !== 'undefined' && window.innerWidth < 768 ? 4 : 8 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ 
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920),
              y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1080),
              scale: Math.random() * 0.5 + 0.5,
            }}
            animate={{ 
              y: [null, Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1080)],
              x: [null, Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1920)],
            }}
            transition={{ 
              duration: Math.random() * 20 + 20,
              repeat: Infinity,
              ease: "linear"
            }}
            style={{ 
              willChange: 'transform',
              transform: 'translateZ(0)'
            }}
            className="absolute w-1 h-1 bg-white/20 rounded-full"
          />
        ))}
      </div>

      {/* Background Animation based on role (light mode only) */}
      <div className="dark:hidden">
        {userRole === 'flowerist' && <FloatingPetals />}
        {userRole === 'courier' && <CourierSpeedLines />}
      </div>
      
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className="hidden lg:block">
        <Sidebar 
          isMobileOpen={false} 
          onMobileClose={() => {}} 
        />
      </div>
      
      {/* Mobile Header */}
      <div className="lg:hidden">
        <Header onMenuClick={() => {}} />
      </div>
      
      {/* Bottom Navigation - Mobile only */}
      <BottomNav />
      
      {/* Notification System - Popup notifications */}
      <NotificationSystem />
      
      <main 
        className={cn(
          'transition-all duration-300 relative z-10',
          'pt-16 pb-20 lg:pb-6', // Mobile: header top + bottom nav, Desktop: just padding
          'lg:pt-6',
          'lg:ml-0',
          sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'
        )}
        style={{ perspective: '2000px', perspectiveOrigin: 'center top' }}
      >
        <div className="p-3 sm:p-4 lg:p-6 max-w-7xl mx-auto">
          <Dashboard />
        </div>
      </main>
    </div>
  );
}

function App() {
  // Her girişte intro göster
  const [showIntro, setShowIntro] = useState(true);
  const [isContentReady, setIsContentReady] = useState(false);

  // Video oynarken arka planda içeriği yükle
  useEffect(() => {
    // Kısa bir gecikme sonrası arka planda yükle
    const timer = setTimeout(() => {
      setIsContentReady(true);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  return (
    <ThemeProvider>
      <AppProvider>
        <ToastProvider />
        {/* Video görünürken arka planda AppContent render et */}
        <div style={{ display: showIntro ? 'none' : 'block' }}>
          {isContentReady && <AppContent />}
        </div>
        {showIntro && <IntroVideo onComplete={handleIntroComplete} />}
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
