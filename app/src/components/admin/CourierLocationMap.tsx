import { useEffect, useState } from 'react';
import { X, MapPin, Navigation, User, Phone } from 'lucide-react';
import { adminService } from '@/services/adminService';
import { showToast } from '@/components/common/ToastProvider';

interface CourierLocation {
  courierId: string;
  name: string;
  lat: number;
  lng: number;
  isOnline: boolean;
  currentOrderId?: string;
}

interface CourierLocationMapProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CourierLocationMap({ isOpen, onClose }: CourierLocationMapProps) {
  const [couriers, setCouriers] = useState<CourierLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourier, setSelectedCourier] = useState<CourierLocation | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadCourierLocations();
      const interval = setInterval(loadCourierLocations, 10000); // Refresh every 10 seconds
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const loadCourierLocations = async () => {
    try {
      const locations = await adminService.getCourierLocations();
      setCouriers(locations);
      setLoading(false);
    } catch (error) {
      console.error('Load courier locations error:', error);
      showToast.error('Kurye konumları yüklenemedi');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden border border-slate-700">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-600 p-4 sm:p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <MapPin className="w-6 h-6 text-blue-400" />
              Kurye Konumları
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              {couriers.length} çevrimiçi kurye
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : couriers.length === 0 ? (
            <div className="text-center py-12">
              <MapPin className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg">Şu anda çevrimiçi kurye yok</p>
              <p className="text-slate-500 text-sm mt-2">
                Kuryeler çevrimiçi olduğunda burada görünecekler
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Map Placeholder */}
              <div className="lg:col-span-2 bg-slate-700 rounded-xl overflow-hidden border border-slate-600 h-[400px] relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-16 h-16 text-slate-500 mx-auto mb-4" />
                    <p className="text-slate-400 text-lg font-medium">OpenStreetMap Entegrasyonu</p>
                    <p className="text-slate-500 text-sm mt-2">
                      Harita görünümü yakında eklenecek
                    </p>
                    <div className="mt-4 text-xs text-slate-600">
                      Leaflet.js ile OpenStreetMap entegrasyonu planlanıyor
                    </div>
                  </div>
                </div>
                
                {/* Courier Markers Overlay */}
                <div className="absolute top-4 right-4 bg-slate-800/90 backdrop-blur-sm rounded-lg p-3 border border-slate-600">
                  <div className="flex items-center gap-2 text-sm text-white">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span>{couriers.length} Aktif Kurye</span>
                  </div>
                </div>
              </div>

              {/* Courier List */}
              {couriers.map((courier) => (
                <div
                  key={courier.courierId}
                  onClick={() => setSelectedCourier(courier)}
                  className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    selectedCourier?.courierId === courier.courierId
                      ? 'bg-blue-900/30 border-blue-600'
                      : 'bg-slate-700 border-slate-600 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{courier.name}</h3>
                        <p className="text-xs text-slate-400 font-mono">
                          {courier.courierId.slice(0, 12)}...
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-green-400 font-medium">Çevrimiçi</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <MapPin className="w-4 h-4 text-slate-500" />
                      <span className="font-mono text-xs">
                        {courier.lat.toFixed(6)}, {courier.lng.toFixed(6)}
                      </span>
                    </div>

                    {courier.currentOrderId && (
                      <div className="flex items-center gap-2 text-sm">
                        <Navigation className="w-4 h-4 text-blue-400" />
                        <span className="text-blue-400 font-medium">Teslimat yapıyor</span>
                      </div>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(
                          `https://www.openstreetmap.org/?mlat=${courier.lat}&mlon=${courier.lng}&zoom=15`,
                          '_blank'
                        );
                      }}
                      className="w-full mt-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                    >
                      <MapPin className="w-4 h-4" />
                      Haritada Göster
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-800 border-t border-slate-700 p-4 flex items-center justify-between">
          <div className="text-sm text-slate-400">
            Son güncelleme: {new Date().toLocaleTimeString('tr-TR')}
          </div>
          <button
            onClick={loadCourierLocations}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            Yenile
          </button>
        </div>
      </div>
    </div>
  );
}
