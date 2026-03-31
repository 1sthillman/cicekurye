import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  Package, 
  Bike, 
  TrendingUp,
  Star,
  Clock,
  Check,
  CheckCircle,
  AlertCircle,
  Info,
  AlertTriangle,
  ShoppingBag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { showToast } from '@/components/common/ToastProvider';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { NotificationDetailModal } from './NotificationDetailModal';
import { cn } from '@/lib/utils';
import { notificationService } from '@/services/notificationService';
import { useAuth, useUI } from '@/store';

interface Notification {
  id: string;
  type: 'order' | 'delivery' | 'payment' | 'system' | 'review' | 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  createdAt: Date;
  data?: {
    orderId?: string;
    orderNumber?: string;
    amount?: number;
    rating?: number;
    bidAmount?: number;
    courierName?: string;
    floweristName?: string;
  };
}

const notificationIcons: Record<string, { icon: any; gradient: string; bg: string; border: string; text: string }> = {
  order: { 
    icon: Package, 
    gradient: 'from-blue-500 to-blue-600',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-400'
  },
  delivery: { 
    icon: Bike, 
    gradient: 'from-emerald-500 to-green-600',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400'
  },
  payment: { 
    icon: TrendingUp, 
    gradient: 'from-purple-500 to-purple-600',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    text: 'text-purple-400'
  },
  system: { 
    icon: Bell, 
    gradient: 'from-slate-500 to-slate-600',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/30',
    text: 'text-slate-400'
  },
  review: { 
    icon: Star, 
    gradient: 'from-amber-500 to-yellow-600',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    text: 'text-amber-400'
  },
  info: { 
    icon: Info, 
    gradient: 'from-blue-500 to-blue-600',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-400'
  },
  success: { 
    icon: CheckCircle, 
    gradient: 'from-green-500 to-emerald-600',
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
    text: 'text-green-400'
  },
  warning: { 
    icon: AlertTriangle, 
    gradient: 'from-yellow-500 to-orange-600',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/30',
    text: 'text-yellow-400'
  },
  error: { 
    icon: AlertCircle, 
    gradient: 'from-red-500 to-red-600',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    text: 'text-red-400'
  },
};

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const { user } = useAuth();
  const { setActiveTab } = useUI();

  useEffect(() => {
    if (user?.id) {
      console.log('📱 NotificationsPage mounted with user:', { 
        userId: user.id, 
        userName: user.name,
        userRole: user.role 
      });
      loadNotifications();
      
      // Gerçek zamanlı bildirim dinleme
      console.log('🔔 Starting real-time notification listener...');
      const unsubscribe = notificationService.subscribeToNotifications(user.id, (newNotifications) => {
        console.log('🔔 Real-time notifications received:', newNotifications.length);
        setNotifications(newNotifications.map(n => ({
          ...n,
          timestamp: n.createdAt,
          type: (n.type as any) || 'system'
        })));
      });
      
      return () => {
        console.log('🔔 Stopping real-time notification listener');
        unsubscribe();
      };
    } else {
      console.warn('⚠️ NotificationsPage: No user ID found');
    }
  }, [user?.id]);

  const loadNotifications = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      const data = await notificationService.getUserNotifications(user.id);
      setNotifications(data.map(n => ({
        ...n,
        timestamp: n.createdAt,
        type: (n.type as any) || 'system'
      })));
    } catch (error) {
      console.error('Load notifications error:', error);
      showToast.error('Bildirimler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const filteredNotifications = notifications.filter(n => 
    filter === 'all' || !n.isRead
  );

  const markAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(notifications.map(n => 
        n.id === id ? { ...n, isRead: true } : n
      ));
    } catch (error) {
      console.error('Mark as read error:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead(user?.id || '');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      showToast.success('Tüm bildirimler okundu olarak işaretlendi');
    } catch (error) {
      console.error('Mark all as read error:', error);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    setSelectedNotification(notification);
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 pb-20 sm:pb-6">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl blur-lg opacity-50" />
                <div className="relative w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center shadow-xl">
                  <Bell className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">Bildirimler</h1>
                <p className="text-slate-400 text-xs sm:text-sm">
                  {notifications.filter(n => !n.isRead).length} okunmamış
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {/* Mağaza Butonu */}
              <button
                onClick={() => setActiveTab('store')}
                className="px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl text-white text-xs sm:text-sm font-medium transition-all flex items-center gap-2 shadow-lg shadow-purple-500/20"
                title="Mağazaya git"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Mağaza</span>
              </button>
              
              {notifications.some(n => !n.isRead) && (
                <button
                  onClick={markAllAsRead}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-slate-300 text-xs sm:text-sm font-medium transition-colors flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span className="hidden sm:inline">Tümünü Okundu İşaretle</span>
                  <span className="sm:hidden">Okundu</span>
                </button>
              )}
              <button
                onClick={loadNotifications}
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 border border-emerald-500 rounded-xl text-white text-xs sm:text-sm font-medium transition-colors flex items-center gap-2"
                title="Bildirimleri yenile"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden sm:inline">Yenile</span>
              </button>
            </div>
          </div>

          {/* Filter */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setFilter('all')}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                filter === 'all' 
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              )}
            >
              Tümü
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                filter === 'unread' 
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              )}
            >
              Okunmamış
            </button>
          </div>
        </motion.div>

        {/* Notifications List */}
        {filteredNotifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 sm:py-20"
          >
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto mb-6">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-700 to-slate-800 rounded-3xl blur-2xl opacity-50" />
              <div className="relative w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl flex items-center justify-center border border-slate-700 shadow-2xl">
                <Bell className="w-12 h-12 sm:w-16 sm:h-16 text-slate-500" />
              </div>
            </div>
            <p className="text-slate-400 text-base sm:text-lg">
              {filter === 'unread' ? 'Okunmamış bildirim yok' : 'Henüz bildirim yok'}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filteredNotifications.map((notification, index) => {
                const config = notificationIcons[notification.type] || notificationIcons.info;
                const Icon = config?.icon || Bell;
                
                return (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100, height: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => handleNotificationClick(notification)}
                    className={cn(
                      'relative overflow-hidden rounded-2xl border-2 backdrop-blur-xl transition-all cursor-pointer',
                      config.bg,
                      config.border,
                      notification.isRead ? 'opacity-60' : 'shadow-lg'
                    )}
                  >
                    {/* Gradient glow */}
                    <div className={cn(
                      'absolute inset-0 bg-gradient-to-r opacity-5',
                      config.gradient
                    )} />

                    {/* Content */}
                    <div className="relative p-4">
                      <div className="flex gap-3">
                        {/* Icon */}
                        <div className={cn(
                          'flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border-2',
                          config.bg,
                          config.border
                        )}>
                          <Icon className={cn('w-5 h-5 sm:w-6 sm:h-6', config.text)} />
                        </div>

                        {/* Text */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h3 className="text-sm sm:text-base font-bold text-white line-clamp-1">
                              {notification.title}
                            </h3>
                            {!notification.isRead && (
                              <span className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0 mt-1.5 animate-pulse" />
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Clock className="w-3 h-3" />
                            {new Date(notification.timestamp).toLocaleString('tr-TR', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-1 flex-shrink-0">
                          {!notification.isRead && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notification.id);
                              }}
                              className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
                              title="Okundu işaretle"
                            >
                              <Check className="w-4 h-4 text-slate-400" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Notification Detail Modal */}
      {selectedNotification && (
        <NotificationDetailModal
          notification={selectedNotification}
          onClose={() => setSelectedNotification(null)}
          onMarkAsRead={markAsRead}
        />
      )}
    </div>
  );
}
