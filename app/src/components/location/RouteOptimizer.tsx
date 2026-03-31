import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Route, MapPin, Clock, TrendingUp, Navigation } from 'lucide-react';
import { advancedLocationService } from '@/services/advancedLocationService';
import { showToast } from '@/components/common/ToastProvider';
import type { Order } from '@/types';

interface RouteOptimizerProps {
  orders: Order[];
  currentLocation: { lat: number; lng: number } | null;
  onOptimize: (optimizedOrder: string[]) => void;
}

export function RouteOptimizer({
  orders,
  currentLocation,
  onOptimize,
}: RouteOptimizerProps) {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedRoute, setOptimizedRoute] = useState<{
    order: string[];
    totalDistance: number;
    totalDuration: number;
  } | null>(null);

  const handleOptimize = async () => {
    if (!currentLocation) {
      showToast.warning('Konum bilgisi alınamadı');
      return;
    }

    if (orders.length === 0) {
      showToast.warning('Optimize edilecek sipariş yok');
      return;
    }

    setIsOptimizing(true);

    try {
      // Prepare waypoints
      const waypoints = orders.map(order => ({
        id: order.id,
        lat: order.shopLat || 0,
        lng: order.shopLng || 0,
      }));

      // Get last order's delivery location as destination
      const lastOrder = orders[orders.length - 1];
      const destination = {
        lat: lastOrder.deliveryLat || 0,
        lng: lastOrder.deliveryLng || 0,
      };

      // Optimize route (LOCAL CALCULATION - NO API CALL)
      const result = await advancedLocationService.getOptimizedRoute(
        currentLocation,
        waypoints,
        destination
      );

      setOptimizedRoute(result);
      onOptimize(result.order);

      showToast.success(
        'Rota optimize edildi!',
        `Toplam: ${result.totalDistance.toFixed(1)} km, ${result.totalDuration} dk`
      );
    } catch (error: any) {
      console.error('Route optimization error:', error);
      showToast.error('Rota optimize edilemedi', error.message);
    } finally {
      setIsOptimizing(false);
    }
  };

  const formatDistance = (km: number): string => {
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km.toFixed(1)} km`;
  };

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) return `${Math.round(minutes)} dk`;
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}s ${mins}dk`;
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Route className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-semibold text-slate-900 dark:text-white">
            Rota Optimizasyonu
          </h3>
        </div>
        <button
          onClick={handleOptimize}
          disabled={isOptimizing || !currentLocation || orders.length === 0}
          className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg font-medium hover:from-emerald-600 hover:to-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {isOptimizing ? 'Hesaplanıyor...' : 'Optimize Et'}
        </button>
      </div>

      {optimizedRoute && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs text-emerald-600 dark:text-emerald-400">
                  Mesafe
                </span>
              </div>
              <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                {formatDistance(optimizedRoute.totalDistance)}
              </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-xs text-blue-600 dark:text-blue-400">
                  Süre
                </span>
              </div>
              <p className="text-lg font-bold text-blue-700 dark:text-blue-300">
                {formatDuration(optimizedRoute.totalDuration)}
              </p>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span className="text-xs text-purple-600 dark:text-purple-400">
                  Durak
                </span>
              </div>
              <p className="text-lg font-bold text-purple-700 dark:text-purple-300">
                {optimizedRoute.order.length}
              </p>
            </div>
          </div>

          {/* Route Order */}
          <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-3">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
              Önerilen Sıra:
            </p>
            <div className="space-y-2">
              {optimizedRoute.order.map((orderId, index) => {
                const order = orders.find(o => o.id === orderId);
                if (!order) return null;

                return (
                  <div
                    key={orderId}
                    className="flex items-center gap-2 text-sm"
                  >
                    <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </div>
                    <Navigation className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-700 dark:text-slate-300">
                      {order.orderNumber}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Info */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              💡 Bu rota en kısa mesafeyi kullanarak optimize edilmiştir.
              Trafik durumu gerçek zamanlı olarak hesaplanmamıştır.
            </p>
          </div>
        </motion.div>
      )}

      {!optimizedRoute && (
        <div className="text-center py-8">
          <Route className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Rotanızı optimize etmek için butona tıklayın
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
            🚀 Yerel hesaplama - API maliyeti yok
          </p>
        </div>
      )}
    </div>
  );
}
