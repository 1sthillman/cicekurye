import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminService } from '@/services/adminService';
import { 
  FileText, 
  Download,
  Calendar,
  TrendingUp,
  Users,
  Package,
  DollarSign,
  Clock
} from 'lucide-react';
import { showToast } from '@/components/common/ToastProvider';

export function ReportsPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'all'>('month');

  useEffect(() => {
    loadReports();
  }, [dateRange]);

  const loadReports = async () => {
    try {
      setLoading(true);
      const data = await adminService.getDashboardMetrics();
      setMetrics(data);
    } catch (error) {
      console.error('Load reports error:', error);
      showToast.error('Raporlar yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = (reportType: string) => {
    showToast.info(`${reportType} raporu indiriliyor...`);
    // TODO: Implement actual export functionality
  };

  const reports = [
    {
      title: 'Sipariş Raporu',
      description: 'Tüm siparişlerin detaylı raporu',
      icon: Package,
      color: 'blue',
      data: metrics ? `${metrics.totalOrders} sipariş` : '-',
    },
    {
      title: 'Gelir Raporu',
      description: 'Gelir ve komisyon detayları',
      icon: DollarSign,
      color: 'green',
      data: metrics ? `₺${metrics.totalRevenue.toFixed(2)}` : '-',
    },
    {
      title: 'Kullanıcı Raporu',
      description: 'Çiçekçi ve kurye istatistikleri',
      icon: Users,
      color: 'purple',
      data: metrics ? `${metrics.totalFlowerists + metrics.totalCouriers} kullanıcı` : '-',
    },
    {
      title: 'Performans Raporu',
      description: 'Teslimat süreleri ve başarı oranları',
      icon: TrendingUp,
      color: 'orange',
      data: metrics ? `%${metrics.successRate.toFixed(1)} başarı` : '-',
    },
  ];

  const getColorClasses = (color: string) => {
    const colors: any = {
      blue: 'from-blue-900 to-blue-800 border-blue-700',
      green: 'from-green-900 to-green-800 border-green-700',
      purple: 'from-purple-900 to-purple-800 border-purple-700',
      orange: 'from-orange-900 to-orange-800 border-orange-700',
    };
    return colors[color] || colors.blue;
  };

  if (loading) {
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
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Raporlar</h1>
            <p className="text-slate-300 mt-1 text-sm sm:text-base">Detaylı iş raporları ve analizler</p>
          </div>
          <FileText className="w-8 h-8 sm:w-10 sm:h-10 text-blue-400" />
        </div>
      </div>

      {/* Date Range Filter */}
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 overflow-x-auto">
            <Calendar className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <div className="flex gap-2">
              {[
                { value: 'today', label: 'Bugün' },
                { value: 'week', label: 'Bu Hafta' },
                { value: 'month', label: 'Bu Ay' },
                { value: 'all', label: 'Tümü' },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setDateRange(option.value as any)}
                  className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                    dateRange === option.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <Card key={report.title} className={`bg-gradient-to-br ${getColorClasses(report.color)} shadow-lg`}>
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="w-5 h-5" />
                    {report.title}
                  </div>
                  <button
                    onClick={() => handleExportReport(report.title)}
                    className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-white/70 mb-3">{report.description}</p>
                <div className="text-2xl font-bold text-white">{report.data}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detailed Statistics */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Detaylı İstatistikler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-700 rounded-lg">
              <div className="text-sm text-slate-400 mb-2">Toplam Sipariş</div>
              <div className="text-2xl font-bold text-white">{metrics?.totalOrders || 0}</div>
              <div className="text-xs text-slate-500 mt-1">Tüm zamanlar</div>
            </div>
            <div className="p-4 bg-slate-700 rounded-lg">
              <div className="text-sm text-slate-400 mb-2">Aktif Sipariş</div>
              <div className="text-2xl font-bold text-blue-400">{metrics?.activeOrders || 0}</div>
              <div className="text-xs text-slate-500 mt-1">Şu anda</div>
            </div>
            <div className="p-4 bg-slate-700 rounded-lg">
              <div className="text-sm text-slate-400 mb-2">Bugün Tamamlanan</div>
              <div className="text-2xl font-bold text-green-400">{metrics?.completedToday || 0}</div>
              <div className="text-xs text-slate-500 mt-1">Son 24 saat</div>
            </div>
            <div className="p-4 bg-slate-700 rounded-lg">
              <div className="text-sm text-slate-400 mb-2">Bugün İptal</div>
              <div className="text-2xl font-bold text-red-400">{metrics?.cancelledToday || 0}</div>
              <div className="text-xs text-slate-500 mt-1">Son 24 saat</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Teslimat Performansı
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Ortalama Teslimat Süresi</span>
              <span className="text-xl font-bold text-white">{metrics?.averageDeliveryTime.toFixed(0)} dk</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Başarı Oranı</span>
              <span className="text-xl font-bold text-green-400">%{metrics?.successRate.toFixed(1)}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">İptal Oranı</span>
              <span className="text-xl font-bold text-red-400">%{metrics?.cancellationRate.toFixed(1)}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Gelir Özeti
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Toplam Gelir</span>
              <span className="text-xl font-bold text-white">₺{metrics?.totalRevenue.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Platform Komisyonu</span>
              <span className="text-xl font-bold text-green-400">₺{metrics?.platformCommission.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
              <span className="text-slate-300">Bugün Gelir</span>
              <span className="text-xl font-bold text-blue-400">₺{metrics?.todayRevenue.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export All Button */}
      <Card className="bg-gradient-to-r from-blue-900 to-blue-800 border-blue-700">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Tüm Raporları İndir</h3>
              <p className="text-sm text-blue-200">
                Tüm raporları Excel formatında tek seferde indirin
              </p>
            </div>
            <button
              onClick={() => handleExportReport('Tüm Raporlar')}
              className="px-6 py-3 bg-white text-blue-900 rounded-lg hover:bg-blue-50 transition-colors font-medium flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              İndir
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
