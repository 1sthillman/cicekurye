import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, Navigation, MapPin, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { liveTrackingService, type CourierLocation } from '@/services/liveTrackingService';

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Safe base64 encoding for SVG (handles all characters)
const encodeSvg = (svg: string): string => {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
};

// Courier Icon - Bicycle courier
const courierIcon = new L.Icon({
  iconUrl: encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 24 24">
      <defs>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.3"/>
        </filter>
      </defs>
      <circle cx="12" cy="12" r="11" fill="#3b82f6" filter="url(#shadow)"/>
      <g transform="translate(12, 12) scale(0.7)" fill="white">
        <circle cx="-5" cy="4" r="2.5" stroke="white" stroke-width="1.5" fill="none"/>
        <circle cx="5" cy="4" r="2.5" stroke="white" stroke-width="1.5" fill="none"/>
        <path d="M -3 4 L 0 -2 L 3 4" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 0 -2 L 0 0" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="0" cy="-4" r="1.5" fill="white"/>
      </g>
      <path d="M 4 12 L 2 12" stroke="white" stroke-width="1" opacity="0.6" stroke-linecap="round"/>
      <path d="M 5 9 L 3 9" stroke="white" stroke-width="1" opacity="0.4" stroke-linecap="round"/>
      <path d="M 5 15 L 3 15" stroke="white" stroke-width="1" opacity="0.4" stroke-linecap="round"/>
    </svg>
  `),
  iconSize: [56, 56],
  iconAnchor: [28, 28],
  popupAnchor: [0, -28],
});

// Delivery Icon - Gift package
const deliveryIcon = new L.Icon({
  iconUrl: encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 24 24">
      <defs>
        <filter id="shadow2" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.3"/>
        </filter>
      </defs>
      <path d="M12 2 C8 2 5 5 5 9 C5 14 12 22 12 22 C12 22 19 14 19 9 C19 5 16 2 12 2 Z" 
            fill="#ef4444" filter="url(#shadow2)"/>
      <circle cx="12" cy="9" r="4" fill="white"/>
      <g transform="translate(12, 9) scale(0.35)" fill="#ef4444">
        <rect x="-4" y="-2" width="8" height="6" rx="0.5" fill="#ef4444"/>
        <rect x="-4" y="-2" width="8" height="1.5" fill="#dc2626"/>
        <path d="M -4 -2 L 0 -2 L 0 4" stroke="#dc2626" stroke-width="1.2" fill="none"/>
        <circle cx="0" cy="-3.5" r="1.2" fill="#dc2626"/>
        <path d="M -1.5 -3.5 Q 0 -5 1.5 -3.5" stroke="#dc2626" stroke-width="0.8" fill="none"/>
      </g>
    </svg>
  `),
  iconSize: [56, 56],
  iconAnchor: [28, 56],
  popupAnchor: [0, -56],
});

interface CourierTrackingMapProps {
  orderId: string;
  courierId: string;
  floweristId: string;
  shopLat: number;
  shopLng: number;
  deliveryLat: number;
  deliveryLng: number;
  courierName?: string;
  onClose: () => void;
}

export const CourierTrackingMap = ({
  orderId,
  courierId,
  floweristId,
  shopLat,
  shopLng,
  deliveryLat,
  deliveryLng,
  courierName,
  onClose,
}: CourierTrackingMapProps) => {
  const [courierLocation, setCourierLocation] = useState<CourierLocation | null>(null);
  const [trackingRequestId, setTrackingRequestId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Konum yoksa default değerler (İstanbul merkez)
  const safeShopLat = shopLat || 41.0082;
  const safeShopLng = shopLng || 28.9784;
  const safeDeliveryLat = deliveryLat || 41.0082;
  const safeDeliveryLng = deliveryLng || 28.9784;

  // Body scroll'u engelle ve pozisyonu sabitle
  useEffect(() => {
    const scrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      window.scrollTo(0, scrollY);
    };
  }, []);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    const startTracking = async () => {
      try {
        // 1. Tracking request oluştur
        const requestId = await liveTrackingService.requestTracking(orderId, courierId, floweristId);
        setTrackingRequestId(requestId);

        // 2. Kurye konumunu dinle
        unsubscribe = liveTrackingService.subscribeToLocation(orderId, (location) => {
          if (location) {
            setCourierLocation(location);
            setIsLoading(false);
          }
        });
      } catch (error) {
        setIsLoading(false);
      }
    };

    startTracking();

    // Cleanup: Harita kapandığında tracking'i durdur
    return () => {
      if (trackingRequestId) {
        liveTrackingService.stopTracking(trackingRequestId);
      }
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [orderId, courierId, floweristId]);

  // Harita merkezi: Kurye varsa kurye, yoksa dükkan
  const center: [number, number] = courierLocation 
    ? [courierLocation.lat, courierLocation.lng]
    : [safeShopLat, safeShopLng];
  
  const zoom = 14;

  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm"
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        margin: 0
      }}
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        style={{
          width: '100%',
          maxWidth: '1200px',
          height: '85vh',
          maxHeight: '85vh',
          position: 'relative',
          margin: 0
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modern Header */}
        <div className="relative px-6 py-5 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
          {/* Animated background */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-cyan-500/10"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
          
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                <Navigation className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  Canlı Kurye Takibi
                </h2>
                <p className="text-sm text-blue-200 font-medium">Sipariş #{orderId.slice(0, 8)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isLoading && (
                <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-white font-medium">Konum bekleniyor...</span>
                </div>
              )}
              {courierLocation && (
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/20 backdrop-blur-sm rounded-xl border border-emerald-400/30">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-emerald-100 font-medium">Canlı</span>
                </div>
              )}
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm hover:bg-white/20 flex items-center justify-center transition-all"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={center}
            zoom={zoom}
            className="w-full h-full"
            scrollWheelZoom={true}
          >
            {/* Sade, minimal harita katmanı - CartoDB Positron (açık, temiz) */}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />

            {/* Shop Marker - Çiçekçi Dükkanı (Kurye buraya gidecek) */}
            <Marker position={[safeShopLat, safeShopLng]} icon={deliveryIcon}>
              <Popup>
                <div className="text-center p-2">
                  <Package className="w-6 h-6 text-red-600 mx-auto mb-2" />
                  <p className="font-bold text-lg">Çiçekçi Dükkanı</p>
                  <p className="text-sm text-gray-600">Kurye buraya gidecek</p>
                </div>
              </Popup>
            </Marker>

            {/* Courier Marker - Sadece konum varsa göster */}
            {courierLocation && (
              <Marker position={[courierLocation.lat, courierLocation.lng]} icon={courierIcon}>
                <Popup>
                  <div className="text-center p-2">
                    <Navigation className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <p className="font-bold text-lg">{courierName || 'Kurye'}</p>
                    <p className="text-sm text-gray-600">Şu anda burada</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {courierLocation.timestamp.toLocaleTimeString('tr-TR')}
                    </p>
                    <p className="text-xs text-gray-400">
                      Hassasiyet: {Math.round(courierLocation.accuracy)}m
                    </p>
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {/* Legend - Modern Footer */}
        <div className="relative px-6 py-5 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
          {/* Animated background */}
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-purple-500/10"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl -ml-32 -mb-32"></div>
          
          <div className="relative">
            {/* Legend Items */}
            <div className="flex items-center justify-center gap-8 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl shadow-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Çiçekçi Dükkanı</p>
                  <p className="text-xs text-slate-400">Kurye buraya gidecek</p>
                </div>
              </div>
              {courierLocation && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl shadow-lg flex items-center justify-center">
                    <Navigation className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{courierName || 'Kurye'}</p>
                    <p className="text-xs text-slate-400">Canlı konum</p>
                  </div>
                </div>
              )}
            </div>
            
            {/* Status Info */}
            {courierLocation && (
              <div className="flex items-center justify-center gap-6 pt-4 border-t border-white/10">
                <div className="text-center">
                  <p className="text-xs text-slate-400 mb-1">Son Güncelleme</p>
                  <p className="text-sm font-semibold text-white">
                    {courierLocation.timestamp.toLocaleTimeString('tr-TR')}
                  </p>
                </div>
                <div className="w-px h-8 bg-white/10"></div>
                <div className="text-center">
                  <p className="text-xs text-slate-400 mb-1">Konum Hassasiyeti</p>
                  <p className="text-sm font-semibold text-white">
                    {Math.round(courierLocation.accuracy)}m
                  </p>
                </div>
                <div className="w-px h-8 bg-white/10"></div>
                <div className="text-center">
                  <p className="text-xs text-slate-400 mb-1">Güncelleme Sıklığı</p>
                  <p className="text-sm font-semibold text-emerald-400">
                    Her 5 saniye
                  </p>
                </div>
              </div>
            )}
            
            {isLoading && (
              <div className="text-center pt-4 border-t border-white/10">
                <p className="text-sm text-slate-400">
                  Kurye konumu bekleniyor... Harita açıldığında konum paylaşımı başlayacak.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
