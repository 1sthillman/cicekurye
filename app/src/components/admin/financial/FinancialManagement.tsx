import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminService } from '@/services/adminService';
import { 
  DollarSign, 
  TrendingUp,
  Wallet,
  CreditCard,
  ArrowUpCircle,
  ArrowDownCircle,
  Users,
  Package
} from 'lucide-react';
import { showToast } from '@/components/common/ToastProvider';

export function FinancialManagement() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [adjustUserId, setAdjustUserId] = useState('');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  useEffect(() => {
    loadFinancialData();
  }, []);

  const loadFinancialData = async () => {
    try {
      setLoading(true);
      const data = await adminService.getDashboardMetrics();
      setMetrics(data);
    } catch (error) {
      console.error('Load financial data error:', error);
      showToast.error('Finansal veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!adjustUserId || !adjustAmount || !adjustReason) {
      showToast.error('Tüm alanları doldurun');
      return;
    }

    try {
      await adminService.adjustBalance(adjustUserId, parseFloat(adjustAmount), adjustReason);
      showToast.success('Bakiye güncellendi');
      setAdjustUserId('');
      setAdjustAmount('');
      setAdjustReason('');
      loadFinancialData();
    } catch (error) {
      showToast.error('İşlem başarısız');
    }
  };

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

  const platformCommission = metrics.totalRevenue * 0.40;
  const iyzicoFees = metrics.totalRevenue * 0.0299 + (metrics.totalOrders * 0.25);
  const netRevenue = platformCommission - iyzicoFees;

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 bg-slate-900 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-700 rounded-xl border border-slate-600 p-4 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Finansal Yönetim
            </h1>
            <p className="text-slate-300 mt-1 text-sm sm:text-base">Gelir, komisyon ve ödeme yönetimi</p>
          </div>
          <DollarSign className="w-8 h-8 sm:w-10 sm:h-10 text-blue-400" />
        </div>
      </div>

      {/* Revenue Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-gradient-to-br from-blue-900 to-blue-800 border-blue-700 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs sm:text-sm font-medium text-blue-200">
              Toplam Gelir
            </CardTitle>
            <DollarSign className="w-5 h-5 sm:w-6 sm:h-6 text-blue-300" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-white">₺{metrics.totalRevenue.toFixed(0)}</div>
            <p className="text-xs text-blue-200 mt-1">
              {metrics.totalOrders} sipariş
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-900 to-green-800 border-green-700 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs sm:text-sm font-medium text-green-200">
              Komisyon
            </CardTitle>
            <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-300" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-white">₺{platformCommission.toFixed(0)}</div>
            <p className="text-xs text-green-200 mt-1">
              %40 komisyon
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-900 to-purple-800 border-purple-700 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs sm:text-sm font-medium text-purple-200">
              iyzico
            </CardTitle>
            <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-purple-300" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-white">₺{iyzicoFees.toFixed(0)}</div>
            <p className="text-xs text-purple-200 mt-1">
              Ücretler
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-900 to-emerald-800 border-emerald-700 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs sm:text-sm font-medium text-emerald-200">
              Net Gelir
            </CardTitle>
            <Wallet className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-300" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-white">₺{netRevenue.toFixed(0)}</div>
            <p className="text-xs text-emerald-200 mt-1">
              Ücretler sonrası
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Daily Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm sm:text-base font-semibold text-white">Günlük Gelir</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-slate-400">Toplam</span>
                <span className="text-base sm:text-lg font-bold text-white">
                  ₺{metrics.todayRevenue.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-slate-400">Komisyon</span>
                <span className="text-base sm:text-lg font-bold text-green-400">
                  ₺{(metrics.todayRevenue * 0.40).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-slate-400">Sipariş</span>
                <span className="text-base sm:text-lg font-bold text-blue-400">
                  {metrics.completedToday}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm sm:text-base font-semibold text-white">Aylık Gelir</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-slate-400">Toplam</span>
                <span className="text-base sm:text-lg font-bold text-white">
                  ₺{metrics.monthlyRevenue.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-slate-400">Komisyon</span>
                <span className="text-base sm:text-lg font-bold text-green-400">
                  ₺{(metrics.monthlyRevenue * 0.40).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-slate-400">Ortalama</span>
                <span className="text-base sm:text-lg font-bold text-blue-400">
                  ₺{(metrics.monthlyRevenue / Math.max(metrics.totalOrders, 1)).toFixed(2)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm sm:text-base font-semibold text-white">Bekleyen Ödemeler</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-slate-400">Kurye</span>
                <span className="text-base sm:text-lg font-bold text-orange-400">
                  ₺{metrics.pendingPayouts.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-slate-400">Çiçekçi</span>
                <span className="text-base sm:text-lg font-bold text-purple-400">
                  ₺0.00
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm text-slate-400">Toplam</span>
                <span className="text-base sm:text-lg font-bold text-red-400">
                  ₺{metrics.pendingPayouts.toFixed(2)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commission Breakdown */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg font-semibold text-white">Komisyon Dağılımı</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-900/30 rounded-lg border border-blue-700">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400 flex-shrink-0" />
                <div className="min-w-0">
                  <div className="font-semibold text-white text-sm sm:text-base">Kurye Komisyonu</div>
                  <div className="text-xs text-slate-400">Teklif tutarından %20</div>
                </div>
              </div>
              <div className="text-lg sm:text-2xl font-bold text-blue-400 flex-shrink-0">
                ₺{(metrics.totalRevenue * 0.20).toFixed(0)}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-purple-900/30 rounded-lg border border-purple-700">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <Package className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400 flex-shrink-0" />
                <div className="min-w-0">
                  <div className="font-semibold text-white text-sm sm:text-base">Çiçekçi Komisyonu</div>
                  <div className="text-xs text-slate-400">Teklif tutarından %20</div>
                </div>
              </div>
              <div className="text-lg sm:text-2xl font-bold text-purple-400 flex-shrink-0">
                ₺{(metrics.totalRevenue * 0.20).toFixed(0)}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-900/30 rounded-lg border-2 border-green-700">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-400 flex-shrink-0" />
                <div className="min-w-0">
                  <div className="font-semibold text-white text-sm sm:text-base">Toplam Platform Komisyonu</div>
                  <div className="text-xs text-slate-400">Kurye + Çiçekçi = %40</div>
                </div>
              </div>
              <div className="text-lg sm:text-2xl font-bold text-green-400 flex-shrink-0">
                ₺{platformCommission.toFixed(0)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Balance Adjustment Tool */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg font-semibold text-white">Bakiye Düzeltme</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdjustBalance} className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-2">
                Kullanıcı ID
              </label>
              <input
                type="text"
                value={adjustUserId}
                onChange={(e) => setAdjustUserId(e.target.value)}
                placeholder="Kullanıcı ID'sini girin"
                className="w-full px-3 sm:px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-2">
                Tutar (₺)
              </label>
              <input
                type="number"
                step="0.01"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                placeholder="Pozitif veya negatif tutar"
                className="w-full px-3 sm:px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-300 mb-2">
                Açıklama
              </label>
              <textarea
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="Düzeltme sebebini açıklayın"
                rows={3}
                className="w-full px-3 sm:px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-md hover:shadow-lg font-medium text-sm sm:text-base"
            >
              Bakiye Düzelt
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
