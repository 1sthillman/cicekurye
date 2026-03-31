import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Navigation, 
  Clock, 
  TrendingUp, 
  MapPin,
  X,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { advancedLocationService } from '@/services/advancedLocationService';
import { liveTrackingService } from '@/services/liveTrackingService';
import { cn } from '@/lib/utils';

interface AdvancedTrackingMapProps {
  orderId: string;
  courierId: string;
  shopLat: number;
  shopLng: number;
  deliveryLat: number;
  deliveryLng: number;
  courierName?: string;
  onClose: () => void;
}

export function AdvancedTrackingMap({
  orderId,
  courierId,
  shopLat,
  shopLng,
  deliveryLat,
  deliveryLng,
  courierName,
  onClose,
}: AdvancedTrackingMapProps) {
  const [courierLocation, setCourierLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [eta, setEta] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [routeInfo, setRouteInfo] = useState<any>(null);
  const updateIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Subscribe to courier location
    const unsubscribe = liveTrackingService.subscribeToLocation(
      courierId,
      (location: { lat: number; lng: number; speed?: number; heading?: number } | null) => {
        if (location) {
          setCourierLocation(location);
          
          // Add to history
          advancedLocationService.addLocationUpdate(courierId, {
            lat: location.lat,
            lng: location.lng,
            timestamp: new Date(),
            speed: location.speed,
            heading: location.heading,
          });

          // Calculate ETA and distance
          const estimation = advancedLocationService.estimateArrival(
            courierId,
            deliveryLat,
            deliveryLng
          );

          setEta(estimation.eta);
          setDistance(estimation.distance);
          setSpeed(estimation.speed);
        }
      }
    );

    // Get route info (cached)
    loadRouteInfo();

    // Cleanup
    return () => {
      unsubscribe();
      if (updateIntervalRef.current) {
        clearInterval(updateIntervalRef.current);
      }
    };
  }, [courierId, deliveryLat, deliveryLng]);

  const loadRouteInfo = async () => {
    if (!courierLocation) return;

    const info = await advancedLocationService.getRouteInfo(
      courierLocation.lat,
      courierLocation.lng,
      deliveryLat,
      deliveryLng,
      true // use cache
    );

    setRouteInfo(info);
  };

  const formatETA = (minutes: number): string => {
    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${Math.round(minutes)} dk`;
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}s ${mins}dk`;
  };

  const formatDistance = (km: number): string => {
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km.toFixed(1)} km`;
  };

  const getSpeedColor = (speed: number): string => {
    if (speed < 10) return 'text-red-500';
    if (speed < 30) return 'text-yellow-500';
    return 'text-green-500';
  };

  const isNearDestination = courierLocation
    ? advancedLocationService.isNearDestination(
        courierLocation.lat,
        courierLocation.lng,
        deliveryLat,
        deliveryLng,
        0.1 // 100 metre
      )
    : false;

  const bearing = courierLocation
    ? advancedLocationService.getBearing(
        courierLocation.lat,
        courierLocation.lng,
        deliveryLat,
        deliveryLng
      )
    : 0;

  const direction = advancedLocationService.getDirectionText(bearing);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'fixed bg-white dark:bg-slate-900 shadow-2xl overflow-hidden',
            isFullscreen
              ? 'inset-0'
              : 'inset-4 md:inset-8 rounded-2xl'
          )}
        >
          {/* Header */}
          <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-white/95 to-white/80 dark:from-slate-900/95 dark:to-slate-900/80 backdrop-blur-sm p-4 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Kurye Takibi
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {courierName || 'Kurye'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                  ) : (
                    <Maximize2 className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                  )}
                </button>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </button>
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="w-full h-full pt-20 pb-32">
            <iframe
              src={`https://www.google.com/maps/embed/v1/directions?key=YOUR_API_KEY&origin=${shopLat},${shopLng}&destination=${deliveryLat},${deliveryLng}${
                courierLocation ? `&waypoints=${courierLocation.lat},${courierLocation.lng}` : ''
              }&mode=driving`}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {/* Stats Panel */}
          <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-white/95 to-white/80 dark:from-slate-900/95 dark:to-slate-900/80 backdrop-blur-sm p-4 border-t border-slate-200 dark:border-slate-700">
            <div className="grid grid-cols-3 gap-4 mb-4">
              {/* ETA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    Tahmini Süre
                  </span>
                </div>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  {formatETA(eta)}
                </p>
              </motion.div>

              {/* Distance */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3"
              >
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                    Mesafe
                  </span>
                </div>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {formatDistance(distance)}
                </p>
              </motion.div>

              {/* Speed */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-3"
              >
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                    Hız
                  </span>
                </div>
                <p className={cn(
                  'text-2xl font-bold',
                  getSpeedColor(speed)
                )}>
                  {Math.round(speed)} km/h
                </p>
              </motion.div>
            </div>

            {/* Direction & Status */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Navigation 
                  className="w-5 h-5 text-slate-600 dark:text-slate-400"
                  style={{ transform: `rotate(${bearing}deg)` }}
                />
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {direction} yönünde
                </span>
              </div>

              {isNearDestination && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="px-3 py-1 bg-green-500 text-white text-sm font-medium rounded-full"
                >
                  🎯 Hedefe yakın!
                </motion.div>
              )}
            </div>

            {/* Info */}
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 text-center">
              💡 Konum her {advancedLocationService.getUpdateInterval(speed) / 1000} saniyede güncellenir
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
