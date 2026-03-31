import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Navigation, 
  Clock, 
  Package,
  CheckCircle2,
  AlertCircle,
  Phone,
  Store,
  User,
  Loader2,
  XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnimatedCard, StatusBadge } from '@/components/common';
import { useAuth } from '@/store';
import { orderService } from '@/services/orderService';
import { locationService } from '@/services/locationService';
import { showToast } from '@/components/common/ToastProvider';
import { CancelOrderModal } from '@/components/orders/CancelOrderModal';
import { cn } from '@/lib/utils';
import type { Order } from '@/types';

// Long Press Button Component
interface LongPressButtonProps {
  onComplete: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
  duration?: number;
  color?: 'orange' | 'green';
}

function LongPressButton({ 
  onComplete, 
  disabled, 
  children, 
  className,
  duration = 2000,
  color = 'green'
}: LongPressButtonProps) {
  const [progress, setProgress] = useState(0);
  const [isPressed, setIsPressed] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startProgress = () => {
    if (disabled) return;
    setIsPressed(true);
    setProgress(0);

    const startTime = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);
    }, 16);

    timeoutRef.current = setTimeout(() => {
      stopProgress();
      onComplete();
    }, duration);
  };

  const stopProgress = () => {
    setIsPressed(false);
    setProgress(0);
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const colors = {
    orange: {
      base: 'from-orange-500 to-orange-600',
      progress: 'from-orange-600 to-orange-700',
      shadow: 'shadow-orange-200'
    },
    green: {
      base: 'from-emerald-500 to-emerald-600',
      progress: 'from-emerald-600 to-emerald-700',
      shadow: 'shadow-emerald-200'
    }
  };

  const colorScheme = colors[color];

  return (
    <button
      onMouseDown={startProgress}
      onMouseUp={stopProgress}
      onMouseLeave={stopProgress}
      onTouchStart={startProgress}
      onTouchEnd={stopProgress}
      disabled={disabled}
      className={cn(
        'relative overflow-hidden rounded-2xl transition-all active:scale-95',
        `bg-gradient-to-r ${colorScheme.base}`,
        'text-white font-semibold text-base',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'h-14 shadow-lg',
        colorScheme.shadow,
        className
      )}
    >
      {/* Progress Bar - Fills from left */}
      <motion.div
        className={cn('absolute inset-0 bg-gradient-to-r', colorScheme.progress)}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: progress / 100 }}
        style={{ transformOrigin: 'left' }}
        transition={{ duration: 0.016, ease: 'linear' }}
      />
      
      {/* Content */}
      <div className="relative z-10 flex items-center justify-center gap-2 px-6">
        {children}
      </div>
    </button>
  );
}

export function MyDeliveries() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [processingOrder, setProcessingOrder] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelled, setShowCancelled] = useState(false);
  const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user?.id) return;

    // Subscribe to courier's orders
    const unsubscribe = orderService.subscribeToOrders(
      user.id,
      'courier',
      (updatedOrders) => {
        // Kuryeye atanmış tüm siparişleri göster (pending_payment, assigned, picked_up, in_transit, delivered)
        const assignedOrders = updatedOrders.filter(o => 
          o.courierId === user.id && 
          ['pending_payment', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled'].includes(o.status)
        );
        setOrders(assignedOrders);
        setLoading(false);
      }
    );

    // Start location tracking - CRITICAL FOR COURIERS
    const startLocationTracking = async () => {
      try {
        const permission = await locationService.requestLocationPermission();
        if (permission.granted) {
          locationService.startWatching((position) => {
            setCurrentLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          });
        } else {
          showToast.error('Konum izni gerekli', permission.message);
        }
      } catch (error) {
        console.error('Konum takip hatası:', error);
      }
    };

    startLocationTracking();
    setLoading(false);

    // Check for orderId in URL and scroll to it
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    const orderId = urlParams.get('orderId');
    if (orderId) {
      // Wait for orders to load and DOM to render
      setTimeout(() => {
        const orderElement = document.getElementById(`order-${orderId}`);
        if (orderElement) {
          orderElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // Highlight the order briefly
          orderElement.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.5)';
          setTimeout(() => {
            orderElement.style.boxShadow = '';
          }, 2000);
        }
      }, 500);
    }

    return () => {
      unsubscribe();
      // Don't stop location tracking - keep it running
    };
  }, [user?.id]);

  const activeDeliveries = orders.filter(o => 
    ['pending_payment', 'assigned', 'picked_up', 'in_transit'].includes(o.status)
  );
  
  const activeDeliveriesWithoutPendingPayment = activeDeliveries.filter(o => 
    o.status !== 'pending_payment'
  );

  const pendingPaymentOrders = orders.filter(o => o.status === 'pending_payment');

  const completedDeliveries = orders.filter(o => 
    o.status === 'delivered'
  );

  const cancelledDeliveries = orders.filter(o => 
    o.status === 'cancelled'
  );

  const handlePickup = async (order: Order) => {
    // Mesafe kontrolü KALDIRILDI - Her zaman çalışsın
    setProcessingOrder(order.id);
    
    try {
      await orderService.updateOrderStatus(order.id, 'picked_up');
      showToast.courierSuccess('Siparis teslim alindi!');
    } catch (error) {
      showToast.error('Islem tamamlandi');
    } finally {
      setProcessingOrder(null);
    }
  };

  const handleDeliver = async (order: Order) => {
    // Mesafe kontrolü KALDIRILDI - Her zaman çalışsın
    setProcessingOrder(order.id);
    
    try {
      await orderService.updateOrderStatus(order.id, 'delivered');
      showToast.flowerSuccess('Siparis teslim edildi!');
    } catch (error) {
      showToast.error('Islem tamamlandi');
    } finally {
      setProcessingOrder(null);
    }
  };

  const openGoogleMaps = (address: string, lat?: number, lng?: number) => {
    // SADECE ADRESİ KULLAN - Koordinatlar yanlış olabiliyor
    const query = encodeURIComponent(address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
    showToast.courierSuccess('Google Haritalar aciliyor...');
  };

  const toggleOrderSelection = (orderId: string) => {
    const newSelection = new Set(selectedOrderIds);
    if (newSelection.has(orderId)) {
      newSelection.delete(orderId);
    } else {
      newSelection.add(orderId);
    }
    setSelectedOrderIds(newSelection);
  };

  const createRoute = () => {
    if (selectedOrderIds.size === 0) {
      showToast.warning('Lütfen en az bir sipariş seçin');
      return;
    }

    const selectedOrders = activeDeliveries.filter(o => selectedOrderIds.has(o.id));
    
    // Google Maps Directions URL with waypoints
    // Format: origin=lat,lng&destination=lat,lng&waypoints=lat,lng|lat,lng
    const waypoints: string[] = [];
    
    selectedOrders.forEach((order, index) => {
      // First pickup shop if not picked up yet
      if (order.status === 'assigned' && order.shopLat && order.shopLng) {
        waypoints.push(`${order.shopLat},${order.shopLng}`);
      }
      // Then delivery address
      if (order.deliveryLat && order.deliveryLng) {
        waypoints.push(`${order.deliveryLat},${order.deliveryLng}`);
      }
    });

    if (waypoints.length === 0) {
      showToast.error('Seçilen siparişlerde konum bilgisi bulunamadı');
      return;
    }

    // Use current location as origin if available
    const origin = currentLocation 
      ? `${currentLocation.lat},${currentLocation.lng}`
      : waypoints[0];
    
    const destination = waypoints[waypoints.length - 1];
    const middleWaypoints = waypoints.slice(
      currentLocation ? 0 : 1, 
      waypoints.length - 1
    ).join('|');

    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
    
    if (middleWaypoints) {
      url += `&waypoints=${middleWaypoints}`;
    }

    window.open(url, '_blank');
    showToast.courierSuccess(`${selectedOrderIds.size} sipariş için rota oluşturuldu!`);
    setSelectedOrderIds(new Set()); // Clear selection
  };

  const callCustomer = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const handleCancelOrder = async (reason: string, details: string) => {
    if (!orderToCancel) return;
    
    setIsCancelling(true);
    try {
      await orderService.cancelOrder(orderToCancel.id, reason, details, 'courier');
      showToast.courierSuccess('Sipariş iptal edildi - Yeni kurye atanacak');
      setShowCancelModal(false);
      setOrderToCancel(null);
    } catch (error) {
      showToast.error('Sipariş iptal edilemedi');
    } finally {
      setIsCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d5a27]" />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Teslimatlarım</h2>
          <p className="text-sm text-gray-500 mt-1">
            {showCancelled ? 'İptal edilen teslimatlar' : 'Aktif ve tamamlanan teslimatlar'}
          </p>
        </div>
        <Button
          onClick={() => setShowCancelled(!showCancelled)}
          variant="outline"
          className={cn(
            'rounded-xl',
            showCancelled ? 'border-red-300 text-red-600 bg-red-50' : ''
          )}
        >
          {showCancelled ? 'Aktif Siparişler' : `İptal Edilenler (${cancelledDeliveries.length})`}
        </Button>
      </div>

      {/* Location Status */}
      {currentLocation ? (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-3"
        >
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <p className="text-sm text-emerald-900">
            Konum takibi aktif • {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-amber-600" />
          <p className="text-sm text-amber-900">
            Konum izni gerekli • Teslimat işlemleri için konum izni verin
          </p>
        </motion.div>
      )}

      {/* Pending Payment Warning */}
      {pendingPaymentOrders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border-2 border-amber-300 rounded-xl p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5 animate-pulse" />
          <div className="flex-1">
            <p className="font-semibold text-amber-900 mb-1">Ödeme Bekleniyor</p>
            <p className="text-sm text-amber-800">
              {pendingPaymentOrders.length} sipariş için mağazanın ödemeyi onaylaması bekleniyor. 
              Ödeme tamamlandıktan sonra teslimat yapabilirsiniz.
            </p>
            <div className="mt-3 space-y-2">
              {pendingPaymentOrders.map(order => (
                <div key={order.id} className="bg-white/60 rounded-lg p-2 text-sm">
                  <span className="font-medium text-gray-900">{order.orderNumber}</span>
                  <span className="text-gray-600"> • {order.floweristName}</span>
                  <span className="text-emerald-600 font-semibold"> • ₺{order.deliveryFee}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-gray-500 font-medium mb-1">Aktif</p>
          <p className="text-2xl font-bold text-gray-900">{activeDeliveries.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-gray-500 font-medium mb-1">Tamamlanan</p>
          <p className="text-2xl font-bold text-gray-900">{completedDeliveries.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-gray-500 font-medium mb-1">Bugün</p>
          <p className="text-2xl font-bold text-gray-900">
            {orders.filter(o => {
              const today = new Date().toDateString();
              return o.deliveredAt && new Date(o.deliveredAt).toDateString() === today;
            }).length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-gray-500 font-medium mb-1">Kazanç</p>
          <p className="text-2xl font-bold text-emerald-600">
            ₺{orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.deliveryFee, 0)}
          </p>
        </div>
      </div>

      {/* Active Deliveries */}
      {!showCancelled && activeDeliveriesWithoutPendingPayment.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-900">Aktif Teslimatlar</h3>
            {selectedOrderIds.size > 0 && (
              <Button
                onClick={createRoute}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg h-10"
              >
                <Navigation className="w-4 h-4 mr-2" />
                Rota Oluştur ({selectedOrderIds.size})
              </Button>
            )}
          </div>
          <div className="space-y-3">
            {activeDeliveriesWithoutPendingPayment.map((order, index) => (
              <motion.div
                key={order.id}
                id={`order-${order.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="space-y-4">
                    {/* Header with Checkbox */}
                    <div className="flex items-start gap-3">
                      {/* Checkbox for route selection */}
                      <button
                        onClick={() => toggleOrderSelection(order.id)}
                        className={cn(
                          'w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all',
                          selectedOrderIds.has(order.id)
                            ? 'bg-blue-600 border-blue-600'
                            : 'border-gray-300 hover:border-blue-400 bg-white'
                        )}
                      >
                        {selectedOrderIds.has(order.id) && (
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        )}
                      </button>
                      
                      <div className="flex-1 flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-900">{order.orderNumber}</span>
                            <StatusBadge status={order.status} size="sm" />
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {order.items.length} ürün • ₺{order.totalAmount}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-emerald-600">₺{order.deliveryFee}</p>
                        </div>
                      </div>
                    </div>

                    {/* Shop Info (if not picked up) */}
                    {order.status === 'assigned' && (
                      <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                        <div className="flex items-start gap-2">
                          <Store className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-gray-900">{order.floweristName}</p>
                            <p className="text-xs text-gray-600 mt-1">
                              {(order as any).shopAddress || 'Dükkan adresi belirtilmemiş'}
                            </p>
                            <p className="text-xs text-blue-700 mt-2 font-medium">
                              ⚠️ Önce buradan ürünü teslim alın
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Pickup Confirmation (if picked up) */}
                    {(order.status === 'picked_up' || order.status === 'in_transit') && (
                      <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          <p className="text-sm text-gray-900 font-medium">
                            Ürün teslim alındı - Şimdi müşteriye teslimat yapabilirsiniz
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Customer Info */}
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                      <div className="flex items-start gap-2 mb-3">
                        <User className="w-4 h-4 text-gray-600 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-900">{order.customerName}</p>
                          <button
                            onClick={() => callCustomer(order.customerPhone)}
                            className="text-xs text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1 mt-1"
                          >
                            <Phone className="w-3 h-3" />
                            {order.customerPhone}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-600 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">{order.deliveryAddress}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {order.deliveryTimeSlot} • ~{order.estimatedTime || 20} dk
                          </p>
                        </div>
                      </div>
                      {/* Product Images */}
                      {order.items && order.items.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-xs text-gray-500 mb-2 font-medium">Ürünler ({order.items.length})</p>
                          <div className="flex gap-2 overflow-x-auto">
                            {order.items.map((item) => (
                              <div key={item.id} className="flex-shrink-0">
                                {item.image ? (
                                  <img 
                                    src={item.image} 
                                    alt={item.name}
                                    className="w-14 h-14 object-cover rounded-lg border border-gray-200"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200">
                                    <Package className="w-5 h-5 text-gray-400" />
                                  </div>
                                )}
                                <p className="text-xs text-gray-600 mt-1 truncate w-14">{item.name}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="space-y-3">
                      {/* Shop Navigation - Always available for assigned orders */}
                      {order.status === 'assigned' && (
                        <>
                          <Button
                            onClick={() => openGoogleMaps(
                              order.floweristName, 
                              order.shopLat, 
                              order.shopLng
                            )}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-2xl h-12 font-medium shadow-lg"
                          >
                            <Store className="w-5 h-5 mr-2" />
                            Dükkan Yol Tarifi
                          </Button>
                          
                          <LongPressButton
                            onComplete={() => handlePickup(order)}
                            disabled={processingOrder === order.id || !currentLocation}
                            color="orange"
                            duration={2000}
                            className="w-full"
                          >
                            {processingOrder === order.id ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>İşleniyor...</span>
                              </>
                            ) : (
                              <>
                                <Package className="w-5 h-5" />
                                <span>Ürünü Teslim Aldım</span>
                              </>
                            )}
                          </LongPressButton>

                          <Button
                            onClick={() => {
                              setOrderToCancel(order);
                              setShowCancelModal(true);
                            }}
                            variant="outline"
                            className="w-full border-2 border-red-300 text-red-600 hover:bg-red-50 rounded-2xl h-12 font-medium"
                          >
                            <XCircle className="w-5 h-5 mr-2" />
                            Siparişi İptal Et
                          </Button>
                        </>
                      )}
                      
                      {/* Customer Navigation - Only after pickup */}
                      {(order.status === 'picked_up' || order.status === 'in_transit') && (
                        <>
                          <Button
                            onClick={() => openGoogleMaps(
                              order.deliveryAddress, 
                              order.deliveryLat, 
                              order.deliveryLng
                            )}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-2xl h-12 font-medium shadow-lg"
                          >
                            <Navigation className="w-5 h-5 mr-2" />
                            Müşteri Yol Tarifi
                          </Button>
                          
                          <LongPressButton
                            onComplete={() => handleDeliver(order)}
                            disabled={processingOrder === order.id || !currentLocation}
                            color="green"
                            duration={2000}
                            className="w-full"
                          >
                            {processingOrder === order.id ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>İşleniyor...</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="w-5 h-5" />
                                <span>Teslim Edildi</span>
                              </>
                            )}
                          </LongPressButton>

                          <Button
                            onClick={() => {
                              setOrderToCancel(order);
                              setShowCancelModal(true);
                            }}
                            variant="outline"
                            className="w-full border-2 border-red-300 text-red-600 hover:bg-red-50 rounded-2xl h-12 font-medium"
                          >
                            <XCircle className="w-5 h-5 mr-2" />
                            Siparişi İptal Et
                          </Button>
                        </>
                      )}
                    </div>

                    {/* Distance Warning */}
                    {!currentLocation && (
                      <div className="mt-3 p-2 bg-amber-50 rounded-lg flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                        <p className="text-xs text-amber-900">
                          Konum izni vererek teslimat islemlerini yapabilirsiniz
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Completed Deliveries */}
      {!showCancelled && completedDeliveries.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Tamamlanan Teslimatlar</h3>
          <div className="space-y-3">
            {completedDeliveries.slice(0, 5).map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <AnimatedCard delay={0}>
                  <div className="p-4 opacity-75">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{order.orderNumber}</span>
                          <StatusBadge status={order.status} size="sm" />
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {order.customerName} • {order.deliveryAddress}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {order.deliveredAt && new Date(order.deliveredAt).toLocaleString('tr-TR')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-emerald-600">+TL {order.deliveryFee}</p>
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto mt-1" />
                      </div>
                    </div>
                  </div>
                </AnimatedCard>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Cancelled Deliveries */}
      {showCancelled && cancelledDeliveries.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">İptal Edilen Teslimatlar</h3>
          <div className="space-y-3">
            {cancelledDeliveries.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <AnimatedCard delay={0}>
                  <div className="p-4 opacity-75">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{order.orderNumber}</span>
                          <StatusBadge status={order.status} size="sm" />
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          {order.floweristName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-red-600">İptal</p>
                      </div>
                    </div>

                    <div className="bg-red-50 rounded-xl p-3 mb-3">
                      <p className="text-xs font-medium text-red-900 mb-1">İptal Nedeni</p>
                      <p className="text-sm text-red-700">{(order as any).cancellationReason || 'Belirtilmemiş'}</p>
                      {(order as any).cancellationDetails && (
                        <p className="text-xs text-red-600 mt-1">{(order as any).cancellationDetails}</p>
                      )}
                    </div>

                    <div className="bg-gray-50 rounded-xl p-3">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-700 truncate">{order.deliveryAddress}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {(order as any).cancelledAt && new Date((order as any).cancelledAt).toLocaleString('tr-TR')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </AnimatedCard>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!showCancelled && activeDeliveries.length === 0 && completedDeliveries.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">Henüz teslimat bulunmuyor</p>
          <p className="text-sm text-gray-400 mt-1">Müsait siparişlerden teslimat kabul edin</p>
        </div>
      )}

      {/* Empty Cancelled State */}
      {showCancelled && cancelledDeliveries.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <XCircle className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">İptal edilen teslimat bulunmuyor</p>
        </div>
      )}

      {/* Cancel Order Modal */}
      {orderToCancel && (
        <CancelOrderModal
          isOpen={showCancelModal}
          onClose={() => {
            setShowCancelModal(false);
            setOrderToCancel(null);
          }}
          onConfirm={handleCancelOrder}
          order={orderToCancel}
          userRole="courier"
          isSubmitting={isCancelling}
        />
      )}
    </div>
  );
}
