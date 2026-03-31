import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Plus, 
  MapPin, 
  Phone, 
  Calendar, 
  Clock,
  MoreVertical,
  Truck,
  User,
  Star,
  Award,
  CheckCircle2,
  X,
  MessageSquare,
  TrendingDown,
  XCircle,
  Navigation,
  CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AnimatedCard, StatusBadge, CourierTrackingMap } from '@/components/common';
import { useAuth } from '@/store';
import { orderService } from '@/services/orderService';
import { bidService } from '@/services/bidService';
import { showToast } from '@/components/common/ToastProvider';
import { NewOrderModal } from '@/components/orders/NewOrderModal';
import { CancelOrderModal } from '@/components/orders/CancelOrderModal';
import { ModernOrderCard } from '@/components/orders/ModernOrderCard';
import { ReviewModal } from '@/components/reviews';
import { reviewService } from '@/services/reviewService';
import { PaymentApprovalModal } from '@/components/orders/PaymentApprovalModal';
import { calculateCourierNetAmount, calculateFloweristPayment, COURIER_COMMISSION_RATE, FLOWERIST_COMMISSION_RATE } from '@/utils/commissionCalculator';
import { cn } from '@/lib/utils';
import { checkUserVerification, showVerificationWarning } from '@/utils/verificationHelper';
import type { Order, OrderStatus, CourierBid } from '@/types';

const statusFilters: { value: OrderStatus | 'all' | 'cancelled'; label: string }[] = [
  { value: 'all', label: 'Aktif' },
  { value: 'pending', label: 'Bekliyor' },
  { value: 'pending_payment', label: 'Ödeme Bekliyor' },
  { value: 'assigned', label: 'Atandi' },
  { value: 'picked_up', label: 'Alindi' },
  { value: 'in_transit', label: 'Yolda' },
  { value: 'delivered', label: 'Teslim Edildi' },
  { value: 'cancelled', label: 'İptal Edilenler' },
];

export function FloweristOrders() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all' | 'cancelled'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderBids, setOrderBids] = useState<Record<string, CourierBid[]>>({});
  const [showBidsModal, setShowBidsModal] = useState(false);
  const [selectedOrderForBids, setSelectedOrderForBids] = useState<Order | null>(null);
  const [acceptingBidId, setAcceptingBidId] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [orderToReview, setOrderToReview] = useState<Order | null>(null);
  const [canReviewOrder, setCanReviewOrder] = useState<Record<string, boolean>>({});
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [orderToPay, setOrderToPay] = useState<Order | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);

  // Yeni sipariş oluşturma kontrolü
  const handleNewOrderClick = () => {
    const verification = checkUserVerification(user);
    if (!verification.isVerified) {
      showVerificationWarning(verification, () => {
        // Profil sayfasına yönlendir - kimlik doğrulama sekmesi
        window.location.hash = '#profile-verification';
      });
      return;
    }
    setIsNewOrderModalOpen(true);
  };

  useEffect(() => {
    if (!user?.id) return;

    // Subscribe to real-time orders
    const unsubscribe = orderService.subscribeToOrders(
      user.id,
      'flowerist',
      (updatedOrders) => {
        setOrders(updatedOrders);
        setLoading(false);
        
        // Check for pending_payment orders and show payment modal (only if not already showing)
        // Only auto-open for the first pending_payment order
        if (!showPaymentModal && !orderToPay) {
          const pendingPayment = updatedOrders.find(o => o.status === 'pending_payment');
          if (pendingPayment && !pendingPayment.id.startsWith('temp_')) {
            setOrderToPay(pendingPayment);
            setShowPaymentModal(true);
          }
        }
      }
    );

    // Fetch wallet balance
    const fetchWalletBalance = async () => {
      try {
        const { getDocument } = await import('@/lib/firebase');
        const userData = await getDocument('users', user.id);
        if (userData) {
          setWalletBalance((userData as any).walletBalance || 0);
        }
      } catch (error) {
        console.error('Error fetching wallet balance:', error);
      }
    };
    
    fetchWalletBalance();

    return () => unsubscribe();
  }, [user?.id]);

  // Real-time bid subscriptions for pending orders
  useEffect(() => {
    const unsubscribes: (() => void)[] = [];
    
    // Subscribe to bids for each pending order
    orders.forEach((order) => {
      if (order.status === 'pending' && !order.courierId) {
        const unsubscribe = bidService.subscribeToBids(order.id, (bids) => {
          setOrderBids(prev => ({ ...prev, [order.id]: bids }));
        });
        unsubscribes.push(unsubscribe);
      }
    });

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };
  }, [orders]);

  const filteredOrders = orders
    .filter((order: Order) => {
      const matchesSearch = 
        order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.deliveryAddress.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Filtre mantığı
      let matchesStatus = false;
      if (statusFilter === 'all') {
        // "Aktif" - İptal edilmemiş tüm siparişler
        matchesStatus = order.status !== 'cancelled';
      } else if (statusFilter === 'cancelled') {
        // Sadece iptal edilenler
        matchesStatus = order.status === 'cancelled';
      } else {
        // Belirli bir durum
        matchesStatus = order.status === statusFilter;
      }
      
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      // Öncelik sırası: pending > pending_payment > assigned > picked_up > in_transit > delivered > cancelled
      const statusPriority: Record<OrderStatus, number> = {
        'pending': 1,
        'pending_payment': 2,
        'assigned': 3,
        'picked_up': 4,
        'in_transit': 5,
        'delivered': 6,
        'cancelled': 7,
      };
      
      const priorityA = statusPriority[a.status] || 99;
      const priorityB = statusPriority[b.status] || 99;
      
      if (priorityA !== priorityB) {
        return priorityA - priorityB; // Düşük öncelik numarası üstte
      }
      
      // Aynı durumdaysa, yeni siparişler üstte
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const handleAcceptBid = async (bid: CourierBid, order: Order) => {
    setAcceptingBidId(bid.id);
    
    try {
      // Accept the bid
      await bidService.acceptBid(bid.id);

      // Update order to pending_payment status (waiting for payment)
      const { updateDocument } = await import('@/lib/firebase');
      await updateDocument('orders', order.id, {
        status: 'pending_payment',
        courierId: bid.courierId,
        courierName: bid.courierName,
        deliveryFee: bid.bidAmount,
        acceptedBidId: bid.id,
        updatedAt: new Date(),
      });

      showToast.flowerSuccess('Teklif kabul edildi! Lütfen ödeme yapın.');
      
      setShowBidsModal(false);
      setSelectedOrderForBids(null);
      
      // Show payment modal (only if order is not temp)
      if (!order.id.startsWith('temp_')) {
        setOrderToPay({ ...order, courierId: bid.courierId, courierName: bid.courierName, deliveryFee: bid.bidAmount });
        setShowPaymentModal(true);
      } else {
        showToast.warning('Sipariş kaydediliyor...', 'Lütfen birkaç saniye bekleyin');
      }

    } catch (error) {
      showToast.error('Teklif kabul edilemedi: ' + (error as Error).message);
    } finally {
      setAcceptingBidId(null);
    }
  };

  const viewBids = async (order: Order) => {
    setSelectedOrderForBids(order);
    const bids = await bidService.getBidsForOrder(order.id);
    setOrderBids(prev => ({ ...prev, [order.id]: bids }));
    setShowBidsModal(true);
    
    // Body scroll'u engelle ve pozisyonu sabitle
    const scrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
  };

  // Modal kapanınca body scroll'u geri aç
  useEffect(() => {
    if (!showBidsModal) {
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
      }
    }
  }, [showBidsModal]);

  const handleCancelOrder = async (reason: string, details: string) => {
    if (!orderToCancel) return;
    
    setIsCancelling(true);
    try {

      await orderService.cancelOrder(orderToCancel.id, reason, details, 'flowerist');
      showToast.flowerSuccess('Sipariş iptal edildi');
      setShowCancelModal(false);
      setOrderToCancel(null);
      
      // Sayfayı yenile - siparişler otomatik güncellenecek

    } catch (error) {
      console.error('❌ İptal hatası:', error);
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
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Siparişler</h2>
          <p className="text-sm text-gray-500 mt-1">Tüm siparişlerinizi yönetin</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={handleNewOrderClick}
            className="bg-gradient-to-r from-[#2d5a27] to-[#4a7c43] text-white rounded-xl"
          >
            <Plus className="w-4 h-4 mr-2" />
            Yeni Siparis
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Siparis ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 rounded-xl"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setStatusFilter(filter.value)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all',
                statusFilter === filter.value
                  ? 'bg-[#2d5a27] text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <Truck className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500">Siparis bulunamadi</p>
          </div>
        ) : (
          filteredOrders.map((order, index) => (
            <div key={order.id}>
              <ModernOrderCard
                order={order}
                onMenuClick={order.status !== 'cancelled' && order.status !== 'delivered' ? () => {
                  setOrderToCancel(order);
                  setShowCancelModal(true);
                } : undefined}
                onTrackingClick={order.courierId ? () => {
                  // Direkt modal aç - konum kontrolü yapma
                  setTrackingOrder(order);
                } : undefined}
                showTracking={Boolean(order.courierId)}
              />
              
              {/* Teklif butonu - pending siparişler için */}
              {order.status === 'pending' && !order.courierId && (
                <div className="mt-2 flex justify-end">
                  {orderBids[order.id] && orderBids[order.id].length > 0 ? (
                    <Button
                      onClick={() => viewBids(order)}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs"
                    >
                      <Star className="w-3 h-3 mr-1" />
                      {orderBids[order.id].length} Teklif Görüntüle
                    </Button>
                  ) : null}
                </div>
              )}
              
              {/* Ödeme butonu - pending_payment siparişler için */}
              {order.status === 'pending_payment' && !order.id.startsWith('temp_') && (
                <div className="mt-2 flex justify-end">
                  <Button
                    onClick={() => {
                      setOrderToPay(order);
                      setShowPaymentModal(true);
                    }}
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs animate-pulse"
                  >
                    <CreditCard className="w-3 h-3 mr-1" />
                    Ödeme Yap
                  </Button>
                </div>
              )}
              
              {/* Değerlendirme butonu - teslim edilmiş siparişler için */}
              {order.status === 'delivered' && order.courierId && (
                <div className="mt-2 flex justify-end">
                  <Button
                    onClick={async () => {
                      // Check if already reviewed
                      const canReview = await reviewService.canReviewOrder(order.id, user!.id);
                      if (!canReview) {
                        showToast.warning('Bu siparişi zaten değerlendirdiniz');
                        return;
                      }
                      setOrderToReview(order);
                      setShowReviewModal(true);
                    }}
                    size="sm"
                    className="bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl text-xs"
                  >
                    <Star className="w-3 h-3 mr-1" />
                    Değerlendir
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Bids Modal */}
      {showBidsModal && selectedOrderForBids && createPortal(
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm"
          style={{ 
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            margin: 0
          }}
          onClick={() => setShowBidsModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl p-6"
            style={{
              maxWidth: '700px',
              width: '100%',
              maxHeight: '85vh',
              overflowY: 'auto',
              position: 'relative',
              margin: 0
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                  <h3 className="text-lg font-semibold text-gray-900">Kurye Teklifleri</h3>
                  <p className="text-sm text-gray-500">{selectedOrderForBids.orderNumber}</p>
                </div>
                <button
                  onClick={() => setShowBidsModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Order Info */}
              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Müşteri</p>
                    <p className="font-medium text-gray-900">{selectedOrderForBids.customerName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Ürün Sayısı</p>
                    <p className="font-medium text-gray-900">{selectedOrderForBids.items.length} adet</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Teslimat Adresi</p>
                    <p className="font-medium text-gray-900 text-sm">{selectedOrderForBids.deliveryAddress}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Maks. Kurye Ücreti</p>
                    <p className="text-lg font-bold text-[#2d5a27]">₺{calculateCourierNetAmount(selectedOrderForBids.maxDeliveryFee || 50)}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      (Kurye net kazancı)
                    </p>
                  </div>
                </div>
              </div>

              {/* Bids List */}
              <div className="space-y-3">
                {orderBids[selectedOrderForBids.id] && orderBids[selectedOrderForBids.id].length > 0 ? (
                  <>
                    <p className="text-sm text-gray-500 mb-2">
                      {orderBids[selectedOrderForBids.id].length} teklif alindi. En uygun teklifi secin.
                    </p>
                    {orderBids[selectedOrderForBids.id]
                      .sort((a, b) => a.bidAmount - b.bidAmount) // Sort by lowest bid first
                      .map((bid, index) => (
                        <motion.div
                          key={bid.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={cn(
                            'border-2 rounded-xl p-4 transition-all',
                            bid.status === 'accepted' 
                              ? 'border-emerald-500 bg-emerald-50'
                              : bid.status === 'rejected'
                                ? 'border-gray-200 bg-gray-50 opacity-50'
                                : index === 0
                                  ? 'border-blue-500 bg-blue-50'
                                  : 'border-gray-200 hover:border-[#2d5a27] hover:bg-[#2d5a27]/5'
                          )}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] flex items-center justify-center text-white font-bold">
                                {bid.courierName.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900">{bid.courierName}</p>
                                <div className="flex items-center gap-3 mt-1">
                                  <div className="flex items-center gap-1">
                                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                    <span className="text-xs text-gray-600">{bid.courierRating}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Award className="w-3 h-3 text-blue-500" />
                                    <span className="text-xs text-gray-600">{bid.courierTotalDeliveries} teslimat</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            {index === 0 && bid.status === 'pending' && (
                              <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                                En Dusuk
                              </span>
                            )}
                            {bid.status === 'accepted' && (
                              <span className="text-xs font-medium text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Kabul Edildi
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-3 gap-3 mb-3">
                            <div className="bg-white rounded-lg p-2">
                              <p className="text-xs text-gray-500">Kurye Teklifi</p>
                              <p className={cn(
                                "text-lg font-bold",
                                bid.bidAmount > (selectedOrderForBids.maxDeliveryFee || 0)
                                  ? "text-red-600"
                                  : "text-[#2d5a27]"
                              )}>
                                ₺{bid.bidAmount}
                              </p>
                              <p className="text-xs text-gray-500">
                                Net tutar (kurye alacak)
                              </p>
                            </div>
                            <div className="bg-white rounded-lg p-2">
                              <p className="text-xs text-gray-500">Tahmini Sure</p>
                              <p className="text-lg font-bold text-gray-900">{bid.estimatedTime} dk</p>
                            </div>
                            <div className="bg-white rounded-lg p-2">
                              {selectedOrderForBids.maxDeliveryFee && bid.bidAmount <= calculateCourierNetAmount(selectedOrderForBids.maxDeliveryFee) ? (
                                <>
                                  <p className="text-xs text-gray-500">Tasarruf</p>
                                  <p className="text-lg font-bold text-emerald-600">
                                    ₺{Math.round(calculateCourierNetAmount(selectedOrderForBids.maxDeliveryFee) - bid.bidAmount)}
                                  </p>
                                </>
                              ) : (
                                <>
                                  <p className="text-xs text-gray-500">Ek Maliyet</p>
                                  <p className="text-lg font-bold text-red-600">
                                    +₺{Math.round(bid.bidAmount - calculateCourierNetAmount(selectedOrderForBids.maxDeliveryFee || 0))}
                                  </p>
                                </>
                              )}
                            </div>
                          </div>

                          {bid.message && (
                            <div className="bg-white rounded-lg p-3 mb-3">
                              <div className="flex items-start gap-2">
                                <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-gray-700">{bid.message}</p>
                              </div>
                            </div>
                          )}

                          {bid.status === 'pending' && (
                            <Button
                              onClick={() => handleAcceptBid(bid, selectedOrderForBids)}
                              disabled={acceptingBidId !== null}
                              className="w-full bg-[#2d5a27] hover:bg-[#234a1f] text-white rounded-xl"
                            >
                              {acceptingBidId === bid.id ? (
                                <>
                                  <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                                  />
                                  Kabul Ediliyor...
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-4 h-4 mr-2" />
                                  Teklifi Kabul Et
                                </>
                              )}
                            </Button>
                          )}

                          {bid.status === 'accepted' && (
                            <Button
                              onClick={() => {
                                // Close bids modal and open payment modal (only if not temp)
                                setShowBidsModal(false);
                                setSelectedOrderForBids(null);
                                
                                if (!selectedOrderForBids.id.startsWith('temp_')) {
                                  setOrderToPay({ 
                                    ...selectedOrderForBids, 
                                    courierId: bid.courierId, 
                                    courierName: bid.courierName, 
                                    deliveryFee: bid.bidAmount 
                                  });
                                  setShowPaymentModal(true);
                                } else {
                                  showToast.warning('Sipariş kaydediliyor...', 'Lütfen birkaç saniye bekleyin');
                                }
                              }}
                              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
                            >
                              <CheckCircle2 className="w-4 h-4 mr-2" />
                              Ödeme Yap
                            </Button>
                          )}

                          <p className="text-xs text-gray-400 mt-2">
                            {new Date(bid.createdAt).toLocaleString('tr-TR')}
                          </p>
                        </motion.div>
                      ))}
                  </>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                      <TrendingDown className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500">Henuz teklif yok</p>
                    <p className="text-sm text-gray-400 mt-1">Kuryeler yakinda teklif verecek</p>
                  </div>
                )}
              </div>
          </motion.div>
        </motion.div>,
        document.body
      )}

      {/* New Order Modal */}
      <NewOrderModal
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
        onSuccess={() => {
          // Orders will be updated automatically via subscription
        }}
      />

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
          userRole="flowerist"
          isSubmitting={isCancelling}
        />
      )}

      {/* Review Modal */}
      {orderToReview && user && (
        <ReviewModal
          isOpen={showReviewModal}
          onClose={() => {
            setShowReviewModal(false);
            setOrderToReview(null);
          }}
          order={orderToReview}
          reviewerId={user.id}
          reviewerName={user.name}
          reviewerRole="flowerist"
        />
      )}

      {/* Courier Tracking Map */}
      {trackingOrder && trackingOrder.courierId && user?.id && (
        <CourierTrackingMap
          orderId={trackingOrder.id}
          courierId={trackingOrder.courierId}
          floweristId={user.id}
          shopLat={trackingOrder.shopLat || 0}
          shopLng={trackingOrder.shopLng || 0}
          deliveryLat={trackingOrder.deliveryLat || 0}
          deliveryLng={trackingOrder.deliveryLng || 0}
          courierName={trackingOrder.courierName}
          onClose={() => setTrackingOrder(null)}
        />
      )}

      {/* Payment Approval Modal */}
      {orderToPay && (
        <PaymentApprovalModal
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false);
            setOrderToPay(null);
          }}
          order={orderToPay}
          userWalletBalance={walletBalance}
          onPaymentComplete={() => {
            // Refresh wallet balance
            const fetchWalletBalance = async () => {
              try {
                const { getDocument } = await import('@/lib/firebase');
                const userData = await getDocument('users', user!.id);
                if (userData) {
                  setWalletBalance((userData as any).walletBalance || 0);
                }
              } catch (error) {
                console.error('Error fetching wallet balance:', error);
              }
            };
            fetchWalletBalance();
          }}
        />
      )}
    </div>
  );
}
