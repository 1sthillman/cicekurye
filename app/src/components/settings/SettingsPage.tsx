import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, 
  MapPin, 
  Moon, 
  Shield, 
  ChevronRight,
  Check,
  Navigation,
  Globe,
  Eye,
  Volume2,
  Mail,
  MessageSquare,
  Star,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/store';
import { showToast } from '@/components/common/ToastProvider';
import { CardBloom } from '@/components/common/FlowerAnimation';
import { userService } from '@/services/userService';
import { geocodingService } from '@/services/geocodingService';
import { cn } from '@/lib/utils';

export function SettingsPage() {
  const { user, userRole, updateUser } = useAuth();
  const [activeSection, setActiveSection] = useState<'notifications' | 'location' | 'appearance' | 'privacy'>('notifications');
  const [isLocating, setIsLocating] = useState(false);
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  
  // Notification settings
  const [notifications, setNotifications] = useState({
    push: true,
    email: true,
    sms: false,
    newOrders: true,
    deliveryUpdates: true,
    promotions: false,
    sound: true,
  });

  // Location settings
  const [location, setLocation] = useState<{
    lat: number;
    lng: number;
    address: string;
  } | null>(null);
  
  // Temporary address for manual input
  const [manualAddress, setManualAddress] = useState('');
  
  // Debounce timer for auto-geocoding
  const [geocodingTimer, setGeocodingTimer] = useState<number | null>(null);

  // Load existing location from user
  useEffect(() => {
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
      }
      
      // Load settings
      const userSettings = (user as any).settings;
      if (userSettings) {
        if (userSettings.notifications) {
          setNotifications(userSettings.notifications);
        }
        if (userSettings.appearance) {
          setAppearance(userSettings.appearance);
        }
        if (userSettings.privacy) {
          setPrivacy(userSettings.privacy);
        }
      }
    }
  }, [user, userRole]);

  // Appearance settings
  const [appearance, setAppearance] = useState({
    darkMode: false,
    compactView: false,
    language: 'tr',
  });

  // Privacy settings
  const [privacy, setPrivacy] = useState({
    shareLocation: true,
    showOnlineStatus: true,
    allowReviews: true,
  });

  const handleGetLocation = async () => {
    if (!navigator.geolocation) {
      showToast.error('Tarayıcınız konum desteklemiyor');
      return;
    }

    setIsLocating(true);
    
    // Direkt konum al - basit ve çalışır
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        // OTOMATIK REVERSE GEOCODING - Koordinattan adres bul
        try {
          const address = await geocodingService.reverseGeocode(latitude, longitude);
          setLocation({
            lat: latitude,
            lng: longitude,
            address: address,
          });
          
          setIsLocating(false);
          showToast.success('Konum ve adres başarıyla alındı!', address);
        } catch (error) {
          // Reverse geocoding başarısız olursa sadece koordinatları kaydet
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
        console.error('Geolocation error:', error);
        
        let errorMessage = 'Konum alinamadi';
        if (error.code === 1) {
          errorMessage = 'Konum izni reddedildi. Tarayıcı ayarlarından izin verin ve sayfayı yenileyin.';
        } else if (error.code === 2) {
          errorMessage = 'Konum bilgisi alınamadı. GPS açık mı kontrol edin.';
        } else if (error.code === 3) {
          errorMessage = 'Konum isteği zaman aşımına uğradı. Tekrar deneyin.';
        }
        
        showToast.error('Konum Hatası', errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 0,
      }
    );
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
      // Eğer kullanıcı adresi değiştirdiyse, yeni koordinatları al
      let finalLat = location.lat;
      let finalLng = location.lng;
      
      // Adres değiştiyse ve koordinat yoksa, geocoding yap
      if (location.address && (location.lat === 0 || location.lng === 0)) {
        const geocodeResult = await geocodingService.getCoordinatesFromAddress(location.address);
        if (geocodeResult) {
          finalLat = geocodeResult.lat;
          finalLng = geocodeResult.lng;
        }
      }
      
      if (userRole === 'flowerist') {
        await userService.updateFloweristLocation(user.id, {
          lat: finalLat,
          lng: finalLng,
          address: location.address
        });
        // Update local state immediately
        updateUser({
          shopLat: finalLat,
          shopLng: finalLng,
          shopAddress: location.address,
        } as any);
        showToast.success('Dükkan konumu kaydedildi!');
      } else {
        await userService.updateCourierLocation(user.id, {
          lat: finalLat,
          lng: finalLng,
        });
        // Update local state immediately
        updateUser({
          currentLat: finalLat,
          currentLng: finalLng,
        } as any);
        showToast.courierSuccess('Konumunuz kaydedildi!');
      }
    } catch (error: any) {
      console.error('Location save error:', error);
      showToast.error('Konum kaydedilemedi', error.message || 'Bir hata olustu');
    } finally {
      setIsSavingLocation(false);
    }
  };

  const handleOpenInMaps = () => {
    if (!location) {
      showToast.error('Once konum alin');
      return;
    }
    
    const url = `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`;
    window.open(url, '_blank');
    showToast.success('Google Haritalar aciliyor...');
  };

  const saveSettings = async () => {
    if (!user?.id) {
      showToast.error('Kullanici bilgisi bulunamadi');
      return;
    }

    setIsSavingSettings(true);
    
    try {
      // Save all settings to Firebase
      await userService.updateUserSettings(user.id, {
        notifications,
        appearance,
        privacy,
      });
      
      showToast.success('Tum ayarlar kaydedildi!');
    } catch (error: any) {
      console.error('Settings save error:', error);
      showToast.error('Ayarlar kaydedilemedi', error.message || 'Bir hata olustu');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const sections = [
    { id: 'notifications', label: 'Bildirimler', icon: Bell },
    // Konum sadece çiçekçi için - kurye sürekli hareket eder
    ...(userRole === 'flowerist' ? [{ id: 'location', label: 'Konum', icon: MapPin }] : []),
    { id: 'appearance', label: 'Gorunum', icon: Moon },
    { id: 'privacy', label: 'Gizlilik', icon: Shield },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Ayarlar</h1>
        <p className="text-gray-500 mt-1">Uygulama tercihlerinizi yönetin</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <CardBloom delay={0}>
            <div className="p-2">
              {sections.map((section, index) => {
                const Icon = section.icon;
                return (
                  <motion.button
                    key={section.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => setActiveSection(section.id as any)}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
                      activeSection === section.id
                        ? 'bg-[#2d5a27] text-white'
                        : 'text-gray-600 hover:bg-gray-50'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{section.label}</span>
                    <ChevronRight className="w-4 h-4 ml-auto" />
                  </motion.button>
                );
              })}
            </div>
          </CardBloom>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <CardBloom delay={0.2}>
            <div className="p-4 sm:p-6">
              {/* Notifications */}
              {activeSection === 'notifications' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Bildirim Tercihleri</h2>
                    <p className="text-sm text-gray-500">Hangi bildirimleri almak istediginizi secin</p>
                  </div>

                  <div className="space-y-4">
                    {/* Push Notifications */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                          <Bell className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Push Bildirimleri</p>
                          <p className="text-sm text-gray-500">Aninda bildirim alin</p>
                        </div>
                      </div>
                      <Switch
                        checked={notifications.push}
                        onCheckedChange={(checked) => {
                          setNotifications(prev => ({ ...prev, push: checked }));
                          showToast.success(checked ? 'Push bildirimleri açıldı' : 'Push bildirimleri kapatıldı');
                        }}
                      />
                    </div>

                    {/* Email */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                          <Mail className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">E-posta Bildirimleri</p>
                          <p className="text-sm text-gray-500">Onemli guncellemeler</p>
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

                    {/* SMS */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                          <MessageSquare className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">SMS Bildirimleri</p>
                          <p className="text-sm text-gray-500">Acil durumlar icin</p>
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

                    {/* Sound */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                          <Volume2 className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Bildirim Sesi</p>
                          <p className="text-sm text-gray-500">Sesli uyarilar</p>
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
                </motion.div>
              )}

              {/* Location */}
              {activeSection === 'location' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Konum Ayarlari</h2>
                    <p className="text-sm text-gray-500">
                      {userRole === 'flowerist' 
                        ? 'Dükkanınızın konumunu belirleyin' 
                        : 'Teslimat için konumunuzu paylaşın'}
                    </p>
                  </div>

                  {location ? (
                    <div className="space-y-4">
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                            <MapPin className="w-5 h-5 text-emerald-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 mb-1">Mevcut Konum</p>
                            <p className="text-xs text-gray-500 mb-2">
                              Enlem: {location.lat.toFixed(6)}, Boylam: {location.lng.toFixed(6)}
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
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={handleOpenInMaps}
                                className="rounded-lg"
                              >
                                <MapPin className="w-4 h-4 mr-2" />
                                Haritada Gor
                              </Button>
                            </div>
                          </div>
                          <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                        </div>
                      </div>

                      {/* Open Address Field - AUTO GEOCODING */}
                      <div>
                        <Label>Acik Adres *</Label>
                        <p className="text-xs text-gray-500 mt-1 mb-2">
                          Kuryeler bu adresi gorecek. Adres yazarken otomatik koordinat bulunacak.
                        </p>
                        <textarea
                          value={location?.address || ''}
                          onChange={async (e) => {
                            const newAddress = e.target.value;
                            
                            // Adresi hemen güncelle
                            setLocation(prev => ({
                              lat: prev?.lat || 0,
                              lng: prev?.lng || 0,
                              address: newAddress
                            }));
                            
                            // Önceki timer'ı iptal et
                            if (geocodingTimer) {
                              clearTimeout(geocodingTimer);
                            }
                            
                            // Yeni timer başlat - 2 saniye sonra otomatik geocoding
                            if (newAddress.length > 10) { // En az 10 karakter
                              const timer = window.setTimeout(async () => {
                                try {
                                  const result = await geocodingService.getCoordinatesFromAddress(newAddress);
                                  if (result) {
                                    setLocation({
                                      lat: result.lat,
                                      lng: result.lng,
                                      address: newAddress // Kullanıcının yazdığı adresi koru
                                    });
                                    showToast.success('Koordinat otomatik bulundu!', `${result.lat.toFixed(4)}, ${result.lng.toFixed(4)}`);
                                  }
                                } catch (error) {
                                  console.warn('⚠️ Otomatik geocoding başarısız:', error);
                                }
                              }, 2000); // 2 saniye bekle
                              
                              setGeocodingTimer(timer);
                            }
                          }}
                          placeholder="Orn: Kadikoy, Moda Caddesi No:123, Daire:4, Istanbul"
                          className="w-full px-3 py-2 border rounded-xl min-h-[80px] resize-none focus:ring-2 focus:ring-[#2d5a27]/20 focus:border-[#2d5a27] outline-none"
                        />
                        {location && location.lat !== 0 && location.lng !== 0 && (
                          <p className="text-xs text-emerald-600 mt-1">
                            ✅ Koordinat: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                          </p>
                        )}
                      </div>

                      {/* Save Button */}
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
                    <div className="space-y-4">
                      {/* Manuel Adres Girişi */}
                      <div className="p-6 border-2 border-dashed border-gray-200 rounded-xl">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                          <MapPin className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-900 font-medium text-center mb-2">Konum Belirle</p>
                        <p className="text-gray-500 text-sm text-center mb-4">
                          GPS ile konumunuzu alın veya manuel adres girin
                        </p>
                        
                        {/* GPS Button */}
                        <Button
                          onClick={handleGetLocation}
                          disabled={isLocating}
                          className="w-full bg-[#2d5a27] hover:bg-[#234a1f] rounded-xl mb-3"
                        >
                          {isLocating ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              GPS Konumu Aliniyor...
                            </>
                          ) : (
                            <>
                              <Navigation className="w-4 h-4 mr-2" />
                              GPS ile Konumumu Al
                            </>
                          )}
                        </Button>
                        
                        <div className="relative my-4">
                          <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                          </div>
                          <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-gray-500">veya</span>
                          </div>
                        </div>
                        
                        {/* Manuel Address Input */}
                        <div className="space-y-3">
                          <Label>Acik Adres Girin</Label>
                          <textarea
                            value={manualAddress}
                            onChange={(e) => setManualAddress(e.target.value)}
                            placeholder="Orn: Kadikoy, Moda Caddesi No:123, Istanbul"
                            className="w-full px-3 py-2 border rounded-xl min-h-[80px] resize-none focus:ring-2 focus:ring-[#2d5a27]/20 focus:border-[#2d5a27] outline-none"
                          />
                          <Button
                            onClick={async () => {
                              if (!manualAddress.trim()) {
                                showToast.error('Lutfen adres girin');
                                return;
                              }
                              setIsLocating(true);
                              try {
                                const result = await geocodingService.getCoordinatesFromAddress(manualAddress);
                                if (result) {
                                  setLocation({
                                    lat: result.lat,
                                    lng: result.lng,
                                    address: result.formattedAddress
                                  });
                                  setManualAddress('');
                                  showToast.success('Adres koordinatlara donusturuldu!');
                                } else {
                                  showToast.error('Adres bulunamadi');
                                }
                              } catch (error: any) {
                                showToast.error('Geocoding hatasi', error.message);
                              } finally {
                                setIsLocating(false);
                              }
                            }}
                            disabled={isLocating || !manualAddress.trim()}
                            variant="outline"
                            className="w-full rounded-xl"
                          >
                            {isLocating ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Adres Aranıyor...
                              </>
                            ) : (
                              <>
                                <MapPin className="w-4 h-4 mr-2" />
                                Adresten Konum Al
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="p-4 bg-blue-50 rounded-xl">
                    <p className="text-sm text-blue-900">
                      <strong>Not:</strong> Konum izni tarayiciniz tarafindan istenir. 
                      {userRole === 'flowerist' 
                        ? ' Dükkan konumunuz müşterilere gösterilecektir.' 
                        : ' Konumunuz sadece aktif teslimatlar sırasında paylaşılır.'}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Appearance */}
              {activeSection === 'appearance' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Gorunum Ayarlari</h2>
                    <p className="text-sm text-gray-500">Uygulamanin gorunumunu ozellestirin</p>
                  </div>

                  <div className="space-y-4">
                    {/* Dark Mode */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center">
                          <Moon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Karanlik Mod</p>
                          <p className="text-sm text-gray-500">Yakinda gelecek</p>
                        </div>
                      </div>
                      <Switch
                        checked={appearance.darkMode}
                        onCheckedChange={(checked) => {
                          setAppearance(prev => ({ ...prev, darkMode: checked }));
                          showToast.success('Yakinda aktif olacak!');
                        }}
                        disabled
                      />
                    </div>

                    {/* Compact View */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                          <Eye className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Kompakt Gorunum</p>
                          <p className="text-sm text-gray-500">Daha fazla icerik gorun</p>
                        </div>
                      </div>
                      <Switch
                        checked={appearance.compactView}
                        onCheckedChange={(checked) => {
                          setAppearance(prev => ({ ...prev, compactView: checked }));
                          showToast.success(checked ? 'Kompakt görünüm açıldı' : 'Normal görünüm açıldı');
                        }}
                      />
                    </div>

                    {/* Language */}
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                          <Globe className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Dil</p>
                          <p className="text-sm text-gray-500">Uygulama dili</p>
                        </div>
                      </div>
                      <select
                        value={appearance.language}
                        onChange={(e) => {
                          setAppearance(prev => ({ ...prev, language: e.target.value }));
                          showToast.success('Dil değiştirildi');
                        }}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2d5a27]/20 focus:border-[#2d5a27] outline-none"
                      >
                        <option value="tr">Turkce</option>
                        <option value="en">English</option>
                        <option value="de">Deutsch</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Privacy */}
              {activeSection === 'privacy' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Gizlilik Ayarlari</h2>
                    <p className="text-sm text-gray-500">Gizlilik tercihlerinizi yonetin</p>
                  </div>

                  <div className="space-y-4">
                    {/* Share Location */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Konum Paylasimi</p>
                          <p className="text-sm text-gray-500">Konumunuzu paylasın</p>
                        </div>
                      </div>
                      <Switch
                        checked={privacy.shareLocation}
                        onCheckedChange={(checked) => {
                          setPrivacy(prev => ({ ...prev, shareLocation: checked }));
                          showToast.success(checked ? 'Konum paylaşımı açıldı' : 'Konum paylaşımı kapatıldı');
                        }}
                      />
                    </div>

                    {/* Online Status */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                          <Eye className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Çevrimiçi Durumu</p>
                          <p className="text-sm text-gray-500">Durumunuzu gösterin</p>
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

                    {/* Reviews */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                          <Star className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Değerlendirmeler</p>
                          <p className="text-sm text-gray-500">Değerlendirme alın</p>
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

                  <div className="p-4 bg-amber-50 rounded-xl">
                    <p className="text-sm text-amber-900">
                      <strong>Gizlilik Politikasi:</strong> Verileriniz guvenle saklanir ve 
                      izniniz olmadan ucuncu sahislarla paylasilmaz.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Save Button */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <Button
                  onClick={saveSettings}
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
            </div>
          </CardBloom>
        </div>
      </div>
    </div>
  );
}
