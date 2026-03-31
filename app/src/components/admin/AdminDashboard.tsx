import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminService } from '@/services/adminService';
import type { DashboardMetrics, Activity } from '@/types/admin';
import { 
  LayoutDashboard, Users, Package, DollarSign, Settings, 
  TrendingUp, Activity as ActivityIcon, Database, Bell,
  BarChart3, FileText, LogOut, Menu, X, MapPin, ShoppingBag, MessageSquare
} from 'lucide-react';
import { UserManagement } from './users/UserManagement';
import { OrderManagement } from './orders/OrderManagement';
import { FinancialManagement } from './financial/FinancialManagement';
import { SettingsManagement } from './settings/SettingsManagement';
import { AnalyticsPage } from './analytics/AnalyticsPage';
import { DatabasePage } from './database/DatabasePage';
import { NotificationsManagement } from './notifications/NotificationsManagement';
import { ReportsPage } from './reports/ReportsPage';
import { CourierLocationMapWithLeaflet } from './CourierLocationMapWithLeaflet';
import { StoreManagement } from './store/StoreManagement';
import { StorePurchases } from './store/StorePurchases';
import { AdminMessages } from './messages/AdminMessages';

export function AdminDashboard() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCourierMap, setShowCourierMap] = useState(false);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      console.log('🔄 Dashboard verileri yükleniyor...');
      const [metricsData, activitiesData] = await Promise.all([
        adminService.getDashboardMetrics(),
        adminService.getLiveActivity(20),
      ]);
      console.log('📊 Metrics:', metricsData);
      console.log('📝 Activities:', activitiesData);
      setMetrics(metricsData);
      setActivities(activitiesData);
    } catch (error) {
      console.error('❌ Dashboard load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Kullanıcılar', icon: Users },
    { id: 'orders', label: 'Siparişler', icon: Package },
    { id: 'messages', label: 'Mesajlar', icon: MessageSquare },
    { id: 'financial', label: 'Finansal', icon: DollarSign },
    { id: 'analytics', label: 'Analitik', icon: BarChart3 },
    { id: 'database', label: 'Veritabanı', icon: Database },
    { id: 'notifications', label: 'Bildirimler', icon: Bell },
    { id: 'store', label: 'Mağaza', icon: ShoppingBag },
    { id: 'store-purchases', label: 'Satın Alma Talepleri', icon: ShoppingBag },
    { id: 'reports', label: 'Raporlar', icon: FileText },
    { id: 'settings', label: 'Ayarlar', icon: Settings },
  ];

  const handleLogout = () => {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
      window.location.href = '/';
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'users': return <UserManagement />;
      case 'orders': return <OrderManagement />;
      case 'messages': return <AdminMessages />;
      case 'financial': return <FinancialManagement />;
      case 'settings': return <SettingsManagement />;
      case 'analytics': return <AnalyticsPage />;
      case 'database': return <DatabasePage />;
      case 'notifications': return <NotificationsManagement />;
      case 'store': return <StoreManagement />;
      case 'store-purchases': return <StorePurchases />;
      case 'reports': return <ReportsPage />;
      default: return renderDashboard();
    }
  };

  const renderDashboard = () => {
    if (loading || !metrics) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-slate-900">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-slate-400 font-medium">Yükleniyor...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-900 min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl border-0 p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-white/90 mt-2 text-sm sm:text-base font-medium">Çiçek Kurye - Tam Kontrol Paneli</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowCourierMap(true)}
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all duration-300 text-sm sm:text-base flex items-center gap-2 font-medium shadow-lg hover:shadow-xl"
              >
                <MapPin className="w-5 h-5" />
                <span className="hidden sm:inline">Kurye Konumları</span>
              </button>
              <button
                onClick={loadDashboardData}
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-white text-indigo-600 rounded-xl hover:bg-white/90 transition-all duration-300 text-sm sm:text-base font-bold shadow-lg hover:shadow-xl"
              >
                Yenile
              </button>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          <Card className="bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium text-blue-100">Toplam Sipariş</CardTitle>
              <Package className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl sm:text-4xl font-bold text-white">{metrics.totalOrders}</div>
              <p className="text-xs text-blue-100 mt-1">{metrics.activeOrders} aktif</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium text-emerald-100">Kullanıcılar</CardTitle>
              <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl sm:text-4xl font-bold text-white">
                {metrics.totalFlowerists + metrics.totalCouriers}
              </div>
              <p className="text-xs text-emerald-100 mt-1">
                {metrics.totalFlowerists} çiçekçi • {metrics.totalCouriers} kurye
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium text-amber-100">Toplam Gelir</CardTitle>
              <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-4xl font-bold text-white">₺{metrics.totalRevenue.toFixed(0)}</div>
              <p className="text-xs text-amber-100 mt-1">
                Komisyon: ₺{metrics.platformCommission.toFixed(0)}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium text-purple-100">Başarı Oranı</CardTitle>
              <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl sm:text-4xl font-bold text-white">%{metrics.successRate.toFixed(1)}</div>
              <p className="text-xs text-purple-100 mt-1">
                İptal: %{metrics.cancellationRate.toFixed(1)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
          <Card className="bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-teal-100 text-xs sm:text-sm font-medium">Bugün Tamamlanan</p>
                  <p className="text-4xl sm:text-5xl font-bold text-white mt-2">{metrics.completedToday}</p>
                </div>
                <div className="w-14 h-14 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <Package className="w-7 h-7 sm:w-10 sm:h-10 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-rose-500 via-rose-600 to-rose-700 border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-rose-100 text-xs sm:text-sm font-medium">Bugün İptal</p>
                  <p className="text-4xl sm:text-5xl font-bold text-white mt-2">{metrics.cancelledToday}</p>
                </div>
                <div className="w-14 h-14 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <ActivityIcon className="w-7 h-7 sm:w-10 sm:h-10 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-xs sm:text-sm font-medium">Onay Bekleyen</p>
                  <p className="text-4xl sm:text-5xl font-bold text-white mt-2">{metrics.pendingVerifications}</p>
                </div>
                <div className="w-14 h-14 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                  <Bell className="w-7 h-7 sm:w-10 sm:h-10 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Live Activity */}
        <Card className="bg-slate-800 border-slate-700 shadow-lg">
          <CardHeader>
            <CardTitle className="text-white text-lg sm:text-xl">Canlı Aktivite</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 sm:space-y-3 max-h-[400px] overflow-y-auto">
              {activities.length === 0 ? (
                <p className="text-slate-500 text-center py-8 text-sm">Henüz aktivite yok</p>
              ) : (
                activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start space-x-2 sm:space-x-3 p-2 sm:p-3 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-white truncate">{activity.description}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {activity.userName || 'System'} • {' '}
                        {new Date(activity.timestamp).toLocaleString('tr-TR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                      activity.type === 'order' ? 'bg-blue-900 text-blue-200' :
                      activity.type === 'user' ? 'bg-green-900 text-green-200' :
                      activity.type === 'payment' ? 'bg-purple-900 text-purple-200' :
                      'bg-slate-600 text-slate-200'
                    }`}>
                      {activity.type}
                    </span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-900">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-800 text-white rounded-lg shadow-lg"
      >
        {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Sidebar */}
      <div className={`
        fixed lg:sticky top-0 left-0 h-screen bg-slate-800 border-r border-slate-700 z-40
        transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        w-64 flex flex-col shadow-2xl
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
          <p className="text-sm text-slate-400 mt-1">Çiçek Kurye</p>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg
                  transition-all duration-200 font-medium
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Çıkış Yap</span>
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {renderView()}
      </div>

      {/* Courier Location Map Modal */}
      <CourierLocationMapWithLeaflet
        isOpen={showCourierMap}
        onClose={() => setShowCourierMap(false)}
      />
    </div>
  );
}
