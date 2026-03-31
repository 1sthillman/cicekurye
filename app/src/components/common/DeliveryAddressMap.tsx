import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, MapPin, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom delivery icon - Daha büyük ve belirgin
const deliveryIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" fill="#ef4444"/>
      <circle cx="12" cy="10" r="3" fill="white"/>
    </svg>
  `),
  iconSize: [48, 48],
  iconAnchor: [24, 48],
  popupAnchor: [0, -48],
});

const shopIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#10b981"/>
      <polyline points="9 22 9 12 15 12 15 22" fill="white"/>
    </svg>
  `),
  iconSize: [48, 48],
  iconAnchor: [24, 48],
  popupAnchor: [0, -48],
});

interface DeliveryAddressMapProps {
  orderNumber: string;
  customerName: string;
  deliveryAddress: string;
  deliveryLat: number;
  deliveryLng: number;
  shopLat?: number;
  shopLng?: number;
  onClose: () => void;
}

export const DeliveryAddressMap = ({
  orderNumber,
  customerName,
  deliveryAddress,
  deliveryLat,
  deliveryLng,
  shopLat,
  shopLng,
  onClose,
}: DeliveryAddressMapProps) => {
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

  // Calculate center and zoom
  const center: [number, number] = shopLat && shopLng
    ? [(deliveryLat + shopLat) / 2, (deliveryLng + shopLng) / 2]
    : [deliveryLat, deliveryLng];

  const zoom = shopLat && shopLng ? 13 : 15;

  return (
    <div 
      className="fixed inset-0 z-[9999] bg-black/50 flex items-start justify-center pt-4 sm:pt-8 md:pt-12 p-4 overflow-y-auto"
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl h-[85vh] sm:h-[80vh] flex flex-col relative my-auto">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between bg-gradient-to-r from-green-50 to-blue-50">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <MapPin className="w-6 h-6 text-red-600" />
              Teslimat Adresi
            </h2>
            <p className="text-sm text-gray-600">Sipariş: {orderNumber}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            center={center}
            zoom={zoom}
            className="w-full h-full"
            scrollWheelZoom={true}
          >
            {/* Sade, minimal harita katmanı - CartoDB Positron */}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />

            {/* Shop Marker */}
            {shopLat && shopLng && (
              <Marker position={[shopLat, shopLng]} icon={shopIcon}>
                <Popup>
                  <div className="text-center">
                    <Home className="w-5 h-5 text-green-600 mx-auto mb-1" />
                    <p className="font-semibold">Çiçekçi Dükkanı</p>
                    <p className="text-xs text-gray-600">Başlangıç Noktası</p>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Delivery Marker */}
            <Marker position={[deliveryLat, deliveryLng]} icon={deliveryIcon}>
              <Popup>
                <div className="text-center">
                  <MapPin className="w-5 h-5 text-red-600 mx-auto mb-1" />
                  <p className="font-semibold">{customerName}</p>
                  <p className="text-xs text-gray-600 mt-1">{deliveryAddress}</p>
                </div>
              </Popup>
            </Marker>
          </MapContainer>
        </div>

        {/* Info */}
        <div className="p-4 border-t bg-gray-50">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-gray-900">{customerName}</p>
              <p className="text-sm text-gray-600">{deliveryAddress}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-center gap-4 text-sm">
            {shopLat && shopLng && (
              <>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <span>Dükkan</span>
                </div>
                <div className="w-px h-4 bg-gray-300"></div>
              </>
            )}
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <span>Teslimat Adresi</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
