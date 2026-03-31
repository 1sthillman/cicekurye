import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, CheckCircle, AlertCircle, Info, AlertTriangle, Package, Bike, TrendingUp, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'order' | 'delivery' | 'payment' | 'review' | 'system' | 'store';
  priority?: 'low' | 'normal' | 'high';
  createdAt: Date;
  isRead: boolean;
  imageUrl?: string;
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

interface NotificationDetailModalProps {
  notification: Notification;
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
}

const typeConfig = {
  info: {
    icon: Info,
    gradient: 'from-blue-500 to-blue-600',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-400',
  },
  success: {
    icon: CheckCircle,
    gradient: 'from-green-500 to-emerald-600',
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
    text: 'text-green-400',
  },
  warning: {
    icon: AlertTriangle,
    gradient: 'from-yellow-500 to-orange-600',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/30',
    text: 'text-yellow-400',
  },
  error: {
    icon: AlertCircle,
    gradient: 'from-red-500 to-red-600',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    text: 'text-red-400',
  },
  order: {
    icon: Package,
    gradient: 'from-blue-500 to-blue-600',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-400',
  },
  delivery: {
    icon: Bike,
    gradient: 'from-emerald-500 to-green-600',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
  },
  payment: {
    icon: TrendingUp,
    gradient: 'from-purple-500 to-purple-600',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    text: 'text-purple-400',
  },
  review: {
    icon: Star,
    gradient: 'from-amber-500 to-yellow-600',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    text: 'text-amber-400',
  },
  system: {
    icon: Info,
    gradient: 'from-slate-500 to-slate-600',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/30',
    text: 'text-slate-400',
  },
  store: {
    icon: Package,
    gradient: 'from-pink-500 to-purple-600',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/30',
    text: 'text-pink-400',
  },
};

export function NotificationDetailModal({ notification, onClose, onMarkAsRead }: NotificationDetailModalProps) {
  const config = typeConfig[notification.type] || typeConfig.info;
  const Icon = config.icon;

  const handleMarkAsRead = () => {
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal - Centered and Scrollable */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="relative w-full max-w-lg my-8 mx-auto"
        >
          <div className={cn(
            'relative overflow-hidden rounded-3xl border-2 backdrop-blur-xl shadow-2xl max-h-[85vh] overflow-y-auto',
            config.bg,
            config.border
          )}>
            {/* Gradient glow */}
            <div className={cn(
              'absolute inset-0 bg-gradient-to-br opacity-10',
              config.gradient
            )} />

            {/* Header */}
            <div className="relative p-6 border-b border-slate-700/50">
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className={cn(
                  'flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center border-2',
                  config.bg,
                  config.border
                )}>
                  <Icon className={cn('w-7 h-7', config.text)} />
                </div>

                {/* Title */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-white mb-1">
                    {notification.title}
                  </h2>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="w-3 h-3" />
                    {new Date(notification.createdAt).toLocaleString('tr-TR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>

                {/* Close button */}
                <button
                  onClick={onClose}
                  className="flex-shrink-0 w-10 h-10 rounded-xl bg-slate-800/50 hover:bg-slate-700/50 flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="relative p-6 space-y-4">
              {/* Message */}
              <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
                <p className="text-slate-200 leading-relaxed">
                  {notification.message}
                </p>
              </div>

              {/* Image if exists */}
              {notification.imageUrl && (
                <div className="rounded-xl overflow-hidden border-2 border-slate-700/50">
                  <img
                    src={notification.imageUrl}
                    alt="Notification"
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              {/* Additional Data */}
              {notification.data && (
                <div className="space-y-2">
                  {notification.data.orderNumber && (
                    <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
                      <span className="text-sm text-slate-400">Sipariş No:</span>
                      <span className="text-sm font-bold text-white font-mono">
                        #{notification.data.orderNumber}
                      </span>
                    </div>
                  )}
                  
                  {notification.data.amount !== undefined && (
                    <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
                      <span className="text-sm text-slate-400">Tutar:</span>
                      <span className="text-sm font-bold text-green-400">
                        ₺{notification.data.amount.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {notification.data.bidAmount !== undefined && (
                    <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
                      <span className="text-sm text-slate-400">Teklif Tutarı:</span>
                      <span className="text-sm font-bold text-purple-400">
                        ₺{notification.data.bidAmount.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {notification.data.courierName && (
                    <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
                      <span className="text-sm text-slate-400">Kurye:</span>
                      <span className="text-sm font-bold text-white">
                        {notification.data.courierName}
                      </span>
                    </div>
                  )}

                  {notification.data.floweristName && (
                    <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
                      <span className="text-sm text-slate-400">Çiçekçi:</span>
                      <span className="text-sm font-bold text-white">
                        {notification.data.floweristName}
                      </span>
                    </div>
                  )}

                  {notification.data.rating !== undefined && (
                    <div className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
                      <span className="text-sm text-slate-400">Değerlendirme:</span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              'w-4 h-4',
                              i < notification.data!.rating! ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Priority Badge */}
              {notification.priority === 'high' && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  <span className="text-sm font-medium text-red-400">Yüksek Öncelikli</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="relative p-6 border-t border-slate-700/50 flex gap-3">
              {!notification.isRead && (
                <button
                  onClick={handleMarkAsRead}
                  className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Okundu İşaretle
                </button>
              )}
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
              >
                Kapat
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
