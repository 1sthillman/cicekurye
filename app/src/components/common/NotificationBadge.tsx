import { motion, AnimatePresence } from 'framer-motion';
import { Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/store';
import { useNotifications } from '@/hooks/useNotifications';

interface NotificationBadgeProps {
  className?: string;
  onClick?: () => void;
}

export function NotificationBadge({ className, onClick }: NotificationBadgeProps) {
  const { user } = useAuth();
  const { notifications } = useNotifications(user?.id);
  
  // Okunmamış bildirim sayısı
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <button
      onClick={onClick}
      className={cn(
        'relative h-10 w-10 rounded-xl transition-all duration-300 flex items-center justify-center',
        'hover:bg-gray-100 active:scale-95',
        className
      )}
    >
      <Bell className={cn(
        'w-5 h-5 transition-colors',
        unreadCount > 0 ? 'text-emerald-600' : 'text-gray-500'
      )} />
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            className="absolute -top-1 -right-1 min-w-5 h-5 px-1.5 flex items-center justify-center bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full shadow-lg shadow-red-500/50 ring-2 ring-white animate-pulse"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
