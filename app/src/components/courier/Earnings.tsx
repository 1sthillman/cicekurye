import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Wallet, 
  Download,
  ArrowUpRight,
  Bike,
  Star,
  Clock,
  MapPin,
  Building2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnimatedCard, AnimatedNumber, LoadingSpinner } from '@/components/common';
import { useAuth, useUI } from '@/store';
import { orderService } from '@/services/orderService';
import { cn } from '@/lib/utils';
import type { Order } from '@/types';

export function CourierEarnings() {
  const { user } = useAuth();
  const { setActiveTab } = useUI();
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    todayEarnings: 0,
    weekEarnings: 0,
    monthEarnings: 0,
    todayDeliveries: 0,
    averageRating: 0,
    onlineHours: 0,
    acceptanceRate: 0,
  });
  const [weeklyEarnings, setWeeklyEarnings] = useState<Array<{ day: string; amount: number; deliveries: number; date?: Date }>>([]);
  const [recentDeliveries, setRecentDeliveries] = useState<Order[]>([]);

  useEffect(() => {
    if (!user?.id) return;

    const unsubscribe = orderService.subscribeToOrders(
      user.id,
      'courier',
      (updatedOrders) => {
        setOrders(updatedOrders);
        calculateStats(updatedOrders);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.id]);

  const calculateStats = (allOrders: Order[]) => {
    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const deliveredOrders = allOrders.filter(o => o.status === 'delivered');
    
    // Helper: Convert deliveredAt to Date
    const getDeliveredDate = (order: Order): Date | null => {
      if (!order.deliveredAt) return null;
      
      if (order.deliveredAt && typeof order.deliveredAt === 'object' && 'toDate' in order.deliveredAt) {
        return (order.deliveredAt as any).toDate();
      } else if (order.deliveredAt instanceof Date) {
        return order.deliveredAt;
      } else {
        return new Date(order.deliveredAt);
      }
    };
    
    // Calculate earnings
    const totalEarnings = deliveredOrders.reduce((sum, o) => sum + o.deliveryFee, 0);
    
    const todayOrders = deliveredOrders.filter(o => {
      const deliveredDate = getDeliveredDate(o);
      if (!deliveredDate) return false;
      return deliveredDate >= today && deliveredDate < tomorrow;
    });
    const todayEarnings = todayOrders.reduce((sum, o) => sum + o.deliveryFee, 0);
    
    const weekOrders = deliveredOrders.filter(o => {
      const deliveredDate = getDeliveredDate(o);
      if (!deliveredDate) return false;
      return deliveredDate >= weekAgo;
    });
    const weekEarnings = weekOrders.reduce((sum, o) => sum + o.deliveryFee, 0);
    
    const monthOrders = deliveredOrders.filter(o => {
      const deliveredDate = getDeliveredDate(o);
      if (!deliveredDate) return false;
      return deliveredDate >= monthAgo;
    });
    const monthEarnings = monthOrders.reduce((sum, o) => sum + o.deliveryFee, 0);

    // Calculate weekly breakdown - FIXED: Proper date calculation with Timestamp support
    const weekData = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i)); // Son 7 gün (bugünden geriye)
      date.setHours(0, 0, 0, 0);
      
      const dayOrders = deliveredOrders.filter(o => {
        if (!o.deliveredAt) return false;
        
        // Handle Firebase Timestamp
        let orderDate: Date;
        if (o.deliveredAt && typeof o.deliveredAt === 'object' && 'toDate' in o.deliveredAt) {
          orderDate = (o.deliveredAt as any).toDate();
        } else if (o.deliveredAt instanceof Date) {
          orderDate = o.deliveredAt;
        } else {
          orderDate = new Date(o.deliveredAt);
        }
        
        orderDate.setHours(0, 0, 0, 0);
        return orderDate.getTime() === date.getTime();
      });
      
      const dayName = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'][date.getDay()];
      
      return {
        day: dayName,
        date: date,
        amount: dayOrders.reduce((sum, o) => sum + o.deliveryFee, 0),
        deliveries: dayOrders.length
      };
    });

    // Recent deliveries
    const recent = deliveredOrders
      .sort((a, b) => {
        const dateA = getDeliveredDate(a);
        const dateB = getDeliveredDate(b);
        if (!dateA) return 1;
        if (!dateB) return -1;
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 5);

    setStats({
      totalEarnings,
      todayEarnings,
      weekEarnings,
      monthEarnings,
      todayDeliveries: todayOrders.length,
      averageRating: (user as any)?.rating || 4.5,
      onlineHours: (user as any)?.onlineHours || 0,
      acceptanceRate: allOrders.length > 0 
        ? Math.round((deliveredOrders.length / allOrders.length) * 100) 
        : 0,
    });
    
    setWeeklyEarnings(weekData);
    setRecentDeliveries(recent);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const totalWeekEarnings = weeklyEarnings.reduce((sum, d) => sum + d.amount, 0);
  const totalDeliveries = weeklyEarnings.reduce((sum, d) => sum + d.deliveries, 0);
  const averagePerDelivery = totalDeliveries > 0 ? Math.round(totalWeekEarnings / totalDeliveries) : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] rounded-2xl p-6 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-white/70 text-sm">Bakiyeniz</p>
                <p className="text-4xl font-bold mt-1">
                  <AnimatedNumber value={stats.totalEarnings} prefix="TL " />
                </p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                <Wallet className="w-7 h-7 text-white" />
              </div>
            </div>
            
            <div className="flex gap-4">
              <Button 
                variant="secondary" 
                className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur"
                onClick={() => setActiveTab('bank-info')}
              >
                <Building2 className="w-4 h-4 mr-2" />
                Banka Bilgilerim
              </Button>
              <Button 
                variant="secondary" 
                className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur"
              >
                <Download className="w-4 h-4 mr-2" />
                Para Çek
              </Button>
              <Button 
                variant="secondary" 
                className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur"
              >
                <ArrowUpRight className="w-4 h-4 mr-2" />
                Rapor İndir
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatedCard className="p-5" delay={0.1}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Bugun</p>
              <p className="text-xl font-bold text-gray-900">
                <AnimatedNumber value={stats.todayEarnings} prefix="TL " />
              </p>
            </div>
          </div>
        </AnimatedCard>

        <AnimatedCard className="p-5" delay={0.2}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <Bike className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Teslimat</p>
              <p className="text-xl font-bold text-gray-900">
                <AnimatedNumber value={stats.todayDeliveries} />
              </p>
            </div>
          </div>
        </AnimatedCard>

        <AnimatedCard className="p-5" delay={0.3}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Star className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Ort. Puan</p>
              <p className="text-xl font-bold text-gray-900">
                <AnimatedNumber value={stats.averageRating} decimals={1} suffix="/5" />
              </p>
            </div>
          </div>
        </AnimatedCard>

        <AnimatedCard className="p-5" delay={0.4}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Cevrimici</p>
              <p className="text-xl font-bold text-gray-900">
                {stats.onlineHours}s
              </p>
            </div>
          </div>
        </AnimatedCard>
      </div>

      <AnimatedCard className="p-5" delay={0.5}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-gray-900">Haftalık Kazanç</h3>
            <p className="text-sm text-gray-500 mt-1">
              Toplam: <span className="font-medium text-emerald-600">₺{totalWeekEarnings}</span> • {totalDeliveries} teslimat
            </p>
          </div>
        </div>

        {/* Daily Breakdown */}
        <div className="space-y-3 mb-6">
          {weeklyEarnings.map((data, index) => {
            const isToday = data.date && data.date.toDateString() === new Date().toDateString();
            const dateStr = data.date ? data.date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }) : '';
            
            return (
              <motion.div
                key={`${data.day}-${index}-${dateStr}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.05 }}
                className={cn(
                  "flex items-center justify-between p-3 rounded-xl transition-colors",
                  isToday ? "bg-emerald-50 border border-emerald-200" : "bg-gray-50 hover:bg-gray-100"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    isToday ? "bg-emerald-600 text-white" : "bg-emerald-100"
                  )}>
                    <span className={cn(
                      "text-sm font-bold",
                      isToday ? "text-white" : "text-emerald-700"
                    )}>
                      {data.day}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {data.deliveries} teslimat
                      {isToday && <span className="ml-2 text-xs bg-emerald-600 text-white px-2 py-0.5 rounded-full">Bugün</span>}
                    </p>
                    <p className="text-xs text-gray-500">
                      {dateStr} • {data.deliveries > 0 ? `Ort. ₺${Math.round(data.amount / data.deliveries)}` : 'Teslimat yok'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-emerald-600">₺{data.amount}</p>
                  {data.deliveries > 0 && (
                    <p className="text-xs text-gray-500">{data.deliveries} sipariş</p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Chart */}
        <div className="h-48 flex items-end justify-between gap-2 pt-4 border-t border-gray-200">
          {weeklyEarnings.length === 0 || weeklyEarnings.every(d => d.amount === 0) ? (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Henüz kazanç yok</p>
              </div>
            </div>
          ) : (
            weeklyEarnings.map((data, index) => {
            const maxAmount = Math.max(...weeklyEarnings.map(d => d.amount), 1);
            const height = data.amount > 0 ? Math.max((data.amount / maxAmount) * 100, 5) : 5;
            const isZero = data.amount === 0;
            
            return (
              <motion.div
                key={`${data.day}-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 + index * 0.05 }}
                className="flex-1 flex flex-col items-center gap-2"
              >
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ duration: 0.8, delay: 0.8 + index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "w-full rounded-t-lg relative group cursor-pointer",
                    isZero 
                      ? "bg-gray-200" 
                      : "bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-lg shadow-emerald-500/20"
                  )}
                  style={{ minHeight: '20px' }}
                >
                  {!isZero && (
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                      ₺{data.amount}
                    </div>
                  )}
                </motion.div>
                <span className={cn(
                  "text-xs font-medium",
                  data.date && data.date.toDateString() === new Date().toDateString()
                    ? "text-emerald-600 font-bold"
                    : "text-gray-500"
                )}>
                  {data.day}
                </span>
              </motion.div>
            );
          })
          )}
        </div>
      </AnimatedCard>

      <AnimatedCard className="overflow-hidden" delay={0.6}>
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Son Teslimatlar</h3>
            <p className="text-sm text-gray-500 mt-1">Son 5 teslimatiniz</p>
          </div>
          <Button variant="outline" size="sm" className="rounded-lg">
            Tumu
          </Button>
        </div>
        
        <div className="divide-y divide-gray-100">
          {recentDeliveries.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Bike className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Henüz teslim edilen sipariş yok</p>
            </div>
          ) : (
            recentDeliveries.map((delivery, index) => (
            <motion.div
              key={delivery.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + index * 0.05 }}
              className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <Bike className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{delivery.orderNumber}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {delivery.estimatedTime || 20} dk
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-emerald-600">+TL {delivery.deliveryFee}</p>
                <div className="flex items-center justify-end gap-1 mt-1">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="text-xs text-gray-500">5</span>
                </div>
              </div>
            </motion.div>
          ))
          )}
        </div>
      </AnimatedCard>

      <div className="grid grid-cols-3 gap-4">
        <AnimatedCard className="p-4 text-center" delay={0.8}>
          <p className="text-2xl font-bold text-gray-900">{totalDeliveries}</p>
          <p className="text-xs text-gray-500 mt-1">Haftalik Teslimat</p>
        </AnimatedCard>
        <AnimatedCard className="p-4 text-center" delay={0.9}>
          <p className="text-2xl font-bold text-gray-900">TL {averagePerDelivery}</p>
          <p className="text-xs text-gray-500 mt-1">Ort. Teslimat Ucreti</p>
        </AnimatedCard>
        <AnimatedCard className="p-4 text-center" delay={1}>
          <p className="text-2xl font-bold text-gray-900">{stats.acceptanceRate}%</p>
          <p className="text-xs text-gray-500 mt-1">Kabul Orani</p>
        </AnimatedCard>
      </div>
    </motion.div>
  );
}
