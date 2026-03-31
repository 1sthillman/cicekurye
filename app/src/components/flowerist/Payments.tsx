import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Calendar, 
  Download,
  ArrowUpRight,
  CreditCard,
  Banknote,
  Clock,
  Package
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnimatedCard, AnimatedNumber, LoadingSpinner } from '@/components/common';
import { useAuth, useUI } from '@/store';
import { orderService } from '@/services/orderService';
import { cn } from '@/lib/utils';
import type { Order } from '@/types';

export function FloweristPayments() {
  const { user } = useAuth();
  const { setActiveTab } = useUI();
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [walletBalance, setWalletBalance] = useState(0);

  useEffect(() => {
    if (!user?.id) return;

    // Get wallet balance - initialize if not exists
    const initWalletBalance = async () => {
      try {
        const userService = await import('@/services/userService').then(m => m.default);
        const userDoc = await userService.getUserById(user.id);
        
        if (userDoc) {
          if (typeof (userDoc as any).walletBalance === 'undefined') {
            // Initialize wallet balance
            const { doc: docRef, updateDoc } = await import('firebase/firestore');
            const { db } = await import('@/lib/firebase');
            await updateDoc(docRef(db, 'users', user.id), {
              walletBalance: 0
            });
            setWalletBalance(0);
          } else {
            const balance = (userDoc as any).walletBalance || 0;
            setWalletBalance(balance);
          }
        } else {
          setWalletBalance(0);
        }
      } catch (error) {
        setWalletBalance(0);
      }
    };

    initWalletBalance();

    // Subscribe to real-time orders
    const unsubscribe = orderService.subscribeToOrders(
      user.id,
      'flowerist',
      (updatedOrders) => {
        // Filter out cancelled orders from reports
        const completedOrders = updatedOrders.filter(o => o.status !== 'cancelled');
        setOrders(completedOrders);
        setLoading(false);
      }
    );

    setLoading(false);
    return () => unsubscribe();
  }, [user?.id]);

  // Calculate stats from real orders
  const completedOrders = orders.filter(o => o.status === 'delivered');
  const totalDeliveryFees = completedOrders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0);
  const pendingOrders = orders.filter(o => ['pending', 'assigned', 'picked_up', 'in_transit'].includes(o.status));
  const pendingFees = pendingOrders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0);

  // Create transactions from orders (all are expenses - no income)
  const transactions: Array<{
    id: string;
    type: 'expense';
    amount: number;
    description: string;
    date: string;
    status: 'completed';
  }> = completedOrders.map(order => ({
    id: order.id,
    type: 'expense',
    amount: order.deliveryFee || 0,
    description: `Kurye ucreti - ${order.orderNumber}`,
    date: order.deliveredAt?.toISOString().split('T')[0] || order.createdAt.toISOString().split('T')[0],
    status: 'completed',
  }));

  // Calculate weekly data - FIXED: Proper date calculation
  const now = new Date();
  const weekDays = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - i)); // Son 7 gün (bugünden geriye)
    date.setHours(0, 0, 0, 0);
    
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    
    const dayOrders = completedOrders.filter(o => {
      const orderDate = o.deliveredAt ? new Date(o.deliveredAt) : new Date(o.createdAt);
      orderDate.setHours(0, 0, 0, 0);
      return orderDate.getTime() === date.getTime();
    });
    
    const dayName = weekDays[date.getDay()];
    const expense = dayOrders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0);
    
    return {
      day: dayName,
      date: date,
      income: 0,
      expense,
    };
  });

  const totalExpense = transactions.reduce((sum, t) => sum + t.amount, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Balance Cards - Wallet & Courier Expenses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Wallet Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-600 to-green-700 rounded-2xl p-6 text-white">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-white/70 text-sm">Cüzdan Bakiyesi</p>
                  <p className="text-4xl font-bold mt-1">
                    <AnimatedNumber value={walletBalance} prefix="₺" />
                  </p>
                  <p className="text-white/60 text-xs mt-1">
                    Kullanılabilir bakiye
                  </p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                  <Wallet className="w-7 h-7 text-white" />
                </div>
              </div>
              
              <Button 
                variant="secondary" 
                className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur w-full"
                onClick={() => setActiveTab('wallet')}
              >
                <Wallet className="w-4 h-4 mr-2" />
                Bakiye Yükle
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Courier Expenses Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] rounded-2xl p-6 text-white">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-white/70 text-sm">Toplam Kurye Gideri</p>
                  <p className="text-4xl font-bold mt-1">
                    <AnimatedNumber value={totalExpense} prefix="₺" />
                  </p>
                  <p className="text-white/60 text-xs mt-1">
                    {completedOrders.length} tamamlanan sipariş
                  </p>
                </div>
                <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                  <TrendingDown className="w-7 h-7 text-white" />
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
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
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <AnimatedCard className="p-5" delay={0.1}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Toplam Gider</p>
              <p className="text-xl font-bold text-gray-900">
                <AnimatedNumber value={totalExpense} prefix="TL " />
              </p>
            </div>
          </div>
        </AnimatedCard>

        <AnimatedCard className="p-5" delay={0.2}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Bekleyen</p>
              <p className="text-xl font-bold text-gray-900">
                <AnimatedNumber value={pendingFees} prefix="TL " />
              </p>
            </div>
          </div>
        </AnimatedCard>

        <AnimatedCard className="p-5" delay={0.3}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Tamamlanan</p>
              <p className="text-xl font-bold text-gray-900">
                <AnimatedNumber value={completedOrders.length} />
              </p>
            </div>
          </div>
        </AnimatedCard>
      </div>

      {/* Weekly Chart */}
      <AnimatedCard className="p-5" delay={0.4}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-gray-900">Kurye Giderleri</h3>
            <p className="text-sm text-gray-500 mt-1">
              Toplam: <span className="font-medium text-red-600">₺{totalExpense}</span> • {completedOrders.length} sipariş
            </p>
          </div>
        </div>

        {/* Daily Breakdown */}
        <div className="space-y-3 mb-6">
          {weeklyData.map((data, index) => {
            const isToday = data.date && data.date.toDateString() === new Date().toDateString();
            const dateStr = data.date ? data.date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }) : '';
            
            // Gerçek siparişleri bul
            const dayOrders = completedOrders.filter(o => {
              if (!data.date) return false;
              const orderDate = o.deliveredAt ? new Date(o.deliveredAt) : new Date(o.createdAt);
              orderDate.setHours(0, 0, 0, 0);
              const checkDate = new Date(data.date);
              checkDate.setHours(0, 0, 0, 0);
              return orderDate.getTime() === checkDate.getTime();
            });
            
            return (
              <motion.div
                key={`${data.day}-${index}-${dateStr}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                className={cn(
                  "flex items-center justify-between p-3 rounded-xl transition-colors",
                  isToday ? "bg-red-50 border border-red-200" : "bg-gray-50 hover:bg-gray-100"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    isToday ? "bg-red-600 text-white" : "bg-red-100"
                  )}>
                    <span className={cn(
                      "text-sm font-bold",
                      isToday ? "text-white" : "text-red-700"
                    )}>
                      {data.day}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {dayOrders.length} sipariş
                      {isToday && <span className="ml-2 text-xs bg-red-600 text-white px-2 py-0.5 rounded-full">Bugün</span>}
                    </p>
                    <p className="text-xs text-gray-500">
                      {dateStr} • {dayOrders.length > 0 ? `Ort. ₺${Math.round(data.expense / dayOrders.length)}` : 'Sipariş yok'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-red-600">₺{data.expense}</p>
                  {dayOrders.length > 0 && (
                    <p className="text-xs text-gray-500">{dayOrders.length} teslimat</p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Chart */}
        <div className="h-48 flex items-end justify-between gap-2 pt-4 border-t border-gray-200">
          {completedOrders.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              Henüz teslim edilen sipariş yok
            </div>
          ) : (
            weeklyData.map((data, index) => {
              const maxAmount = Math.max(...weeklyData.map(d => d.expense), 1);
              const height = data.expense > 0 ? Math.max((data.expense / maxAmount) * 100, 5) : 5;
              const isZero = data.expense === 0;
              
              return (
                <motion.div
                  key={`${data.day}-${index}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 + index * 0.05 }}
                  className="flex-1 flex flex-col items-center gap-2"
                >
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ duration: 0.8, delay: 0.7 + index * 0.05, ease: [0.16, 1, 0.3, 1] }}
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
                        ₺{data.expense}
                      </div>
                    )}
                  </motion.div>
                  <span className={cn(
                    "text-xs font-medium",
                    data.date && data.date.toDateString() === new Date().toDateString()
                      ? "text-red-600 font-bold"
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

      {/* Transactions */}
      <AnimatedCard className="overflow-hidden" delay={0.5}>
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Son Islemler</h3>
        </div>
        
        <div className="divide-y divide-gray-100">
          {transactions.map((transaction, index) => (
            <motion.div
              key={transaction.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.05 }}
              className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-100">
                  <CreditCard className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{transaction.description}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="w-3 h-3" />
                    {new Date(transaction.date).toLocaleDateString('tr-TR')}
                  </div>
                </div>
              </div>
              <span className="font-semibold text-red-600">
                -TL {transaction.amount}
              </span>
            </motion.div>
          ))}
        </div>
      </AnimatedCard>
    </motion.div>
  );
}
