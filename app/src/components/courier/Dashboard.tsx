import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Clock, 
  Star,
  MapPin,
  Package,
  CheckCircle2,
  Navigation,
  User,
  Wallet,
  Zap
} from 'lucide-react';
import { AnimatedNumber, StatusBadge } from '@/components/common';
import { useAuth, useCourier } from '@/store';
import { orderService } from '@/services/orderService';
import { userService } from '@/services/userService';
import { locationService } from '@/services/locationService';
import { liveTrackingService } from '@/services/liveTrackingService';
import { showToast } from '@/components/common/ToastProvider';
import { cn } from '@/lib/utils';
import { checkUserVerification, showVerificationWarning } from '@/utils/verificationHelper';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { subscribeToDocument } from '@/lib/firebase';
import type { Order } from '@/types';

export function CourierDashboard() {
  const { user } = useAuth();
  const { isOnline, toggleOnline } = useCourier();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<any>(user);
  const [isTogglingOnline, setIsTogglingOnline] = useState(false);
  const [onlineTime, setOnlineTime] = useState(0); // Saniye cinsinden

  // Online time tracking
  useEffect(() => {
    if (!isOnline || !user?.id) return;

    const startTime = Date.now();
    
    // Her dakika güncelle
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000); // Saniye
      setOnlineTime(prev => prev + 60); // Her dakika 60 saniye ekle
      
      // IndexedDB'ye kaydet
      localStorage.setItem(`onlineTime_${user.id}`, String(onlineTime + 60));
    }, 60000); // Her 60 saniye

    return () => clearInterval(interval);
  }, [isOnline, user?.id, onlineTime]);

  // Load saved online time
  useEffect(() => {
    if (!user?.id) return;
    const saved = localStorage.getItem(`onlineTime_${user.id}`);
    if (saved) {
      setOnlineTime(parseInt(saved));
    }
  }, [user?.id]);

  // Listen to user data changes
  useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = subscribeToDocument('users', user.id, (updatedUser) => {
      if (updatedUser) {
        setUserData(updatedUser);
      }
    });

    return () => unsubscribe();
  }, [user?.id]);

  // Live Tracking: Tracking request'leri dinle
  useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = liveTrackingService.subscribeToTrackingRequests(
      user.id,
      (requests) => {
        const activeOrderIds = new Set(requests.map(r => r.orderId));
        
        // Artık olmayan tracking'leri durdur
        liveTrackingService['activeTracking'].forEach((_, orderId) => {
          if (!activeOrderIds.has(orderId)) {
            liveTrackingService.stopSendingLocation(orderId);
          }
        });
        
        // Yeni request'ler için konum göndermeye başla
        requests.forEach((request) => {
          liveTrackingService.startSendingLocation(request.orderId, user.id);
        });
      }
    );

    return () => {
      unsubscribe();
      liveTrackingService.cleanup();
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    
    // Subscribe to real-time orders
    const unsubscribe = orderService.subscribeToOrders(
      user.id,
      'courier',
      (updatedOrders) => {
        setOrders(updatedOrders);
        setLoading(false);
      }
    );

    setLoading(false);

    return () => unsubscribe();
  }, [user?.id]);

  const handleToggleOnline = async (online: boolean) => {
    if (!user?.id || isTogglingOnline) return;
    
    // Kimlik doğrulama kontrolü
    const verification = checkUserVerification(user);
    if (!verification.isVerified) {
      showVerificationWarning(verification, () => {
        window.location.hash = '#profile-verification';
      });
      return;
    }
    
    setIsTogglingOnline(true);
    
    try {
      if (online) {
        // Online olurken konum izni kontrol et (sadece yoksa iste)
        const lastPosition = locationService.getLastKnownPosition();
        
        if (!lastPosition) {
          // Konum bilgisi yoksa izin iste
          const permission = await locationService.requestLocationPermission(user.id);
          if (!permission.granted) {
            showToast.error('Konum izni gerekli', permission.message);
            setIsTogglingOnline(false);
            return;
          }
        }
        
        showToast.courierSuccess('Çevrimiçi oldunuz - Konum takibi aktif');
      } else {
        showToast.courierSuccess('Çevrimdışı oldunuz');
      }
      
      await userService.toggleCourierOnline(user.id, online);
      toggleOnline(online);
    } catch (error) {
      console.error('Toggle online error:', error);
      showToast.error('Durum güncellenemedi');
    } finally {
      setIsTogglingOnline(false);
    }
  };

  const openGoogleMaps = (address: string) => {
    const encodedAddress = encodeURIComponent(address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
    showToast.courierSuccess('Google Haritalar aciliyor...');
  };

  const activeDeliveries = orders.filter(o => ['in_transit', 'picked_up', 'assigned'].includes(o.status));

  // Use userData for real-time stats
  const displayUser = userData || user;

  // Calculate ALL stats from orders (REAL DATA) - useMemo to recalculate when orders change
  const stats = useMemo(() => {
    const deliveredOrders = orders.filter(o => o.status === 'delivered');
    const totalEarnings = deliveredOrders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0);
    const totalDeliveries = deliveredOrders.length;

    return [
      {
        id: 'week',
        label: 'Toplam Kazanç',
        value: totalEarnings,
        prefix: 'TL ',
        icon: Wallet,
        bgColor: 'bg-gradient-to-br from-emerald-600 to-emerald-700',
        iconColor: 'text-white',
        textColor: 'text-gray-900',
      },
      {
        id: 'deliveries',
        label: 'Toplam Teslimat',
        value: totalDeliveries,
        icon: Package,
        bgColor: 'bg-gradient-to-br from-blue-600 to-blue-700',
        iconColor: 'text-white',
        textColor: 'text-gray-900',
      },
      {
        id: 'rating',
        label: 'Değerlendirme',
        value: (displayUser as any)?.rating || 0,
        suffix: '/5',
        decimals: 1,
        icon: Star,
        bgColor: 'bg-gradient-to-br from-amber-500 to-orange-600',
        iconColor: 'text-white',
        textColor: 'text-gray-900',
      },
      {
        id: 'active',
        label: 'Aktif Teslimat',
        value: activeDeliveries.length,
        icon: TrendingUp,
        bgColor: 'bg-gradient-to-br from-purple-600 to-purple-700',
        iconColor: 'text-white',
        textColor: 'text-gray-900',
      },
    ];
  }, [orders, displayUser, activeDeliveries.length]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-700" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      {/* Modern Header - Online Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-50 bg-white/90 backdrop-blur-2xl border-b border-slate-200/40 mb-6"
      >
        <div className="px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={cn(
                "relative h-14 w-14 rounded-3xl flex items-center justify-center shadow-2xl ring-4 transition-all duration-500",
                isOnline 
                  ? "bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 shadow-emerald-500/40 ring-emerald-100/50" 
                  : "bg-gradient-to-br from-gray-400 via-gray-500 to-gray-600 shadow-gray-500/40 ring-gray-100/50"
              )}>
                <Zap className="h-7 w-7 text-white" />
                {isOnline && (
                  <div className="absolute -top-1 -right-1 h-4 w-4 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full border-3 border-white shadow-lg">
                    <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-75"></div>
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 bg-clip-text text-transparent">
                  {isOnline ? 'Sipariş Alabilirsiniz' : 'Pasif Mod'}
                </h1>
                <p className={cn(
                  "text-xs font-medium mt-0.5",
                  isOnline ? "text-emerald-600" : "text-gray-500"
                )}>
                  {isOnline ? 'Aktif Durum' : 'Çevrimdışı'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className={cn(
                "hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl border transition-all duration-300",
                isOnline 
                  ? "bg-emerald-50/80 border-emerald-200/50" 
                  : "bg-gray-50/80 border-gray-200/50"
              )}>
                <div className={cn(
                  "h-2 w-2 rounded-full",
                  isOnline ? "bg-emerald-500 animate-pulse" : "bg-gray-400"
                )}></div>
                <span className={cn(
                  "text-sm font-semibold",
                  isOnline ? "text-emerald-700" : "text-gray-600"
                )}>
                  {isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}
                </span>
              </div>
              <Switch
                checked={isOnline}
                onCheckedChange={handleToggleOnline}
                disabled={isTogglingOnline}
                className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-teal-600"
              />
            </div>
          </div>
          
          {/* Loading Overlay */}
          {isTogglingOnline && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-20 flex items-center justify-center">
              <div className="relative">
                <motion.div
                  className="absolute left-0 bottom-4 w-4 h-4 bg-emerald-500/50 rounded-full blur-md"
                  animate={{
                    x: [-10, -30],
                    opacity: [0.5, 0],
                    scale: [0.5, 1.5]
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    ease: "easeOut"
                  }}
                />
                <motion.div
                  animate={{
                    y: [0, -3, 0]
                  }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <Zap className="w-16 h-16 text-emerald-600" />
                </motion.div>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Modern Stats Grid */}
      <main className="px-4 sm:px-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            const gradients = [
              'from-emerald-400 via-emerald-500 to-teal-600',
              'from-blue-400 via-blue-500 to-indigo-600',
              'from-amber-400 via-amber-500 to-orange-600',
              'from-purple-400 via-purple-500 to-pink-600'
            ];
            const shadows = [
              'shadow-emerald-500/40',
              'shadow-blue-500/40',
              'shadow-amber-500/40',
              'shadow-purple-500/40'
            ];
            const rings = [
              'ring-emerald-100/50',
              'ring-blue-100/50',
              'ring-amber-100/50',
              'ring-purple-100/50'
            ];
            const bgGradients = [
              'from-white to-emerald-50/30',
              'from-white to-blue-50/30',
              'from-white to-amber-50/30',
              'from-white to-purple-50/30'
            ];
            const glowGradients = [
              'from-emerald-400/20 via-emerald-500/10',
              'from-blue-400/20 via-blue-500/10',
              'from-amber-400/20 via-amber-500/10',
              'from-purple-400/20 via-purple-500/10'
            ];
            const barGradients = [
              'from-emerald-400 via-emerald-500 to-teal-600',
              'from-blue-400 via-blue-500 to-indigo-600',
              'from-amber-400 via-amber-500 to-orange-600',
              'from-purple-400 via-purple-500 to-pink-600'
            ];
            
            return (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.1, duration: 0.5 }}
                className={`relative overflow-hidden border-0 bg-gradient-to-br ${bgGradients[index]} shadow-lg ${shadows[index]} hover:shadow-2xl hover:shadow-${shadows[index].split('/')[0]}/25 transition-all duration-500 hover:-translate-y-2 group backdrop-blur-sm rounded-3xl`}
              >
                <div className={`absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br ${glowGradients[index]} to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700`}></div>
                <div className="relative p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`h-14 w-14 rounded-3xl bg-gradient-to-br ${gradients[index]} flex items-center justify-center shadow-xl ${shadows[index]} group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 ring-4 ${rings[index]}`}>
                      <Icon className="h-7 w-7 text-white" />
                    </div>
                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                      <svg className="h-4 w-4 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7V17" />
                      </svg>
                    </div>
                  </div>
                  <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-3xl font-black bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                    {stat.prefix}{stat.decimals ? stat.value.toFixed(stat.decimals) : stat.value}{stat.suffix}
                  </p>
                  <div className={`mt-3 h-1.5 w-20 bg-gradient-to-r ${barGradients[index]} rounded-full shadow-lg ${shadows[index]}`}></div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Modern Active Deliveries */}
        {activeDeliveries.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="relative overflow-hidden border-0 bg-white shadow-2xl hover:shadow-3xl transition-all duration-500 group rounded-3xl"
          >
            <div className="absolute -top-20 -right-20 w-80 h-80 bg-gradient-to-br from-emerald-400/10 via-blue-500/5 to-transparent rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
            <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-6 py-6 rounded-t-3xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-white font-bold text-lg mb-2 flex items-center gap-2">
                    Aktif Teslimatlar
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-slate-700/50 text-slate-100 border border-slate-600 hover:bg-slate-700 px-3 py-1 rounded-full text-xs font-semibold">
                      {activeDeliveries[0].status === 'assigned' ? 'Atandı' : activeDeliveries[0].status === 'picked_up' ? 'Alındı' : 'Yolda'}
                    </span>
                    <span className="text-slate-400 text-xs font-mono">{activeDeliveries[0].orderNumber}</span>
                  </div>
                </div>
                <span className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700 px-5 py-2.5 text-lg font-bold shadow-lg shadow-emerald-500/30 w-fit rounded-2xl">
                  ₺{activeDeliveries[0].deliveryFee}
                </span>
              </div>
            </div>
            <div className="relative p-6 space-y-5">
              <div className="flex items-start gap-4 p-5 rounded-3xl bg-gradient-to-br from-slate-50 via-blue-50/50 to-slate-50 border border-slate-200/50 shadow-inner">
                <div className="h-14 w-14 rounded-3xl bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-xl shadow-blue-500/40 ring-4 ring-blue-100/50">
                  <MapPin className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 mb-1.5 leading-relaxed">{activeDeliveries[0].deliveryAddress}</p>
                  <p className="text-xs text-slate-500 font-medium">{activeDeliveries[0].items.length} ürün • ₺{activeDeliveries[0].totalAmount}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => openGoogleMaps(activeDeliveries[0].deliveryAddress)}
                  className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 hover:from-slate-800 hover:via-slate-700 hover:to-slate-800 text-white font-bold shadow-2xl hover:shadow-3xl transition-all duration-300 h-12 rounded-2xl hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Zap className="h-5 w-5" />
                  Yol Tarifi
                </button>
                <button 
                  onClick={() => {
                    window.location.hash = `#deliveries?orderId=${activeDeliveries[0].id}`;
                  }}
                  className="border-2 border-slate-300 hover:bg-slate-100 hover:border-slate-400 text-slate-900 font-bold h-12 rounded-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  Teslim Et
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Performance Grid - Modern */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Online Time */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="relative overflow-hidden border-0 bg-white shadow-xl hover:shadow-2xl transition-all duration-500 group rounded-3xl"
          >
            <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-blue-400/10 via-cyan-500/5 to-transparent rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
            <div className="relative p-7">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 rounded-3xl bg-gradient-to-br from-blue-400 via-blue-500 to-cyan-600 flex items-center justify-center shadow-xl shadow-blue-500/40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 ring-4 ring-blue-100/50">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Çevrimiçi Süre</h3>
                    <p className="text-xs text-slate-500 font-medium">Bugün</p>
                  </div>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  {(onlineTime / 3600).toFixed(1)} saat
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-3xl bg-gradient-to-br from-blue-50 via-cyan-50 to-blue-50 border border-blue-200/50 hover:border-blue-300 hover:shadow-lg transition-all duration-300 hover:scale-105">
                  <p className="text-xs text-slate-600 mb-2 font-bold uppercase tracking-wider">Bugün</p>
                  <p className="text-2xl font-black bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                    {(onlineTime / 3600).toFixed(1)}s
                  </p>
                </div>
                <div className="p-5 rounded-3xl bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 border border-purple-200/50 hover:border-purple-300 hover:shadow-lg transition-all duration-300 hover:scale-105">
                  <p className="text-xs text-slate-600 mb-2 font-bold uppercase tracking-wider">Bu Hafta</p>
                  <p className="text-2xl font-black bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                    {(onlineTime / 3600).toFixed(1)}s
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Performance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="relative overflow-hidden border-0 bg-white shadow-xl hover:shadow-2xl transition-all duration-500 group rounded-3xl"
          >
            <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-br from-orange-400/10 via-red-500/5 to-transparent rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
            <div className="relative p-7">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 rounded-3xl bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 flex items-center justify-center shadow-xl shadow-orange-500/40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 ring-4 ring-orange-100/50">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Performans</h3>
                    <p className="text-xs text-slate-500 font-medium">Genel Skor</p>
                  </div>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  {orders.length > 0 ? Math.round((orders.filter(o => o.status === 'delivered').length / orders.length) * 100) : 0}%
                </span>
              </div>
              <div className="space-y-4">
                {[
                  { label: 'Teslimat', value: orders.filter(o => o.status === 'delivered').length, target: orders.length || 1 },
                  { label: 'Kabul Oranı', value: orders.length > 0 ? Math.round((orders.filter(o => o.status !== 'cancelled').length / orders.length) * 100) : 0, target: 100 },
                  { label: 'Hız', value: (displayUser as any)?.rating || 0, target: 5 },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold text-slate-700">{item.label}</span>
                      <span className="text-sm font-bold text-slate-900">{item.value}/{item.target}</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.value / item.target) * 100}%` }}
                        transition={{ duration: 1, delay: 0.8 }}
                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-600 shadow-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Weekly Earnings - Modern */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="relative overflow-hidden border-0 bg-white shadow-xl hover:shadow-2xl transition-all duration-500 group rounded-3xl"
        >
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-gradient-to-br from-violet-400/10 via-purple-500/5 to-transparent rounded-full blur-3xl group-hover:scale-125 transition-transform duration-700"></div>
          <div className="relative p-7">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-3xl bg-gradient-to-br from-violet-400 via-violet-500 to-purple-600 flex items-center justify-center shadow-xl shadow-violet-500/40 ring-4 ring-violet-100/50 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                  <Wallet className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Bu Hafta Kazanç</h3>
                  <p className="text-xs text-slate-500 font-medium">Pazartesi - Pazar</p>
                </div>
              </div>
              <span className="bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0 px-5 py-2.5 text-lg font-bold shadow-lg shadow-violet-500/30 rounded-2xl">
                ₺{(() => {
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
                })()}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-3">
              {(() => {
                const now = new Date();
                const dayOfWeek = now.getDay();
                const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
                
                return ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((day, index) => {
                  const date = new Date(now);
                  date.setDate(now.getDate() - daysFromMonday + index);
                  date.setHours(0, 0, 0, 0);
                  
                  const dayOrders = orders.filter(o => {
                    if (!o.deliveredAt || o.status !== 'delivered') return false;
                    const orderDate = o.deliveredAt instanceof Date ? o.deliveredAt : new Date(o.deliveredAt);
                    return orderDate.toDateString() === date.toDateString();
                  });
                  
                  const amount = dayOrders.reduce((sum, o) => sum + o.deliveryFee, 0);
                  const isToday = date.toDateString() === now.toDateString();
                  
                  return (
                    <div
                      key={index}
                      className={`flex flex-col items-center justify-center p-4 sm:p-5 rounded-3xl transition-all duration-500 hover:scale-110 ${
                        isToday
                          ? 'bg-gradient-to-br from-violet-400 via-violet-500 to-purple-600 text-white shadow-2xl shadow-violet-500/40 scale-105 ring-4 ring-violet-100'
                          : 'bg-gradient-to-br from-slate-50 to-slate-100 text-slate-600 hover:from-slate-100 hover:to-slate-200 border border-slate-200 hover:border-slate-300 hover:shadow-lg'
                      }`}
                    >
                      <span className="text-[10px] sm:text-xs font-black mb-1.5 uppercase tracking-widest">{day}</span>
                      <span className="text-sm sm:text-xl font-black">{amount}</span>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
