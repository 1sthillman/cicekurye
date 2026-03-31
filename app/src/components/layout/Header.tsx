import { motion } from 'framer-motion';
import { Menu, Search, Sun, Moon, MessageSquare, Bell, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NotificationBadge } from '@/components/common';
import { cn } from '@/lib/utils';
import { useUI, useNotifications, useAuth } from '@/store';
import { showToast } from '@/components/common/ToastProvider';

interface HeaderProps {
  className?: string;
  onMenuClick?: () => void;
}

export function Header({ className, onMenuClick }: HeaderProps) {
  const { sidebarOpen, activeTab, setActiveTab } = useUI();
  const { userRole, logout } = useAuth();
  const [isDark, setIsDark] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const handleLogout = async () => {
    try {
      const { logoutUser } = await import('@/lib/firebase');
      await logoutUser();
      logout();
      showToast.success('Çıkış yapıldı', 'Görüşmek üzere!');
    } catch (error) {
      console.error('Logout error:', error);
      logout(); // Logout anyway
    }
  };

  const pageTitles: Record<string, string> = {
    dashboard: 'Panel',
    orders: 'Siparişler',
    customers: 'Müşteriler',
    inventory: 'Envanter',
    deliveries: 'Teslimatlar',
    payments: 'Ödemeler',
    messages: 'Mesajlar',
    reports: 'Raporlar',
    profile: 'Profil',
    settings: 'Ayarlar',
    available: 'Mevcut Siparişler',
    'my-deliveries': 'Teslimatlarım',
    earnings: 'Kazançlarım',
  };

  const pageTitle = pageTitles[activeTab] || 'Panel';

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        'fixed top-0 right-0 h-16 bg-white/95 backdrop-blur-xl border-b border-gray-100 z-30 flex items-center justify-between px-3 sm:px-4 lg:px-6',
        sidebarOpen ? 'lg:left-64' : 'lg:left-20',
        'left-0',
        className
      )}
    >
      {/* Left Section */}
      <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          className="lg:hidden h-10 w-10 rounded-xl"
        >
          <Menu className="w-5 h-5" />
        </Button>
        
        {/* Page Title - Mobile: smaller, truncate */}
        <motion.h2
          key={pageTitle}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="text-base sm:text-xl font-semibold text-gray-900 truncate"
        >
          {pageTitle}
        </motion.h2>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-1 sm:gap-3">
        {/* Desktop Search */}
        <div className="hidden md:flex items-center relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Ara..."
            className="pl-9 w-48 lg:w-64 h-10 rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-[#2d5a27] focus:ring-[#2d5a27]/20"
          />
        </div>

        {/* Mobile Search Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowSearch(!showSearch)}
          className="md:hidden h-10 w-10 rounded-xl"
        >
          <Search className="w-5 h-5" />
        </Button>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsDark(!isDark)}
          className="hidden sm:flex h-10 w-10 rounded-xl hover:bg-gray-100"
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-amber-500" />
          ) : (
            <Moon className="w-5 h-5 text-gray-500" />
          )}
        </Button>

        {/* Messages */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setActiveTab('messages')}
          className="relative h-10 w-10 rounded-xl hover:bg-gray-100"
        >
          <MessageSquare className="w-5 h-5 text-gray-500" />
        </Button>

        {/* Notifications */}
        <NotificationBadge 
          onClick={() => setActiveTab('notifications')}
        />

        {/* Logout Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleLogout}
          className="h-10 w-10 rounded-xl hover:bg-red-50 hover:text-red-600 transition-colors"
          title="Çıkış Yap"
        >
          <LogOut className="w-5 h-5" />
        </Button>
      </div>

      {/* Mobile Search Bar - Expandable */}
      {showSearch && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute top-full left-0 right-0 p-3 bg-white border-b border-gray-100 md:hidden"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Ara..."
              autoFocus
              className="pl-9 w-full h-11 rounded-xl border-gray-200 bg-gray-50"
            />
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}
