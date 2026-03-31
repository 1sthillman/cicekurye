import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  ShoppingBag, 
  TrendingUp, 
  Clock, 
  Star,
  ArrowUpRight,
  Package,
  CheckCircle2,
  Users,
  Truck,
  Calendar
} from 'lucide-react';
import { AnimatedNumber, StatusBadge } from '@/components/common';
import { useAuth, useUI } from '@/store';
import { orderService } from '@/services/orderService';
import { NewOrderModal } from '@/components/orders/NewOrderModal';
import { checkUserVerification, showVerificationWarning } from '@/utils/verificationHelper';
import { cn } from '@/lib/utils';
import type { Order } from '@/types';

const quickActions = [
  { id: 'new', label: 'Yeni Siparis', icon: Package, color: 'from-indigo-500 to-purple-600', iconColor: 'bg-indigo-500' },
  { id: 'track', label: 'Teslimat Takibi', icon: Truck, color: 'from-emerald-500 to-teal-600', iconColor: 'bg-emerald-500' },
  { id: 'reports', label: 'Raporlar', icon: TrendingUp, color: 'from-amber-500 to-orange-600', iconColor: 'bg-amber-500' },
];

export function FloweristDashboard() {
  const { user } = useAuth();
  const { setActiveTab } = useUI();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = orderService.subscribeToOrders(
      user.id,
      'flowerist',
      (updatedOrders) => {
        setOrders(updatedOrders);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.id]);

  // Memoize expensive calculations
  const todayOrders = useMemo(() => {
    const today = new Date().toDateString();
    return orders.filter(o => new Date(o.createdAt).toDateString() === today);
  }, [orders]);

  const stats = useMemo(() => [
    {
      id: 'today',
      label: 'Bugünkü Siparişler',
      value: todayOrders.length,
      icon: ShoppingBag,
      gradient: 'from-violet-500 to-purple-600',
      iconBg: 'bg-violet-500',
      action: 'orders',
    },
    {
      id: 'revenue',
      label: 'Aylık Kurye Gideri',
      value: orders
        .filter(o => o.status === 'delivered' || o.status === 'in_transit' || o.status === 'picked_up' || o.status === 'assigned')
        .reduce((sum, o) => sum + (o.deliveryFee || 0), 0),
      prefix: '₺',
      icon: TrendingUp,
      gradient: 'from-emerald-500 to-teal-600',
      iconBg: 'bg-emerald-500',
      action: 'payments',
    },
    {
      id: 'pending',
      label: 'Bekleyen Siparişler',
      value: orders.filter(o => o.status === 'pending').length,
      icon: Clock,
      gradient: 'from-amber-500 to-orange-600',
      iconBg: 'bg-amber-500',
      action: 'orders',
    },
    {
      id: 'completed',
      label: 'Teslim Edilenler',
      value: orders.filter(o => o.status === 'delivered').length,
      icon: CheckCircle2,
      gradient: 'from-blue-500 to-cyan-600',
      iconBg: 'bg-blue-500',
      action: 'orders',
    },
  ], [orders, todayOrders.length]);

  const recentOrders = useMemo(() => 
    [...orders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5),
    [orders]
  );

  const deliveredOrders = useMemo(() => 
    orders.filter(o => o.status === 'delivered'),
    [orders]
  );

  const handleQuickAction = useCallback((actionId: string) => {
    if (actionId === 'new') {
      // Kimlik doğrulama kontrolü
      const verification = checkUserVerification(user);
      if (!verification.isVerified) {
        showVerificationWarning(verification, () => {
          // Profil sayfasına yönlendir - kimlik doğrulama sekmesi
          window.location.hash = '#profile-verification';
        });
        return;
      }
      // Scroll to top before opening modal
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setIsNewOrderModalOpen(true);
    } else if (actionId === 'track') {
      // Teslimat takibi - siparişler sayfasına git
      setActiveTab('orders');
    } else if (actionId === 'reports') {
      // Raporlar - ödemeler sayfasına git
      setActiveTab('payments');
    }
  }, [user, setActiveTab, setIsNewOrderModalOpen]);

  const handleStatClick = useCallback((action: string) => {
    setActiveTab(action as any);
  }, [setActiveTab]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-700" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Premium Header with 3D Effects */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="ultra-card p-6 relative overflow-hidden"
      >
        {/* Subtle Background Gradient - Reduced blur for performance */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-rose-100/20 via-purple-100/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="icon-3d w-16 h-16 rounded-2xl gradient-rose flex items-center justify-center shadow-lg glow-violet">
                <span className="text-3xl">🌸</span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-3 border-white flex items-center justify-center shadow-lg glow-emerald">
                <span className="text-xs font-bold">✓</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold mb-1 tracking-wide uppercase">Çiçekçi Paneli</p>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{(user as any)?.shopName || user?.name}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-200/50 shadow-lg">
              <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
              <span className="text-base font-bold text-slate-900">{((user as any)?.rating || 0).toFixed(1)}</span>
            </div>
            <div className="px-5 py-2.5 glass-premium rounded-2xl border border-slate-200/50 shadow-lg">
              <p className="text-xs text-slate-600 font-semibold">{orders.length} Sipariş</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid with 3D Cards */}
      <div className="grid grid-cols-2 gap-5">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          
          return (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05, duration: 0.2 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleStatClick(stat.action)}
            >
              <div className="ultra-card p-6 cursor-pointer relative overflow-hidden group">
                {/* Mesh Gradient Background - Simplified */}
                <div className={cn('absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none',
                  index === 0 && 'bg-gradient-to-br from-violet-50/80 via-purple-50/60 to-transparent',
                  index === 1 && 'bg-gradient-to-br from-emerald-50/80 via-teal-50/60 to-transparent',
                  index === 2 && 'bg-gradient-to-br from-amber-50/80 via-orange-50/60 to-transparent',
                  index === 3 && 'bg-gradient-to-br from-blue-50/80 via-cyan-50/60 to-transparent'
                )} />
                
                <div className="relative z-10">
                  <div className={cn(
                    'icon-3d w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-xl transition-transform duration-200 group-hover:scale-105',
                    stat.iconBg,
                    index === 0 && 'glow-violet',
                    index === 1 && 'glow-emerald',
                    index === 2 && 'glow-amber',
                    index === 3 && 'glow-blue'
                  )}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <p className="text-xs text-slate-500 mb-2 font-semibold tracking-wide uppercase">{stat.label}</p>
                  <p className="text-3xl font-bold text-slate-900 tracking-tight">
                    <AnimatedNumber 
                      value={stat.value} 
                      prefix={stat.prefix}
                    />
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions with 3D Effects */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        <h3 className="text-sm font-bold text-slate-900 mb-4 tracking-tight">Hızlı İşlemler</h3>
        <div className="grid grid-cols-3 gap-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.button
                key={action.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + index * 0.05, duration: 0.2 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleQuickAction(action.id)}
                className="ultra-card p-6 relative overflow-hidden group"
              >
                {/* Gradient Background on Hover - Simplified */}
                <div className={cn('absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none',
                  index === 0 && 'bg-gradient-to-br from-indigo-50/90 via-purple-50/70 to-transparent',
                  index === 1 && 'bg-gradient-to-br from-emerald-50/90 via-teal-50/70 to-transparent',
                  index === 2 && 'bg-gradient-to-br from-amber-50/90 via-orange-50/70 to-transparent'
                )} />
                
                <div className="relative z-10 flex flex-col items-center gap-3">
                  <div className={cn(
                    'icon-3d w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-transform duration-200 group-hover:scale-105',
                    action.iconColor,
                    index === 0 && 'glow-violet',
                    index === 1 && 'glow-emerald',
                    index === 2 && 'glow-amber'
                  )}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-sm font-bold text-slate-700 text-center tracking-tight">{action.label}</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Weekly Expenses Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.3 }}
        className="ultra-card p-5"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Kurye Giderleri</h3>
            <p className="text-xs text-slate-500 mt-1">Teslim edilen siparişler</p>
          </div>
          <span className="text-lg font-bold text-red-600">
            TL {deliveredOrders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0)}
          </span>
        </div>
        
        <div className="h-48 flex items-end justify-between gap-2">
          {(() => {
            if (deliveredOrders.length === 0) {
              return (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                  Henüz teslim edilen sipariş yok
                </div>
              );
            }
            
            // Son 7 siparişi göster (veya daha azsa hepsini)
            const recentOrders = deliveredOrders.slice(-7);
            const maxAmount = Math.max(...recentOrders.map(o => o.deliveryFee || 0), 1);
            
            return recentOrders.map((order, index) => {
              const height = order.deliveryFee && order.deliveryFee > 0 
                ? Math.max(((order.deliveryFee || 0) / maxAmount) * 100, 5) 
                : 5;
              const isZero = !order.deliveryFee || order.deliveryFee === 0;
              
              return (
                <div key={order.id} className="flex-1 flex flex-col items-center gap-2">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ duration: 0.5, delay: 0.35 + index * 0.03, ease: "easeOut" }}
                    className={cn(
                      "w-full rounded-t-lg relative group cursor-pointer",
                      isZero 
                        ? "bg-gray-200" 
                        : "bg-gradient-to-t from-red-600 to-red-400 shadow-lg shadow-red-500/20"
                    )}
                    style={{ minHeight: '20px' }}
                  >
                    {!isZero && (
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                        ₺{order.deliveryFee}
                      </div>
                    )}
                  </motion.div>
                  <span className="text-xs text-slate-500 font-medium">#{index + 1}</span>
                </div>
              );
            });
          })()}
        </div>
      </motion.div>

      {/* Recent Orders with Premium Design */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.3 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">Son Siparişler</h3>
          <button className="text-sm text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1 transition-colors duration-200">
            Tümünü Gör <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
        
        <div className="space-y-3">
          {recentOrders.length === 0 ? (
            <div className="ultra-card p-10 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-violet-100/20 via-purple-100/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" />
              <div className="relative z-10">
                <div className="icon-3d w-20 h-20 rounded-3xl bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center mx-auto mb-4 shadow-2xl glow-violet">
                  <Package className="w-10 h-10 text-white" />
                </div>
                <p className="text-slate-900 font-bold mb-2 text-lg">Henüz sipariş yok</p>
                <p className="text-sm text-slate-500 mb-6">İlk siparişinizi oluşturarak başlayın</p>
                <button
                  onClick={() => handleQuickAction('new')}
                  className="btn-shine px-8 py-3 bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black text-white rounded-2xl font-bold shadow-2xl transition-transform duration-200 hover:scale-105 hover:-translate-y-1 will-change-transform"
                >
                  İlk Siparişi Oluştur
                </button>
              </div>
            </div>
          ) : (
            recentOrders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.05, duration: 0.2 }}
                whileHover={{ scale: 1.01 }}
                className="ultra-card p-5 cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-sm font-bold text-slate-900">{order.orderNumber}</span>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                      {new Date(order.createdAt).toLocaleDateString('tr-TR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <StatusBadge status={order.status} size="sm" />
                </div>
                
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center shadow-md">
                    <span className="text-base font-bold text-slate-700">
                      {order.customerName.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-900">{order.customerName}</p>
                    <p className="text-xs text-slate-500 font-medium">{order.items.length} ürün</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-500 font-semibold">Kurye Ücreti</span>
                  <span className="text-sm font-bold text-slate-900">
                    ₺{order.deliveryFee.toLocaleString('tr-TR')}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Today's Summary with 3D Effects */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.3 }}
      >
        <h3 className="text-sm font-bold text-slate-900 mb-4 tracking-tight">Bugünün Özeti</h3>
        <div className="ultra-card p-8 relative overflow-hidden">
          {/* Subtle Background Gradient - Reduced blur */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-100/30 via-teal-100/15 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" />
          
          <div className="relative z-10">
            <div className="grid grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className="icon-3d w-16 h-16 rounded-3xl gradient-violet flex items-center justify-center mx-auto mb-4 shadow-2xl glow-violet">
                  <ShoppingBag className="w-8 h-8 text-white" />
                </div>
                <p className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">{todayOrders.length}</p>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Bugün</p>
              </div>
              
              <div className="text-center">
                <div className="icon-3d w-16 h-16 rounded-3xl gradient-emerald flex items-center justify-center mx-auto mb-4 shadow-2xl glow-emerald">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <p className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">{orders.length}</p>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Toplam</p>
              </div>
              
              <div className="text-center">
                <div className="icon-3d w-16 h-16 rounded-3xl gradient-blue flex items-center justify-center mx-auto mb-4 shadow-2xl glow-blue">
                  <CheckCircle2 className="w-8 h-8 text-white" />
                </div>
                <p className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">
                  {orders.length > 0 
                    ? `${Math.round((orders.filter(o => o.status === 'delivered').length / orders.length) * 100)}%`
                    : '0%'}
                </p>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Başarı</p>
              </div>
            </div>
            
            <div className="pt-6 border-t border-slate-200/50">
              <div className="flex items-center justify-between text-sm mb-4">
                <span className="text-slate-600 font-bold">Teslimat Oranı</span>
                <span className="font-bold text-slate-900 text-base">
                  {orders.length > 0 
                    ? `${orders.filter(o => o.status === 'delivered').length}/${orders.length}`
                    : '0/0'}
                </span>
              </div>
              <div className="relative w-full bg-slate-100 rounded-full h-4 overflow-hidden shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ 
                    width: orders.length > 0 
                      ? `${(orders.filter(o => o.status === 'delivered').length / orders.length) * 100}%`
                      : '0%'
                  }}
                  transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
                  className="gradient-emerald rounded-full h-4 shadow-lg glow-emerald relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* New Order Modal */}
      <NewOrderModal
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
        onSuccess={() => {
          // Orders will be updated automatically via subscription
        }}
      />
    </div>
  );
}
