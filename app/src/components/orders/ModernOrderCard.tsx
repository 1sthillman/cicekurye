import { MapPin, Calendar, Phone, User, MoreVertical, Package, Navigation, CheckCircle2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { StatusBadge } from '@/components/common';
import type { Order } from '@/types';

interface ModernOrderCardProps {
  order: Order;
  onMenuClick?: () => void;
  onMapClick?: () => void;
  onTrackingClick?: () => void;
  showTracking?: boolean;
}

// Sipariş durumuna göre sadece badge rengi
const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-amber-500';
    case 'assigned':
      return 'bg-blue-500';
    case 'picked_up':
      return 'bg-purple-500';
    case 'in_transit':
      return 'bg-cyan-500';
    case 'delivered':
      return 'bg-emerald-500';
    case 'cancelled':
      return 'bg-red-500';
    default:
      return 'bg-slate-500';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return 'Teklif Bekleniyor';
    case 'assigned':
      return 'Kurye Atandı';
    case 'picked_up':
      return 'Alındı';
    case 'in_transit':
      return 'Yolda';
    case 'delivered':
      return 'Teslim Edildi';
    case 'cancelled':
      return 'İptal Edildi';
    default:
      return 'Bilinmiyor';
  }
};

export function ModernOrderCard({ 
  order, 
  onMenuClick, 
  onMapClick,
  onTrackingClick,
  showTracking = false 
}: ModernOrderCardProps) {
  const statusColor = getStatusColor(order.status);
  const statusText = getStatusText(order.status);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-white rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] overflow-hidden"
    >
      {/* Compact Header - Sağ üstteki bokeh renkli */}
      <div className="p-3 bg-gradient-to-br from-slate-800 via-slate-800 to-slate-700 relative overflow-hidden">
        {/* Kamera Bokeh Efekti - Sağ Köşe */}
        <div className="absolute top-0 right-0 w-32 h-32 -mr-12 -mt-12">
          {/* Ana bokeh - yoğun */}
          <div className={`absolute inset-0 ${statusColor} opacity-80 rounded-full blur-2xl`}></div>
          {/* İkincil bokeh - yumuşak */}
          <div className={`absolute inset-2 ${statusColor} opacity-60 rounded-full blur-xl`}></div>
          {/* Merkez parlama */}
          <div className={`absolute inset-8 ${statusColor} opacity-90 rounded-full blur-md`}></div>
        </div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div>
              <div className="text-slate-400 text-[9px] font-medium tracking-wide">
                {order.orderNumber}
              </div>
              <div className="text-white text-sm font-bold">
                {statusText}
              </div>
              {/* Ödeme Durumu Badge */}
              {order.courierId && (
                <div className="mt-1">
                  {order.paymentStatus === 'paid' ? (
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/30 rounded-md backdrop-blur-sm">
                      <CheckCircle2 className="w-3 h-3 text-emerald-300" />
                      <span className="text-[9px] font-semibold text-emerald-200">
                        Ödeme Yapıldı
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/20 border border-amber-400/30 rounded-md backdrop-blur-sm">
                      <Clock className="w-3 h-3 text-amber-300" />
                      <span className="text-[9px] font-semibold text-amber-200">
                        Ödeme Bekleniyor
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="text-white/90 text-xs font-medium">
              {new Date(order.createdAt).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' })}
            </div>
            {onMenuClick && order.status !== 'cancelled' && order.status !== 'delivered' && (
              <button 
                onClick={onMenuClick}
                className="w-6 h-6 rounded-md bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <MoreVertical className="w-3 h-3 text-white" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-2.5">
        {/* Scheduled Publish Warning */}
        {order.publishAt && new Date(order.publishAt) > new Date() && (
          <div className="mb-3 p-3 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/80 border-2 border-amber-300/60">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-amber-900 text-xs font-bold mb-1">⏰ Zamanlanmış Yayın</p>
                <p className="text-amber-800 text-[10px] leading-relaxed">
                  Bu sipariş <span className="font-bold">{new Date(order.publishAt).toLocaleString('tr-TR')}</span> tarihinde yayınlanacak. Kuryeler henüz göremez.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Info Items */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50/80 hover:bg-slate-100/80 transition-all group">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-sm group-hover:shadow-md transition-shadow">
              <User className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-slate-700 text-[13px] font-semibold">{order.customerName}</span>
          </div>

          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50/80 hover:bg-slate-100/80 transition-all group">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center flex-shrink-0 shadow-sm group-hover:shadow-md transition-shadow">
              <Phone className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <a 
              href={`tel:${order.customerPhone}`} 
              className="text-slate-700 text-[13px] font-semibold hover:text-emerald-600 transition-colors"
            >
              {order.customerPhone}
            </a>
          </div>

          <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50/80 hover:bg-slate-100/80 transition-all group">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center flex-shrink-0 shadow-sm group-hover:shadow-md transition-shadow">
              <MapPin className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <p className="text-slate-700 text-[11px] font-medium leading-relaxed flex-1 pt-0.5">
              {order.deliveryAddress}
            </p>
          </div>

          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50/80 hover:bg-slate-100/80 transition-all group">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-sm group-hover:shadow-md transition-shadow">
              <Calendar className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-slate-700 text-[11px] font-medium">
              {new Date(order.deliveryDate).toLocaleDateString('tr-TR')} - {order.deliveryTimeSlot}
            </span>
          </div>
        </div>

        {/* Price & Status */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-br from-slate-50 to-slate-100/80 border border-slate-200/60">
          <div>
            <div className="text-slate-500 text-[10px] font-medium mb-0.5">Kurye Ücreti</div>
            <div className="text-2xl font-bold bg-gradient-to-br from-slate-800 to-slate-600 bg-clip-text text-transparent">
              ₺{order.deliveryFee > 0 ? order.deliveryFee : order.maxDeliveryFee || 50}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {order.status === 'cancelled' ? (
              <span className="px-3 py-1.5 bg-gradient-to-br from-red-500 to-red-600 text-white text-[11px] font-bold rounded-md shadow-sm">
                İptal Edildi
              </span>
            ) : order.courierId ? (
              <>
                <span className="px-3 py-1.5 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white text-[11px] font-bold rounded-md shadow-sm">
                  Kurye Atandı
                </span>
                {showTracking && onTrackingClick && (
                  <button
                    onClick={onTrackingClick}
                    className="p-1.5 bg-blue-500 hover:bg-blue-600 rounded-md transition-colors"
                  >
                    <Navigation className="w-4 h-4 text-white" />
                  </button>
                )}
              </>
            ) : (
              <span className="px-3 py-1.5 bg-gradient-to-br from-amber-500 to-amber-600 text-white text-[11px] font-bold rounded-md shadow-sm">
                Teklif Bekleniyor
              </span>
            )}
          </div>
        </div>

        {/* OPTIMIZED MAP BUTTON - Show when courier assigned */}
        {order.courierId && (
          <div 
            onClick={onTrackingClick}
            className="relative rounded-xl overflow-hidden h-20 cursor-pointer shadow-lg hover:shadow-xl transition-all duration-200 group bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900"
          >
            {/* Minimal grid */}
            <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <pattern id="mapgrid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#mapgrid)" />
            </svg>

            {/* Simple route */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path 
                d="M 20 50 Q 40 30, 60 50 T 80 50" 
                stroke="white" 
                strokeWidth="1.5" 
                fill="none" 
                strokeDasharray="3 3"
                opacity="0.3"
              />
            </svg>

            {/* Content */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Navigation className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
                <div className="text-white">
                  <p className="text-sm font-semibold">Kuryeyi Takip Et</p>
                  <p className="text-[10px] opacity-70">Canlı Konum</p>
                </div>
              </div>
            </div>

            {/* Hover */}
            <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors duration-200"></div>
          </div>
        )}

        {/* Products */}
        {order.items && order.items.length > 0 && (
          <div className="pt-2 border-t border-slate-200/60">
            <div className="text-slate-600 text-[10px] font-bold mb-2 tracking-wide">
              ÜRÜNLER ({order.items.length})
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50/80 hover:bg-slate-100/80 transition-all">
              {order.items[0].image ? (
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-200 flex-shrink-0 shadow-sm">
                  <img
                    src={order.items[0].image}
                    alt={order.items[0].name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).parentElement!.innerHTML = `
                        <div class="w-full h-full flex items-center justify-center bg-slate-200">
                          <svg class="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
                          </svg>
                        </div>
                      `;
                    }}
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-200 flex-shrink-0 shadow-sm flex items-center justify-center">
                  <Package className="w-6 h-6 text-slate-400" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-800 text-[13px] mb-0.5 truncate">
                  {order.items[0].name}
                </div>
                <div className="text-[11px] text-slate-500 font-medium">
                  {order.items[0].quantity}x {order.items[0].description || ''}
                </div>
              </div>
              {order.items.length > 1 && (
                <div className="text-xs text-slate-500 font-medium">
                  +{order.items.length - 1}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
