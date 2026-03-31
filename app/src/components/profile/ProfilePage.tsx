import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Camera, 
  MapPin, 
  Phone, 
  Mail, 
  Store, 
  Bike, 
  Star,
  Calendar,
  Package,
  TrendingUp,
  Edit2,
  Check,
  X,
  Upload,
  Settings as SettingsIcon,
  Shield,
  Bell,
  Moon,
  Globe,
  Eye,
  Volume2,
  MessageSquare,
  Navigation,
  Loader2,
  FileText,
  IdCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/store';
import { useTheme } from '@/contexts/ThemeContext';
import { showToast } from '@/components/common/ToastProvider';
import { CardBloom } from '@/components/common/FlowerAnimation';
import { IDCardScanner } from '@/components/auth/IDCardScanner';
import { VerificationRequired } from '@/components/auth/VerificationRequired';
import { subscribeToDocument } from '@/lib/firebase';
import { orderService } from '@/services/orderService';
import { cn } from '@/lib/utils';
import imageCompression from 'browser-image-compression';
import { geocodingService } from '@/services/geocodingService';
import type { Order } from '@/types';

export function ProfilePage() {
  const { user, userRole } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [userData, setUserData] = useState<any>(user);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Verification modal state
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  // Listen to orders for real stats
  useEffect(() => {
    if (!user?.id || !userRole) return;

    const unsubscribe = orderService.subscribeToOrders(
      user.id,
      userRole as 'flowerist' | 'courier',
      (updatedOrders) => {
        setOrders(updatedOrders);
      }
    );

    return () => unsubscribe();
  }, [user?.id, userRole]);

  // Listen to user data changes
  useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = subscribeToDocument('users', user.id, (updatedUser: any) => {
      if (updatedUser) {
        setUserData(updatedUser);
      }
    });

    return () => unsubscribe();
  }, [user?.id]);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    shopName: (user as any)?.shopName || '',
    shopAddress: (user as any)?.shopAddress || '',
    vehicleType: (user as any)?.vehicleType || 'motorcycle',
    plateNumber: (user as any)?.plateNumber || '',
  });

  // Settings state - Load from user on mount
  const [notifications, setNotifications] = useState({
    push: true,
    email: true,
    sms: false,
    sound: true,
  });

  const [location, setLocation] = useState<{
    lat: number;
    lng: number;
    address: string;
  } | null>(null);

  const [privacy, setPrivacy] = useState({
    shareLocation: true,
    showOnlineStatus: true,
    allowReviews: true,
  });

  const [language, setLanguage] = useState('tr');
  const [isLocating, setIsLocating] = useState(false);
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // ID Card state
  const [idCardFront, setIdCardFront] = useState<File | null>(null);
  const [idCardBack, setIdCardBack] = useState<File | null>(null);
  const [isUploadingId, setIsUploadingId] = useState(false);

  // Load user settings and location on mount
  useState(() => {
    if (user) {
      // Load location
      if (userRole === 'flowerist') {
        const floweristUser = user as any;
        if (floweristUser.shopLat && floweristUser.shopLng) {
          setLocation({
            lat: floweristUser.shopLat,
            lng: floweristUser.shopLng,
            address: floweristUser.shopAddress || '',
          });
        }
      } else if (userRole === 'courier') {
        const courierUser = user as any;
        if (courierUser.currentLat && courierUser.currentLng) {
          setLocation({
            lat: courierUser.currentLat,
            lng: courierUser.currentLng,
            address: 'Kurye konumu',
          });
        }
      }
      
      // Load settings from user
      const userSettings = (user as any).settings;
      if (userSettings) {
        if (userSettings.notifications) {
          setNotifications(userSettings.notifications);
        }
        if (userSettings.appearance) {
          setLanguage(userSettings.appearance.language || 'tr');
        }
        if (userSettings.privacy) {
          setPrivacy(userSettings.privacy);
        }
      }
    }
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast.error('Gecersiz dosya', 'Sadece gorsel dosyalari yukleyebilirsiniz');
      return;
    }

    setIsUploading(true);
    try {
      // Aggressive compression - accept any size
      const options = {
        maxSizeMB: 0.5, // 500KB max for avatars
        maxWidthOrHeight: 800,
        useWebWorker: true,
        fileType: 'image/jpeg',
        initialQuality: 0.8,
      };
      
      const compressedFile = await imageCompression(file, options);
      const previewUrl = URL.createObjectURL(compressedFile);
      setAvatar(previewUrl);
      
      showToast.success('Profil fotografi yuklendi', `Orijinal: ${(file.size / 1024 / 1024).toFixed(2)} MB → Sıkıştırılmış: ${(compressedFile.size / 1024).toFixed(0)} KB`);
    } catch (error) {
      console.error('Avatar upload error:', error);
      showToast.error('Fotograf yuklenirken hata olustu');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = () => {
    showToast.success('Profil bilgileri güncellendi');
    setIsEditing(false);
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      showToast.error('Tarayıcınız konum desteklemiyor');
      return;
    }

    setIsLocating(true);
    showToast.success('Konum aliniyor...', 'Lutfen bekleyin');
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        // GERÇEK REVERSE GEOCODING - Koordinattan adres bul
        try {
          const address = await geocodingService.reverseGeocode(latitude, longitude);
          setLocation({
            lat: latitude,
            lng: longitude,
            address: address, // GERÇEK ADRES!
          });
          
          setIsLocating(false);
          showToast.success('Konum ve adres başarıyla alındı!', address);
        } catch (error) {
          console.error('❌ Reverse geocoding hatası:', error);
          // Hata durumunda koordinatları göster
          const fallbackAddress = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
          
          setLocation({
            lat: latitude,
            lng: longitude,
            address: fallbackAddress,
          });
          
          setIsLocating(false);
          showToast.success('Konum alındı', 'Adresi manuel düzenleyebilirsiniz');
        }
      },
      (error) => {
        setIsLocating(false);
        
        let errorMessage = 'Konum alinamadi';
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = 'Konum izni reddedildi. Lutfen tarayici ayarlarindan konum iznini acin.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = 'Konum bilgisi kullanilamiyor.';
        } else if (error.code === error.TIMEOUT) {
          errorMessage = 'Konum alma zaman asimina ugradi.';
        }
        
        showToast.error('Konum Hatasi', errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handleRequestLocationPermission = async () => {
    try {
      const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      
      if (result.state === 'granted') {
        showToast.success('Konum izni zaten verilmis');
        handleGetLocation();
      } else if (result.state === 'prompt') {
        showToast.success('Konum izni isteniyor...', 'Lutfen izin verin');
        handleGetLocation();
      } else {
        showToast.error('Konum izni reddedildi', 'Lutfen tarayici ayarlarindan konum iznini acin');
      }
    } catch (error) {
      // Fallback: Direkt konum iste
      handleGetLocation();
    }
  };

  const handleRequestNotificationPermission = async () => {
    // Android'de Capacitor native push notifications kullanılıyor
    // Web'de toast notification göster
    showToast.info('Bildirimler Android uygulamasinda otomatik aktiftir', 'Mobil Uygulama');
    setNotifications(prev => ({ ...prev, push: true }));
  };

  const handleSaveLocation = async () => {
    if (!location || !user?.id) {
      showToast.error('Konum bilgisi eksik');
      return;
    }

    if (!location.address.trim()) {
      showToast.error('Lutfen acik adres girin');
      return;
    }

    setIsSavingLocation(true);

    try {
      const { default: userService } = await import('@/services/userService');
      
      if (userRole === 'flowerist') {
        await userService.updateFloweristLocation(user.id, location);
        showToast.success('Dükkan konumu kaydedildi!');
      } else {
        await userService.updateCourierLocation(user.id, {
          lat: location.lat,
          lng: location.lng,
        });
        showToast.courierSuccess('Konumunuz kaydedildi!');
      }
    } catch (error: any) {
      console.error('Location save error:', error);
      showToast.error('Konum kaydedilemedi', error.message || 'Bir hata olustu');
    } finally {
      setIsSavingLocation(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!user?.id) {
      showToast.error('Kullanici bilgisi bulunamadi');
      return;
    }

    setIsSavingSettings(true);
    
    try {
      const { default: userService } = await import('@/services/userService');
      
      // Tüm ayarları Firebase'e kaydet
      await userService.updateUserSettings(user.id, {
        notifications,
        appearance: { 
          darkMode: isDark, 
          language: language,
          compactView: false 
        },
        privacy,
      });
      
      // Dil değişikliğini localStorage'a kaydet
      localStorage.setItem('language', language);
      
      showToast.success('Tum ayarlar kaydedildi!');
    } catch (error: any) {
      console.error('Settings save error:', error);
      showToast.error('Ayarlar kaydedilemedi', error.message || 'Bir hata olustu');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleTogglePushNotifications = async (checked: boolean) => {
    if (checked) {
      // İzin iste
      await handleRequestNotificationPermission();
    } else {
      // Kapat
      setNotifications(prev => ({ ...prev, push: false }));
      showToast.success('Push bildirimleri kapatıldı');
    }
  };

  const handleToggleLocationSharing = async (checked: boolean) => {
    if (checked && !location) {
      // Konum yoksa önce al
      showToast.success('Once konum alinmali', 'Konum ayarlarindan konumunuzu alin');
      return;
    }
    
    setPrivacy(prev => ({ ...prev, shareLocation: checked }));
    showToast.success(checked ? 'Konum paylaşımı açıldı' : 'Konum paylaşımı kapatıldı');
  };

  const handleIdUpload = async () => {
    if (!idCardFront || !idCardBack || !user?.id) {
      showToast.error('Lutfen her iki kimlik fotografi da yukleyin');
      return;
    }

    setIsUploadingId(true);
    try {
      const { default: userService } = await import('@/services/userService');
      
      const frontBase64 = await fileToBase64(idCardFront);
      const backBase64 = await fileToBase64(idCardBack);

      await userService.updateUser(user.id, {
        idCardFront: frontBase64,
        idCardBack: backBase64,
      });

      showToast.success('Kimlik kartınız başarıyla yüklendi');
      setIdCardFront(null);
      setIdCardBack(null);
    } catch (error) {
      console.error('Error uploading ID:', error);
      showToast.error('Kimlik karti yuklenirken hata olustu');
    } finally {
      setIsUploadingId(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const stats = userRole === 'flowerist' 
    ? [
        { label: 'Toplam Sipariş', value: orders.length, icon: Package },
        { label: 'Bakiye', value: `TL ${(orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (o.totalAmount || 0), 0)).toLocaleString('tr-TR')}`, icon: TrendingUp },
        { label: 'Değerlendirme', value: `${((userData as any)?.rating || 0).toFixed(1)}/5`, icon: Star },
        { label: 'Üye Tarihi', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }) : '-', icon: Calendar },
      ]
    : [
        { 
          label: 'Bu Hafta Teslimat', 
          value: (() => {
            const now = new Date();
            const dayOfWeek = now.getDay();
            const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
            const thisWeekStart = new Date(now);
            thisWeekStart.setDate(now.getDate() - daysFromMonday);
            thisWeekStart.setHours(0, 0, 0, 0);
            
            return orders.filter(o => {
              if (o.status !== 'delivered' || !o.deliveredAt) return false;
              const deliveryDate = o.deliveredAt instanceof Date ? o.deliveredAt : new Date(o.deliveredAt);
              return deliveryDate >= thisWeekStart;
            }).length;
          })(),
          icon: Package 
        },
        { 
          label: 'Bu Hafta Kazanç', 
          value: `TL ${(() => {
            const now = new Date();
            const dayOfWeek = now.getDay();
            const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
            const thisWeekStart = new Date(now);
            thisWeekStart.setDate(now.getDate() - daysFromMonday);
            thisWeekStart.setHours(0, 0, 0, 0);
            
            return orders.filter(o => {
              if (o.status !== 'delivered' || !o.deliveredAt) return false;
              const deliveryDate = o.deliveredAt instanceof Date ? o.deliveredAt : new Date(o.deliveredAt);
              return deliveryDate >= thisWeekStart;
            }).reduce((sum, o) => sum + o.deliveryFee, 0);
          })().toLocaleString('tr-TR')}`, 
          icon: TrendingUp 
        },
        { label: 'Değerlendirme', value: `${((userData as any)?.rating || 0).toFixed(1)}/5`, icon: Star },
        { label: 'Üye Tarihi', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }) : '-', icon: Calendar },
      ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Profil</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <SettingsIcon className="w-4 h-4" />
            <span className="hidden sm:inline">Ayarlar</span>
          </TabsTrigger>
          <TabsTrigger value="verification" className="flex items-center gap-2">
            <IdCard className="w-4 h-4" />
            <span className="hidden sm:inline">Kimlik</span>
          </TabsTrigger>
        </TabsList>

        {/* PROFILE TAB */}
        <TabsContent value="profile" className="space-y-4">
          {/* Header Card */}
          <CardBloom>
            <div className="relative">
              {/* Cover Image */}
              <div className="h-32 sm:h-48 bg-gradient-to-r from-[#2d5a27] via-[#4a7c43] to-[#2d5a27] relative overflow-hidden">
                <motion.div
                  animate={{ x: [0, 100, 0] }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 opacity-20"
                >
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute text-white/30"
                      style={{
                        left: `${i * 15}%`,
                        top: `${20 + (i % 3) * 20}%`,
                        transform: `rotate(${i * 30}deg)`,
                      }}
                    >
                      <Store className="w-8 h-8" />
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Avatar */}
              <div className="absolute -bottom-12 sm:-bottom-16 left-4 sm:left-8">
                <div className="relative">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl sm:rounded-3xl border-4 border-white dark:border-slate-800 bg-white dark:bg-slate-800 shadow-xl overflow-hidden"
                  >
                    {avatar ? (
                      <img 
                        src={avatar} 
                        alt={formData.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] flex items-center justify-center">
                        <User className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
                      </div>
                    )}
                  </motion.div>
                  
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="absolute -bottom-2 -right-2 w-8 h-8 sm:w-10 sm:h-10 bg-[#2d5a27] text-white rounded-full flex items-center justify-center shadow-lg"
                  >
                    {isUploading ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      >
                        <Upload className="w-4 h-4 sm:w-5 sm:h-5" />
                      </motion.div>
                    ) : (
                      <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </motion.button>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Edit Button */}
              <div className="absolute top-4 right-4">
                {!isEditing ? (
                  <Button
                    onClick={() => setIsEditing(true)}
                    variant="secondary"
                    className="bg-white/90 backdrop-blur hover:bg-white text-gray-700 rounded-xl"
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Düzenle
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setIsEditing(false)}
                      variant="secondary"
                      className="bg-white/90 backdrop-blur hover:bg-red-50 text-red-600 rounded-xl"
                    >
                      <X className="w-4 h-4 mr-2" />
                      İptal
                    </Button>
                    <Button
                      onClick={handleSave}
                      className="bg-[#2d5a27] hover:bg-[#234a1f] text-white rounded-xl"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Kaydet
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="pt-16 sm:pt-20 pb-6 px-4 sm:px-8">
              {isEditing ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label>Ad Soyad</Label>
                      <Input
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>E-posta</Label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Telefon</Label>
                      <Input
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                    
                    {userRole === 'flowerist' && (
                      <>
                        <div>
                          <Label>Dükkan Adı</Label>
                          <Input
                            value={formData.shopName}
                            onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                            className="mt-1"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>Dükkan Adresi</Label>
                          <Input
                            value={formData.shopAddress}
                            onChange={(e) => setFormData({ ...formData, shopAddress: e.target.value })}
                            className="mt-1"
                          />
                        </div>
                      </>
                    )}
                    
                    {userRole === 'courier' && (
                      <>
                        <div>
                          <Label>Arac Turu</Label>
                          <select
                            value={formData.vehicleType}
                            onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                            className="w-full mt-1 px-3 py-2 border rounded-xl dark:bg-slate-800 dark:border-slate-700"
                          >
                            <option value="motorcycle">Motosiklet</option>
                            <option value="bicycle">Bisiklet</option>
                            <option value="car">Araba</option>
                          </select>
                        </div>
                        <div>
                          <Label>Plaka (varsa)</Label>
                          <Input
                            value={formData.plateNumber}
                            onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value })}
                            className="mt-1"
                            placeholder="34 ABC 123"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{formData.name}</h1>
                  <p className="text-sm text-gray-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                    {userRole === 'flowerist' ? (
                      <>
                        <Store className="w-4 h-4" />
                        {formData.shopName || 'Cicekci'}
                      </>
                    ) : (
                      <>
                        <Bike className="w-4 h-4" />
                        Kurye
                      </>
                    )}
                  </p>
                  
                  <div className="flex flex-wrap gap-4 mt-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                      <Mail className="w-4 h-4" />
                      {formData.email}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                      <Phone className="w-4 h-4" />
                      {formData.phone}
                    </div>
                    {formData.shopAddress && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
                        <MapPin className="w-4 h-4" />
                        {formData.shopAddress}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </CardBloom>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <CardBloom delay={0}>
                    <div className="p-4 sm:p-5">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#2d5a27]/10 to-[#4a7c43]/10 flex items-center justify-center mb-3">
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#2d5a27] dark:text-emerald-400" />
                      </div>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">{stat.label}</p>
                      <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                    </div>
                  </CardBloom>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>

        {/* SETTINGS TAB */}
        <TabsContent value="settings" className="space-y-6">
          <CardBloom>
            <div className="p-6 space-y-6">
              {/* Dark Mode */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Gorunum</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gray-800 dark:bg-slate-700 flex items-center justify-center">
                        <Moon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Karanlik Mod</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">Gozlerinizi koruyun</p>
                      </div>
                    </div>
                    <Switch
                      checked={isDark}
                      onCheckedChange={() => {
                        toggleTheme();
                        showToast.success(isDark ? 'Aydınlık mod açıldı' : 'Karanlık mod açıldı');
                      }}
                    />
                  </div>

                  {/* Language Selection */}
                  <div className="p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Dil</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">Uygulama dili</p>
                      </div>
                    </div>
                    <select
                      value={language}
                      onChange={(e) => {
                        setLanguage(e.target.value);
                        showToast.success('Dil değiştirildi', e.target.value === 'tr' ? 'Türkçe' : e.target.value === 'en' ? 'English' : 'Deutsch');
                      }}
                      className="w-full px-4 py-2 border border-gray-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#2d5a27]/20 focus:border-[#2d5a27] outline-none"
                    >
                      <option value="tr">Turkce</option>
                      <option value="en">English</option>
                      <option value="de">Deutsch</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Notifications */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Bildirimler</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <Bell className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Push Bildirimleri</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">Aninda bildirim</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.push}
                      onCheckedChange={handleTogglePushNotifications}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                        <Mail className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">E-posta</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">Onemli guncellemeler</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.email}
                      onCheckedChange={(checked) => {
                        setNotifications(prev => ({ ...prev, email: checked }));
                        showToast.success(checked ? 'E-posta bildirimleri açıldı' : 'E-posta bildirimleri kapatıldı');
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <MessageSquare className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">SMS</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">Acil durumlar</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.sms}
                      onCheckedChange={(checked) => {
                        setNotifications(prev => ({ ...prev, sms: checked }));
                        showToast.success(checked ? 'SMS bildirimleri açıldı' : 'SMS bildirimleri kapatıldı');
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                        <Volume2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Ses</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">Sesli uyarilar</p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.sound}
                      onCheckedChange={(checked) => {
                        setNotifications(prev => ({ ...prev, sound: checked }));
                        showToast.success(checked ? 'Bildirim sesi açıldı' : 'Bildirim sesi kapatıldı');
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Location */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Konum</h3>
                {location ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center flex-shrink-0">
                          <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 dark:text-white mb-1">Mevcut Konum</p>
                          <p className="text-xs text-gray-500 dark:text-slate-400 mb-2">
                            {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                          </p>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleGetLocation}
                              disabled={isLocating}
                              className="rounded-lg"
                            >
                              {isLocating ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              ) : (
                                <Navigation className="w-4 h-4 mr-2" />
                              )}
                              Yenile
                            </Button>
                          </div>
                        </div>
                        <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      </div>
                    </div>

                    <div>
                      <Label>Acik Adres *</Label>
                      <textarea
                        value={location.address}
                        onChange={(e) => setLocation(prev => prev ? { ...prev, address: e.target.value } : null)}
                        placeholder="Detayli adres bilgisi girin"
                        className="w-full px-3 py-2 border rounded-xl min-h-[80px] resize-none dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                      />
                    </div>

                    <Button
                      onClick={handleSaveLocation}
                      disabled={isSavingLocation || !location.address.trim()}
                      className="w-full bg-[#2d5a27] hover:bg-[#234a1f] rounded-xl"
                    >
                      {isSavingLocation ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Kaydediliyor...
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 mr-2" />
                          Konumu Kaydet
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="p-8 text-center border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                      <MapPin className="w-8 h-8 text-gray-400 dark:text-slate-500" />
                    </div>
                    <p className="text-gray-600 dark:text-slate-400 mb-4">Henuz konum belirlenmedi</p>
                    <Button
                      onClick={handleRequestLocationPermission}
                      disabled={isLocating}
                      className="bg-[#2d5a27] hover:bg-[#234a1f] rounded-xl"
                    >
                      {isLocating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Konum Aliniyor...
                        </>
                      ) : (
                        <>
                          <Navigation className="w-4 h-4 mr-2" />
                          Konumumu Al
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>

              {/* Privacy */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Gizlilik</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Konum Paylasimi</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">Konumunuzu paylasın</p>
                      </div>
                    </div>
                    <Switch
                      checked={privacy.shareLocation}
                      onCheckedChange={handleToggleLocationSharing}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <Eye className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Çevrimiçi Durumu</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">Durumunuzu gösterin</p>
                      </div>
                    </div>
                    <Switch
                      checked={privacy.showOnlineStatus}
                      onCheckedChange={(checked) => {
                        setPrivacy(prev => ({ ...prev, showOnlineStatus: checked }));
                        showToast.success(checked ? 'Çevrimiçi durumu gösteriliyor' : 'Çevrimiçi durumu gizlendi');
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                        <Star className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Değerlendirmeler</p>
                        <p className="text-sm text-gray-500 dark:text-slate-400">Değerlendirme alın</p>
                      </div>
                    </div>
                    <Switch
                      checked={privacy.allowReviews}
                      onCheckedChange={(checked) => {
                        setPrivacy(prev => ({ ...prev, allowReviews: checked }));
                        showToast.success(checked ? 'Değerlendirmeler açıldı' : 'Değerlendirmeler kapatıldı');
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <Button
                onClick={handleSaveSettings}
                disabled={isSavingSettings}
                className="w-full bg-[#2d5a27] hover:bg-[#234a1f] rounded-xl"
              >
                {isSavingSettings ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Kaydediliyor...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Ayarlari Kaydet
                  </>
                )}
              </Button>
            </div>
          </CardBloom>
        </TabsContent>

        {/* VERIFICATION TAB */}
        <TabsContent value="verification" className="space-y-6">
          <CardBloom>
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Kimlik Doğrulama</h3>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  Güvenliğiniz için kimlik kartınızın ön ve arka yüzünü yükleyin
                </p>
              </div>

              {user?.idCardFront && user?.idCardBack ? (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-500 dark:border-emerald-600 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-emerald-900 dark:text-emerald-100">Kimlik Doğrulanmış</p>
                      <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        Kimlik kartınız başarıyla yüklendi ve doğrulandı
                      </p>
                    </div>
                    <Check className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-500 dark:border-red-600 rounded-xl">
                    <div className="flex gap-3">
                      <Shield className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-red-900 dark:text-red-100">
                        <p className="font-bold mb-1 text-base">Kimlik Doğrulama Gerekli</p>
                        <p className="font-medium">Platformu kullanmaya devam etmek için kimlik kartınızı yüklemeniz gerekmektedir.</p>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowVerificationModal(true)}
                    className="w-full h-14 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-xl text-lg font-bold"
                  >
                    <Shield className="w-5 h-5 mr-2" />
                    Kimlik Dogrulama Basla
                  </Button>
                </div>
              )}

              {/* Terms Status */}
              <div className="pt-6 border-t-2 border-gray-200 dark:border-slate-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Sozlesmeler</h3>
                
                {user?.termsAcceptedAt ? (
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-500 dark:border-emerald-600 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-emerald-900 dark:text-emerald-100">Sozlesmeler Onaylandi</p>
                        <p className="text-sm text-emerald-700 dark:text-emerald-300">
                          {new Date(user.termsAcceptedAt).toLocaleDateString('tr-TR')} tarihinde onaylanmistir
                        </p>
                      </div>
                      <Check className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-500 dark:border-red-600 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-red-500 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-red-900 dark:text-red-100">Sozlesme Onay Gerekli</p>
                        <p className="text-sm text-red-700 dark:text-red-300">
                          Lutfen kullanim sozlesmesini onaylayin
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Location Status */}
              <div className="pt-6 border-t-2 border-gray-200 dark:border-slate-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Konum Bilgisi</h3>
                
                {location ? (
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-500 dark:border-emerald-600 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-emerald-900 dark:text-emerald-100">Konum Kaydedilmis</p>
                        <p className="text-sm text-emerald-700 dark:text-emerald-300">
                          {location.address || 'Konum bilgisi mevcut'}
                        </p>
                      </div>
                      <Check className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-500 dark:border-red-600 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-red-500 flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-red-900 dark:text-red-100">Konum Gerekli</p>
                        <p className="text-sm text-red-700 dark:text-red-300">
                          Lütfen Ayarlar sekmesinden konumunuzu kaydedin
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardBloom>
        </TabsContent>
      </Tabs>

      {/* Verification Modal */}
      {showVerificationModal && (
        <VerificationRequired
          user={user}
          onComplete={() => {
            setShowVerificationModal(false);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}
