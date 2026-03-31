import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  priority?: 'low' | 'normal' | 'high';
  createdAt: Date;
}

interface NotificationPopupProps {
  notification: Notification;
  onClose: (id: string) => void;
  index: number;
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
  system: {
    icon: Bell,
    gradient: 'from-purple-500 to-indigo-600',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    text: 'text-purple-400',
  },
};

export function NotificationPopup({ notification, onClose, index }: NotificationPopupProps) {
  const [isExiting, setIsExiting] = useState(false);
  const config = typeConfig[notification.type] || typeConfig.info; // Fallback to info if type not found
  const Icon = config.icon;

  useEffect(() => {
    // Auto dismiss after 5 seconds
    const timer = setTimeout(() => {
      handleClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [notification.id]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose(notification.id);
    }, 300);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 400, scale: 0.8 }}
      animate={{ 
        opacity: isExiting ? 0 : 1, 
        x: isExiting ? 400 : 0,
        scale: isExiting ? 0.8 : 1,
        y: index * 90
      }}
      exit={{ opacity: 0, x: 400, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed top-4 right-4 z-[9999] w-[calc(100vw-2rem)] sm:w-96"
      style={{ pointerEvents: 'auto' }}
    >
      <div className={cn(
        'relative overflow-hidden rounded-2xl border-2 backdrop-blur-xl shadow-2xl',
        config.bg,
        config.border
      )}>
        {/* Gradient glow */}
        <div className={cn(
          'absolute inset-0 bg-gradient-to-r opacity-10',
          config.gradient
        )} />

        {/* Content */}
        <div className="relative p-4">
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className={cn(
              'flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center',
              config.bg,
              'border-2',
              config.border
            )}>
              <Icon className={cn('w-5 h-5', config.text)} />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-white mb-1 line-clamp-1">
                {notification.title}
              </h4>
              <p className="text-xs text-slate-300 line-clamp-2">
                {notification.message}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {new Date(notification.createdAt).toLocaleTimeString('tr-TR', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={handleClose}
              className="flex-shrink-0 w-8 h-8 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Progress bar */}
          <motion.div
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            transition={{ duration: 5, ease: 'linear' }}
            className={cn(
              'absolute bottom-0 left-0 h-1',
              `bg-gradient-to-r ${config.gradient}`
            )}
          />
        </div>
      </div>
    </motion.div>
  );
}

interface NotificationPopupContainerProps {
  notifications: Notification[];
  onClose: (id: string) => void;
}

export function NotificationPopupContainer({ notifications, onClose }: NotificationPopupContainerProps) {
  return (
    <div className="fixed top-0 right-0 z-[9999] pointer-events-none">
      <AnimatePresence>
        {notifications.slice(0, 3).map((notification, index) => (
          <NotificationPopup
            key={notification.id}
            notification={notification}
            onClose={onClose}
            index={index}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
