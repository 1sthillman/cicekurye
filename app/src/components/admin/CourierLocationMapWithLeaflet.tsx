import { useEffect, useState } from 'react';
import { X, MapPin, Navigation, User, RefreshCw } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { adminService } from '@/services/adminService';
import { showToast } from '@/components/common/ToastProvider';

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom courier icon
const courierIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10" fill="#3b82f6"/>
      <path d="M16 8v8M8 8v8M12 8v8" stroke="white"/>
    </svg>
  `),
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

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

function MapUpdater({ couriers }: { couriers: CourierLocation[] }) {
  const map = useMap();
  
  useEffect(() => {
    if (couriers.length > 0) {
      const bounds = L.latLngBounds(couriers.map(c => [c.lat, c.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    } else {
      // Default to Istanbul
      map.setView([41.0082, 28.9784], 11);
    }
  }, [couriers, map]);
  
  return null;
}

export function CourierLocationMapWithLeaflet({ isOpen, onClose }: CourierLocationMapProps) {
  const [couriers, setCouriers] = useState<CourierLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourier, setSelectedCourier] = useState<CourierLocation | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadCourierLocations();
      // Sadece aktif teslimat yapan kuryeler için 10 saniyede bir güncelle
      const interval = setInterval(loadCourierLocations, 10000);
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
      <div className="bg-slate-800 rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden border border-slate-700">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-600 p-4 sm:p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <MapPin className="w-6 h-6 text-blue-400" />
              Kurye Konumları - Canlı Harita
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              {couriers.length} çevrimiçi kurye
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadCourierLocations}
              className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              title="Yenile"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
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
            <div className="space-y-4">
              {/* Map */}
              <div className="bg-slate-700 rounded-xl overflow-hidden border border-slate-600 h-[500px]">
                <MapContainer
                  center={[41.0082, 28.9784]}
                  zoom={11}
                  style={{ height: '100%', width: '100%' }}
                  className="z-0"
                  zoomControl={true}
                  scrollWheelZoom={true}
                >
                  {/* ÇOK SADE KATMAN - Minimal görünüm */}
                  <TileLayer
                    attribution=''
                    url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
                    maxZoom={20}
                  />
                  <MapUpdater couriers={couriers} />
                  {couriers.map((courier) => (
                    <Marker
                      key={courier.courierId}
                      position={[courier.lat, courier.lng]}
                      icon={courierIcon}
                    >
                      <Popup>
                        <div className="p-3 min-w-[250px]">
                          <h3 className="font-bold text-lg mb-2 text-blue-600">{courier.name}</h3>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">📍 Konum:</span>
                              <span className="text-gray-600">{courier.lat.toFixed(4)}, {courier.lng.toFixed(4)}</span>
                            </div>
                            {courier.currentOrderId && (
                              <div className="bg-blue-50 p-2 rounded">
                                <span className="font-semibold text-blue-700">🚚 Aktif Sipariş:</span>
                                <br />
                                <span className="text-blue-600 font-mono">#{courier.currentOrderId.slice(0, 12)}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-2 text-green-600 font-semibold">
                              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                              Çevrimiçi
                            </div>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>

              {/* Courier List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {couriers.map((courier) => (
                  <div
                    key={courier.courierId}
                    onClick={() => setSelectedCourier(courier)}
                    className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${
                      selectedCourier?.courierId === courier.courierId
                        ? 'bg-blue-900/30 border-blue-600'
                        : 'bg-slate-700 border-slate-600 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold text-sm">{courier.name}</h3>
                          <p className="text-xs text-slate-400 font-mono">
                            {courier.courierId.slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-xs text-green-400 font-medium">Online</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-mono">
                          {courier.lat.toFixed(4)}, {courier.lng.toFixed(4)}
                        </span>
                      </div>

                      {courier.currentOrderId && (
                        <div className="flex items-center gap-2 text-xs">
                          <Navigation className="w-3.5 h-3.5 text-blue-400" />
                          <span className="text-blue-400 font-medium">Teslimat yapıyor</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-800 border-t border-slate-700 p-4 flex items-center justify-between">
          <div className="text-sm text-slate-400">
            Son güncelleme: {new Date().toLocaleTimeString('tr-TR')}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Kurye Konumu</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
