import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminService } from '@/services/adminService';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Package, 
  DollarSign,
  Calendar,
  Clock,
  MapPin
} from 'lucide-react';

export function AnalyticsPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await adminService.getDashboardMetrics();
      setMetrics(data);
    } catch (error) {
      console.error('Load analytics error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !metrics) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-900 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl border border-slate-600 p-4 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Analitik</h1>
            <p className="text-slate-300 mt-1 text-sm sm:text-base">Detaylı istatistikler ve raporlar</p>
          </div>
          <BarChart3 className="w-8 h-8 sm:w-10 sm:h-10 text-blue-400" />
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="bg-gradient-to-br from-blue-900 to-blue-800 border-blue-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-blue-200">Başarı Oranı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">%{metrics.successRate.toFixed(1)}</div>
            <p className="text-xs text-blue-200 mt-1">Tamamlanan siparişler</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-900 to-red-800 border-red-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-red-200">İptal Oranı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">%{metrics.cancellationRate.toFixed(1)}</div>
            <p className="text-xs text-red-200 mt-1">İptal edilen siparişler</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-900 to-green-800 border-green-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-green-200">Ortalama Teslimat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{metrics.averageDeliveryTime.toFixed(0)}</div>
            <p className="text-xs text-green-200 mt-1">Dakika</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-900 to-purple-800 border-purple-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-purple-200">Ortalama Puan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{metrics.averageRating.toFixed(1)}</div>
            <p className="text-xs text-purple-200 mt-1">5 üzerinden</p>
          </CardContent>
        </Card>
      </div>

      {/* User Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Users className="w-5 h-5" />
              Kullanıcı İstatistikleri
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Toplam Çiçekçi</span>
              <span className="text-2xl font-bold text-white">{metrics.totalFlowerists}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Aktif Çiçekçi</span>
              <span className="text-2xl font-bold text-green-400">{metrics.activeFlowerists}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Toplam Kurye</span>
              <span className="text-2xl font-bold text-white">{metrics.totalCouriers}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Çevrimiçi Kurye</span>
              <span className="text-2xl font-bold text-green-400">{metrics.onlineCouriers}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Package className="w-5 h-5" />
              Sipariş İstatistikleri
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Toplam Sipariş</span>
              <span className="text-2xl font-bold text-white">{metrics.totalOrders}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Aktif Sipariş</span>
              <span className="text-2xl font-bold text-blue-400">{metrics.activeOrders}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Bugün Tamamlanan</span>
              <span className="text-2xl font-bold text-green-400">{metrics.completedToday}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Bugün İptal</span>
              <span className="text-2xl font-bold text-red-400">{metrics.cancelledToday}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Analytics */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Gelir Analizi
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-gradient-to-br from-green-900 to-green-800 rounded-lg">
              <div className="text-sm text-green-200 mb-2">Bugün</div>
              <div className="text-2xl font-bold text-white">₺{metrics.todayRevenue.toFixed(2)}</div>
              <div className="text-xs text-green-200 mt-1">
                Komisyon: ₺{(metrics.todayRevenue * 0.40).toFixed(2)}
              </div>
            </div>
            <div className="p-4 bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg">
              <div className="text-sm text-blue-200 mb-2">Bu Ay</div>
              <div className="text-2xl font-bold text-white">₺{metrics.monthlyRevenue.toFixed(2)}</div>
              <div className="text-xs text-blue-200 mt-1">
                Komisyon: ₺{(metrics.monthlyRevenue * 0.40).toFixed(2)}
              </div>
            </div>
            <div className="p-4 bg-gradient-to-br from-purple-900 to-purple-800 rounded-lg">
              <div className="text-sm text-purple-200 mb-2">Toplam</div>
              <div className="text-2xl font-bold text-white">₺{metrics.totalRevenue.toFixed(2)}</div>
              <div className="text-xs text-purple-200 mt-1">
                Komisyon: ₺{metrics.platformCommission.toFixed(2)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pending Items */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Bekleyen İşlemler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-700 rounded-lg">
              <div className="text-sm text-slate-400 mb-2">Bekleyen Siparişler</div>
              <div className="text-3xl font-bold text-yellow-400">{metrics.pendingOrders}</div>
            </div>
            <div className="p-4 bg-slate-700 rounded-lg">
              <div className="text-sm text-slate-400 mb-2">Onay Bekleyen</div>
              <div className="text-3xl font-bold text-orange-400">{metrics.pendingVerifications}</div>
            </div>
            <div className="p-4 bg-slate-700 rounded-lg">
              <div className="text-sm text-slate-400 mb-2">Bekleyen Ödemeler</div>
              <div className="text-3xl font-bold text-red-400">₺{metrics.pendingPayouts.toFixed(2)}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
