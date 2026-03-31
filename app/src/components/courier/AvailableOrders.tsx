import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Navigation, 
  Clock, 
  DollarSign,
  Package,
  CheckCircle2,
  X,
  Search,
  TrendingDown,
  Star,
  Award,
  Send,
  Eye,
  User,
  Phone,
  Calendar,
  FileText,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AnimatedCard } from '@/components/common';
import { useAuth, useCourier } from '@/store';
import { orderService } from '@/services/orderService';
import { bidService } from '@/services/bidService';
import { showToast } from '@/components/common/ToastProvider';
import { cn } from '@/lib/utils';
import { checkUserVerification, showVerificationWarning } from '@/utils/verificationHelper';
import { subscribeToCollection } from '@/lib/firebase';
import { calculateCourierNetAmount } from '@/utils/commissionCalculator';
import type { Order } from '@/types';

export function CourierAvailableOrders() {
  const { user } = useAuth();
  const { isOnline } = useCourier();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewDetailsOrder, setViewDetailsOrder] = useState<Order | null>(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('20');
  const [isSubmittingBid, setIsSubmittingBid] = useState(false);
  const [filterDistance, setFilterDistance] = useState<number>(50); // Varsayılan: Tümü
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Real-time listener for available orders
    if (!isOnline) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    
    // Firebase real-time listener for pending orders
    const unsubscribe = subscribeToCollection(
      'orders',
      (updatedOrders: any[]) => {
        console.log('🔍 Firebase\'den gelen siparişler:', updatedOrders.length);
        console.log('📦 Sipariş detayları:', updatedOrders.map(o => ({
          id: o.id,
          orderNumber: o.orderNumber,
          status: o.status,
          courierId: o.courierId,
          publishAt: o.publishAt,
          deliveryFee: o.deliveryFee,
          maxDeliveryFee: o.maxDeliveryFee
        })));
        
        // Filter: pending status, no courier assigned, and published (no publishAt or publishAt in past)
        const available = updatedOrders.filter(o => {
          const hasCourier = !!o.courierId;
          const isPending = o.status === 'pending';
          
          console.log(`📋 Sipariş ${o.orderNumber}:`, {
            status: o.status,
            isPending,
            hasCourier,
            publishAt: o.publishAt
          });
          
          if (!isPending || hasCourier) {
            console.log(`❌ Filtrelendi: isPending=${isPending}, hasCourier=${hasCourier}`);
            return false;
          }
          
          // CRITICAL: Check publishAt - only show if null or time has passed
          if (!o.publishAt) {
            console.log('✅ publishAt yok, hemen göster');
            return true; // No publishAt = published
          }
          
          // Has publishAt - check if time has passed
          const publishDate = o.publishAt?.toDate ? o.publishAt.toDate() : new Date(o.publishAt);
          const now = new Date();
          const isPast = publishDate <= now;
          
          console.log(`⏰ publishAt kontrolü:`, {
            publishDate: publishDate.toLocaleString('tr-TR'),
            now: now.toLocaleString('tr-TR'),
            isPast
          });
          
          return isPast;
        });
        
        console.log('✅ Müsait siparişler:', available.length);
        setOrders(available);
        setLoading(false);
      },
      [{ field: 'status', operator: '==', value: 'pending' }]
    );

    return () => unsubscribe();
  }, [isOnline]);

  const availableOrders = orders.filter((order: Order) => {
    // Kurye aktif siparişi varsa başka sipariş gösterme
    const hasActiveOrder = orders.some(o => 
      o.courierId === user?.id && 
      ['pending_payment', 'assigned', 'picked_up', 'in_transit'].includes(o.status)
    );
    
    if (hasActiveOrder) return false;
    
    // Sadece pending ve atanmamış siparişleri göster
    // publishAt kontrolü zaten subscribeToCollection'da yapılıyor
    return order.status === 'pending' && 
      !order.courierId &&
      (order.deliveryAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
       order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (!order.distance || order.distance <= filterDistance);
  });

  const submitBid = async () => {
    if (!user?.id || !selectedOrder) return;
    
    // Kimlik doğrulama kontrolü
    const verification = checkUserVerification(user);
    if (!verification.isVerified) {
      showVerificationWarning(verification, () => {
        window.location.hash = '#profile-verification';
      });
      setSelectedOrder(null);
      return;
    }
    
    const amount = parseFloat(bidAmount);
    if (!amount || amount <= 0) {
      showToast.error('Gecerli bir teklif tutari girin');
      return;
    }
    
    setIsSubmittingBid(true);
    
    try {
      const courierUser = user as any;
      await bidService.createBid({
        orderId: selectedOrder.id,
        courierId: user.id,
        courierName: user.name,
        courierRating: courierUser.rating || 4.5,
        courierTotalDeliveries: courierUser.totalDeliveries || 0,
        bidAmount: amount,
        estimatedTime: parseInt(estimatedTime),
        message: bidMessage,
      });
      
      showToast.courierSuccess('Teklifiniz gonderildi! Cicekci onayini bekleyin.');
      setSelectedOrder(null);
      setBidAmount('');
      setBidMessage('');
      setEstimatedTime('20');
    } catch (error) {
      showToast.error('Teklif gonderilemedi');
    } finally {
      setIsSubmittingBid(false);
    }
  };

  const acceptOrder = async (order: Order) => {
    if (!user?.id) return;
    
    // Kimlik doğrulama kontrolü
    const verification = checkUserVerification(user);
    if (!verification.isVerified) {
      showVerificationWarning(verification, () => {
        window.location.hash = '#profile-verification';
      });
      return;
    }
    
    try {
      // Calculate net amount (what courier will receive after 20% commission)
      const netAmount = calculateCourierNetAmount(order.maxDeliveryFee || order.deliveryFee);
      
      // Create a bid with net delivery fee (courier's net earnings)
      const courierUser = user as any;
      const bidId = await bidService.createBid({
        orderId: order.id,
        courierId: user.id,
        courierName: user.name,
        courierRating: courierUser.rating || 4.5,
        courierTotalDeliveries: courierUser.totalDeliveries || 0,
        bidAmount: netAmount, // NET amount courier will receive
        estimatedTime: 20,
        message: 'Maksimum ücreti kabul ediyorum',
      });
      
      // Accept the bid
      await bidService.acceptBid(bidId);
      
      // Update order to pending_payment (waiting for flowerist payment)
      const { updateDocument } = await import('@/lib/firebase');
      await updateDocument('orders', order.id, {
        status: 'pending_payment',
        courierId: user.id,
        courierName: user.name,
        deliveryFee: netAmount, // Store net amount
        acceptedBidId: bidId,
        updatedAt: new Date(),
      });
      
      showToast.courierSuccess('Sipariş kabul edildi! Mağazanın ödemeyi onaylaması bekleniyor.');
      // Orders will update automatically via real-time listener
    } catch (error) {
      const errorMessage = (error as Error).message;
      if (errorMessage.includes('temp_')) {
        showToast.error('Sipariş henüz hazır değil. Lütfen birkaç saniye bekleyin ve tekrar deneyin.');
      } else {
        showToast.error('Sipariş kabul edilemedi: ' + errorMessage);
      }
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
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Müsait Siparişler</h2>
        <p className="text-sm text-gray-500 mt-1">Teslimat yapmak için sipariş seçin</p>
      </div>

      {/* Offline Warning */}
      {!isOnline && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-amber-900">Çevrimdışı Moddasınız</p>
            <p className="text-sm text-amber-700 mt-1">
              Siparişleri görebilmek için Panel sayfasından çevrimiçi olmanız gerekiyor.
            </p>
          </div>
        </motion.div>
      )}

      {/* Active Order Warning */}
      {isOnline && orders.some(o => o.courierId === user?.id && ['assigned', 'picked_up', 'in_transit'].includes(o.status)) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-blue-900">Aktif Siparisiniz Var</p>
            <p className="text-sm text-blue-700 mt-1">
              Mevcut siparişinizi tamamladıktan sonra yeni sipariş alabilirsiniz.
            </p>
          </div>
        </motion.div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Adres veya siparis ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 rounded-xl"
          />
        </div>
        <select
          value={filterDistance}
          onChange={(e) => setFilterDistance(Number(e.target.value))}
          className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm"
        >
          <option value={5}>5 km yakinlik</option>
          <option value={10}>10 km yakinlik</option>
          <option value={20}>20 km yakinlik</option>
          <option value={50}>Tumu</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-gray-500 font-medium mb-1">Toplam</p>
          <p className="text-2xl font-bold text-gray-900">{availableOrders.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-gray-500 font-medium mb-1">Ort. Ücret</p>
          <p className="text-2xl font-bold text-emerald-600">
            ₺{availableOrders.length > 0 
              ? Math.round(availableOrders.reduce((acc: number, o: Order) => acc + o.deliveryFee, 0) / availableOrders.length) 
              : 0}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
          <p className="text-xs text-gray-500 font-medium mb-1">Aktif</p>
          <p className="text-2xl font-bold text-gray-900">{orders.filter(o => o.courierId === user?.id).length}</p>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {availableOrders.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <Package className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500">Müsait sipariş bulunmuyor</p>
          </div>
        ) : (
          availableOrders.map((order: Order, index: number) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <span className="font-bold text-gray-900">{order.orderNumber}</span>
                      <p className="text-sm text-gray-500 mt-1">
                        {order.floweristName}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {order.items.length} ürün
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 mb-1">Kazancınız</p>
                      <p className="text-xl font-bold text-emerald-600">₺{calculateCourierNetAmount(order.maxDeliveryFee || 50)}</p>
                    </div>
                  </div>

                  {/* Product Images */}
                  {order.items && order.items.length > 0 && (
                    <div className="flex gap-2 mb-3 overflow-x-auto">
                      {order.items.slice(0, 3).map((item) => (
                        <div key={item.id} className="flex-shrink-0">
                          {item.image ? (
                            <img 
                              src={item.image} 
                              alt={item.name}
                              onClick={() => {
                                // Görseli tam ekran göster
                                const modal = document.createElement('div');
                                modal.className = 'fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4';
                                modal.onclick = () => modal.remove();
                                const img = document.createElement('img');
                                img.src = item.image!;
                                img.className = 'max-w-full max-h-full object-contain';
                                modal.appendChild(img);
                                document.body.appendChild(modal);
                              }}
                              className="w-16 h-16 rounded-lg object-cover border border-gray-200 cursor-pointer hover:opacity-80 transition-opacity"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                          <span className="text-xs text-gray-500">+{order.items.length - 3}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-gray-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 truncate">{order.deliveryAddress}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {order.deliveryTimeSlot} • ~{order.estimatedTime || 20} dk
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      onClick={() => setViewDetailsOrder(order)}
                      variant="outline"
                      size="sm"
                      className="border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl font-medium h-10"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Detay
                    </Button>
                    <Button
                      onClick={() => acceptOrder(order)}
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium shadow-sm h-10"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Kabul
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedOrder(order);
                        setBidAmount(order.maxDeliveryFee ? (order.maxDeliveryFee * 0.8).toFixed(0) : '40');
                      }}
                      variant="outline"
                      size="sm"
                      className="border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-xl font-medium h-10"
                    >
                      <Send className="w-4 h-4 mr-1" />
                      Teklif
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Bid Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Teklif Ver</h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Order Info */}
              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-xs text-gray-500">Çiçekçi</span>
                    <p className="font-medium text-gray-900 text-sm">{selectedOrder.floweristName}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Müşteri</span>
                    <p className="font-medium text-gray-900 text-sm">{selectedOrder.customerName}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Teslimat Saati</span>
                    <p className="font-medium text-gray-900 text-sm">{selectedOrder.deliveryTimeSlot}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Kazancınız</span>
                    <p className="text-lg font-bold text-[#2d5a27]">₺{calculateCourierNetAmount(selectedOrder.maxDeliveryFee || 50)}</p>
                  </div>
                </div>
              </div>

              {/* Bid Form */}
              <div className="space-y-4">
                <div>
                  <Label>Teklif Tutariniz (TL) *</Label>
                  <p className="text-xs text-gray-500 mt-1 mb-2">
                    İstediğiniz tutarı girebilirsiniz. Daha düşük teklifler önceliklidir.
                  </p>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder="İstediğiniz tutarı girin"
                      min="10"
                      className="pl-10"
                    />
                  </div>
                  
                  {/* Hızlı Seçim Butonları - NET TUTAR (komisyon kesilmiş) */}
                  <div className="grid grid-cols-4 gap-2 mt-3">
                    {selectedOrder.maxDeliveryFee && [0.6, 0.7, 0.8, 0.9].map((ratio) => {
                      const netAmount = Math.round(calculateCourierNetAmount(selectedOrder.maxDeliveryFee!) * ratio);
                      return (
                        <button
                          key={ratio}
                          onClick={() => setBidAmount(netAmount.toString())}
                          className={cn(
                            'px-2 py-2 rounded-lg text-xs font-medium transition-all',
                            bidAmount === netAmount.toString()
                              ? 'bg-[#2d5a27] text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          )}
                        >
                          %{ratio * 100}
                          <br />
                          <span className="text-[10px]">₺{netAmount}</span>
                        </button>
                      );
                    })}
                  </div>
                  
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {selectedOrder.maxDeliveryFee && [1.0, 1.2, 1.5, 2.0].map((ratio) => {
                      const netAmount = Math.round(calculateCourierNetAmount(selectedOrder.maxDeliveryFee!) * ratio);
                      return (
                        <button
                          key={ratio}
                          onClick={() => setBidAmount(netAmount.toString())}
                          className={cn(
                            'px-2 py-2 rounded-lg text-xs font-medium transition-all',
                            bidAmount === netAmount.toString()
                              ? 'bg-[#2d5a27] text-white'
                              : ratio === 1.0
                                ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                          )}
                        >
                          {ratio === 1.0 ? 'Tam' : `+%${(ratio - 1) * 100}`}
                          <br />
                          <span className="text-[10px]">₺{netAmount}</span>
                        </button>
                      );
                    })}
                  </div>
                  
                  {/* Net Kazanç Göstergesi */}
                  {bidAmount && (
                    <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-emerald-900">Net Kazancınız</span>
                        <span className="text-lg font-bold text-emerald-600">
                          ₺{parseFloat(bidAmount).toFixed(0)}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-700 mt-1">
                        Teslimat sonrası cüzdanınıza yatacak tutar
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <Label>Tahmini Teslimat Suresi (dk)</Label>
                  <div className="relative mt-1">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      type="number"
                      value={estimatedTime}
                      onChange={(e) => setEstimatedTime(e.target.value)}
                      placeholder="20"
                      min="10"
                      max="120"
                      className="pl-10"
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    {[15, 20, 25, 30, 40].map((time) => (
                      <button
                        key={time}
                        onClick={() => setEstimatedTime(time.toString())}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                          estimatedTime === time.toString()
                            ? 'bg-[#2d5a27] text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        )}
                      >
                        {time} dk
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Mesaj (Istege Bagli)</Label>
                  <textarea
                    value={bidMessage}
                    onChange={(e) => setBidMessage(e.target.value)}
                    placeholder="Hizli teslimat garantisi..."
                    className="w-full px-3 py-2 border rounded-xl min-h-[60px] resize-none focus:ring-2 focus:ring-[#2d5a27]/20 focus:border-[#2d5a27] outline-none mt-1"
                    maxLength={200}
                  />
                  <p className="text-xs text-gray-400 mt-1">{bidMessage.length}/200</p>
                </div>

                {/* Your Stats */}
                <div className="bg-blue-50 rounded-xl p-3">
                  <p className="text-xs font-medium text-blue-900 mb-2">Profiliniz</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-500" />
                      <span className="text-sm text-blue-900">{(user as any)?.rating || 4.5} Puan</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-blue-600" />
                      <span className="text-sm text-blue-900">{(user as any)?.totalDeliveries || 0} Teslimat</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 rounded-xl"
                >
                  Iptal
                </Button>
                <Button
                  onClick={submitBid}
                  disabled={isSubmittingBid || !bidAmount}
                  className="flex-1 bg-[#2d5a27] hover:bg-[#234a1f] text-white rounded-xl"
                >
                  {isSubmittingBid ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                      />
                      Gonderiliyor...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Teklif Gonder
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Order Details Modal */}
      <AnimatePresence>
        {viewDetailsOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setViewDetailsOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-4 border-b border-gray-100">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Sipariş Detayları</h3>
                  <p className="text-sm text-gray-500">{viewDetailsOrder.orderNumber}</p>
                </div>
                <button
                  onClick={() => setViewDetailsOrder(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                {/* Flowerist Info */}
                <div className="bg-gradient-to-r from-[#2d5a27]/10 to-emerald-50 rounded-xl p-3">
                  <p className="text-xs font-medium text-[#2d5a27] mb-2">ÇİÇEKÇİ</p>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-[#2d5a27] flex items-center justify-center text-white font-bold">
                      {viewDetailsOrder.floweristName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{viewDetailsOrder.floweristName}</p>
                      {(viewDetailsOrder as any).shopAddress && (
                        <p className="text-xs text-gray-600 truncate">{(viewDetailsOrder as any).shopAddress}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="bg-blue-50 rounded-xl p-3">
                  <p className="text-xs font-medium text-blue-900 mb-2">MÜŞTERİ</p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                      <span className="text-sm font-medium text-gray-900">{viewDetailsOrder.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                      <a href={`tel:${viewDetailsOrder.customerPhone}`} className="text-sm text-blue-600 hover:underline">
                        {viewDetailsOrder.customerPhone}
                      </a>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-700">{viewDetailsOrder.deliveryAddress}</p>
                    </div>
                  </div>
                </div>

                {/* Delivery Info */}
                <div className="bg-amber-50 rounded-xl p-3">
                  <p className="text-xs font-medium text-amber-900 mb-2">TESLİMAT</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-amber-600" />
                      <div>
                        <p className="text-xs text-gray-500">Tarih</p>
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(viewDetailsOrder.deliveryDate).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <div>
                        <p className="text-xs text-gray-500">Saat</p>
                        <p className="text-sm font-medium text-gray-900">{viewDetailsOrder.deliveryTimeSlot}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <div>
                        <p className="text-xs text-gray-500">Süre</p>
                        <p className="text-sm font-medium text-gray-900">~{viewDetailsOrder.estimatedTime || 20} dk</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Products */}
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs font-medium text-gray-900 mb-2">ÜRÜNLER ({viewDetailsOrder.items.length})</p>
                  <div className="space-y-2">
                    {viewDetailsOrder.items.map((item) => (
                      <div key={item.id} className="flex items-start gap-2 bg-white rounded-lg p-2">
                        {item.image ? (
                          <img 
                            src={item.image} 
                            alt={item.name}
                            onClick={(e) => {
                              e.stopPropagation();
                              // Görseli tam ekran göster
                              const modal = document.createElement('div');
                              modal.className = 'fixed inset-0 z-[99999] bg-black/90 flex items-center justify-center p-4';
                              modal.onclick = () => modal.remove();
                              const img = document.createElement('img');
                              img.src = item.image!;
                              img.className = 'max-w-full max-h-full object-contain';
                              modal.appendChild(img);
                              document.body.appendChild(modal);
                            }}
                            className="w-12 h-12 rounded-lg object-cover flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <Package className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm truncate">{item.name}</p>
                          {item.description && (
                            <p className="text-xs text-gray-600 truncate">{item.description}</p>
                          )}
                          <p className="text-xs text-gray-500">Adet: {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                {viewDetailsOrder.notes && (
                  <div className="bg-purple-50 rounded-xl p-3">
                    <div className="flex items-start gap-2">
                      <FileText className="w-3.5 h-3.5 text-purple-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-purple-900 mb-1">NOTLAR</p>
                        <p className="text-sm text-gray-700">{viewDetailsOrder.notes}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Info */}
                <div className="bg-emerald-50 rounded-xl p-3">
                  <p className="text-xs font-medium text-emerald-900 mb-2">KAZANÇ</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Net Kazancınız</span>
                    <span className="text-xl font-bold text-[#2d5a27]">₺{calculateCourierNetAmount(viewDetailsOrder.maxDeliveryFee || 50)}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Bu tutarı kabul edebilir veya farklı teklif verebilirsiniz
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4 flex gap-2">
                <Button
                  onClick={() => {
                    acceptOrder(viewDetailsOrder);
                    setViewDetailsOrder(null);
                  }}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Kabul Et (₺{calculateCourierNetAmount(viewDetailsOrder.maxDeliveryFee || 50)})
                </Button>
                <Button
                  onClick={() => {
                    setSelectedOrder(viewDetailsOrder);
                    setViewDetailsOrder(null);
                    // Set default bid to 80% of net amount
                    const netAmount = calculateCourierNetAmount(viewDetailsOrder.maxDeliveryFee || 50);
                    setBidAmount((netAmount * 0.8).toFixed(0));
                  }}
                  variant="outline"
                  className="flex-1 border-[#2d5a27] text-[#2d5a27] hover:bg-[#2d5a27] hover:text-white rounded-xl"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Teklif Ver
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
