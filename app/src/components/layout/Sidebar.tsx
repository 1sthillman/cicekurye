import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  MapPin, 
  Wallet, 
  Settings, 
  LogOut,
  Bike,
  Flower2,
  ChevronLeft,
  ChevronRight,
  User,
  X,
  Users,
  Package,
  MessageSquare,
  BarChart3,
  HelpCircle,
  Building2,
  CreditCard,
  Bell
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth, useUI } from '@/store';
import { useNotifications } from '@/hooks/useNotifications';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

const floweristNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Panel', icon: LayoutDashboard },
  { id: 'orders', label: 'Siparişler', icon: ShoppingBag },
  { id: 'inventory', label: 'Envanter', icon: Package },
  { id: 'wallet', label: 'Cüzdan', icon: Wallet },
  { id: 'payments', label: 'Ödemeler', icon: BarChart3 },
  { id: 'messages', label: 'Mesajlar', icon: MessageSquare, badge: 0 },
  { id: 'notifications', label: 'Bildirimler', icon: Bell, badge: 0 },
  { id: 'help', label: 'Yardım Merkezi', icon: HelpCircle },
  { id: 'profile', label: 'Profil', icon: User },
  { id: 'settings', label: 'Ayarlar', icon: Settings },
];

const courierNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Panel', icon: LayoutDashboard },
  { id: 'available', label: 'Müsait Siparişler', icon: ShoppingBag, badge: 0 },
  { id: 'my-deliveries', label: 'Teslimatlarım', icon: MapPin },
  { id: 'earnings', label: 'Kazançlarım', icon: Wallet },
  { id: 'bank-info', label: 'Banka Bilgileri', icon: Building2 },
  { id: 'messages', label: 'Mesajlar', icon: MessageSquare, badge: 0 },
  { id: 'notifications', label: 'Bildirimler', icon: Bell, badge: 0 },
  { id: 'help', label: 'Yardım Merkezi', icon: HelpCircle },
  { id: 'profile', label: 'Profil', icon: User },
  { id: 'settings', label: 'Ayarlar', icon: Settings },
];

interface SidebarProps {
  className?: string;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ className, isMobileOpen, onMobileClose }: SidebarProps) {
  const { user, userRole, logout } = useAuth();
  const { sidebarOpen, toggleSidebar, setActiveTab, activeTab } = useUI();
  const { notifications } = useNotifications(user?.id);

  // Okunmamış bildirim sayısı
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const navItems = userRole === 'flowerist' ? floweristNavItems : courierNavItems;
  
  // Bildirim badge'ini güncelle
  const navItemsWithBadges = navItems.map(item => {
    if (item.id === 'notifications') {
      return { ...item, badge: unreadCount };
    }
    return item;
  });

  const userName = user?.name || 'Kullanici';
  const userAvatar = user?.avatar;

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    onMobileClose?.();
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={cn(
          'hidden lg:flex fixed left-0 top-0 h-full bg-white border-r border-gray-100 z-40 flex-col',
          sidebarOpen ? 'w-64' : 'w-20',
          className
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] flex items-center justify-center flex-shrink-0">
              {userRole === 'flowerist' ? (
                <Flower2 className="w-5 h-5 text-white" />
              ) : (
                <Bike className="w-5 h-5 text-white" />
              )}
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <h1 className="font-bold text-lg text-[#2d5a27] whitespace-nowrap">
                    CicekKurye
                  </h1>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={toggleSidebar}
          className="absolute -right-3 top-20 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow"
        >
          {sidebarOpen ? (
            <ChevronLeft className="w-3 h-3 text-gray-500" />
          ) : (
            <ChevronRight className="w-3 h-3 text-gray-500" />
          )}
        </button>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto custom-scrollbar">
          {navItemsWithBadges.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03, duration: 0.3 }}
                onClick={() => handleNavClick(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300',
                  isActive 
                    ? 'bg-gradient-to-r from-[#2d5a27] to-[#4a7c43] text-white shadow-lg shadow-[#2d5a27]/25' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-[#2d5a27]',
                  !sidebarOpen && 'justify-center'
                )}
              >
                <Icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-white')} />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-sm font-medium whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {item.badge !== undefined && item.badge > 0 && sidebarOpen && (
                  <span className={cn(
                    'ml-auto min-w-5 h-5 px-1.5 rounded-full text-xs font-bold flex items-center justify-center',
                    isActive ? 'bg-white text-[#2d5a27]' : 'bg-[#2d5a27] text-white'
                  )}>
                    {item.badge}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-3 border-t border-gray-100">
          <button
            className={cn(
              'w-full flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors',
              !sidebarOpen && 'justify-center'
            )}
          >
            <div className="relative flex-shrink-0">
              {userAvatar ? (
                <img 
                  src={userAvatar} 
                  alt={userName}
                  className="w-9 h-9 rounded-full object-cover border-2 border-[#2d5a27]/20"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
              {userRole === 'courier' && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
              )}
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <div className="flex-1 min-w-0 overflow-hidden text-left">
                  <p className="text-sm font-medium text-gray-900 truncate">{userName}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {userRole === 'flowerist' ? 'Cicekci' : 'Kurye'}
                  </p>
                </div>
              )}
            </AnimatePresence>
          </button>

          <button
            onClick={logout}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 mt-2 rounded-xl text-red-600 hover:bg-red-50 transition-colors',
              !sidebarOpen && 'justify-center'
            )}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <AnimatePresence>
              {sidebarOpen && (
                <span className="text-sm font-medium whitespace-nowrap overflow-hidden">
                  Cikis Yap
                </span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed left-0 top-0 h-full w-72 bg-white z-50 flex flex-col shadow-2xl"
            >
              {/* Mobile Header */}
              <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] flex items-center justify-center">
                    {userRole === 'flowerist' ? (
                      <Flower2 className="w-5 h-5 text-white" />
                    ) : (
                      <Bike className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <h1 className="font-bold text-lg text-[#2d5a27]">CicekKurye</h1>
                </div>
                <button 
                  onClick={onMobileClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Mobile Navigation */}
              <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
                {navItemsWithBadges.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  
                  return (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => handleNavClick(item.id)}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
                        isActive 
                          ? 'bg-gradient-to-r from-[#2d5a27] to-[#4a7c43] text-white shadow-lg' 
                          : 'text-gray-600 hover:bg-gray-50 hover:text-[#2d5a27]'
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className={cn(
                          'ml-auto min-w-5 h-5 px-1.5 rounded-full text-xs font-bold flex items-center justify-center',
                          isActive ? 'bg-white text-[#2d5a27]' : 'bg-[#2d5a27] text-white'
                        )}>
                          {item.badge}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </nav>

              {/* Mobile User Profile */}
              <div className="p-4 border-t border-gray-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="relative">
                    {userAvatar ? (
                      <img 
                        src={userAvatar} 
                        alt={userName}
                        className="w-10 h-10 rounded-full object-cover border-2 border-[#2d5a27]/20"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{userName}</p>
                    <p className="text-xs text-gray-500">
                      {userRole === 'flowerist' ? 'Cicekci' : 'Kurye'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-medium">Cikis Yap</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
