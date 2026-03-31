import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { Order } from '@/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, details: string) => void;
  order: Order;
  userRole: 'flowerist' | 'courier';
  isSubmitting: boolean;
}

const floweristReasons = [
  'Müşteri vazgeçti',
  'Ürün stokta yok',
  'Yanlış sipariş oluşturuldu',
  'Kurye gelmedi',
  'Kurye çok geç kaldı',
  'Müşteri ile iletişim kurulamadı',
  'Adres hatalı',
  'Acil durum',
  'Diğer',
];

const courierReasons = [
  'Aracım arızalandı',
  'Kaza yaptım',
  'Hastalandım',
  'Acil durum',
  'Dükkanı bulamadım',
  'Ürünü alamadım',
  'Müşteriyi bulamadım',
  'Trafik çok yoğun',
  'Hava koşulları kötü',
  'Diğer',
];

export function CancelOrderModal({ isOpen, onClose, onConfirm, order, userRole, isSubmitting }: Props) {
  const [selectedReason, setSelectedReason] = useState('');
  const [details, setDetails] = useState('');

  const reasons = userRole === 'flowerist' ? floweristReasons : courierReasons;

  // Body scroll'u engelle ve pozisyonu sabitle
  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen]);

  const handleSubmit = () => {
    if (!selectedReason) return;
    onConfirm(selectedReason, details);
  };

  if (!isOpen) return null;

  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm"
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
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl p-6 w-full shadow-2xl"
        style={{
          maxWidth: '500px',
          maxHeight: '85vh',
          overflowY: 'auto',
          position: 'relative',
          margin: 0
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Siparişi İptal Et</h3>
              <p className="text-sm text-gray-500">{order.orderNumber}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
          <p className="text-sm text-amber-900">
            {userRole === 'flowerist' 
              ? 'Sipariş iptal edildiğinde, kurye bilgilendirilecek ve teklif süreci yeniden başlayacaktır.'
              : 'Sipariş iptal edildiğinde, çiçekçi bilgilendirilecek ve yeni kurye aranacaktır. Sık iptal puanınızı düşürür.'}
          </p>
        </div>

        {/* Order Info */}
        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-500">Müşteri</p>
              <p className="font-medium text-gray-900">{order.customerName}</p>
            </div>
            <div>
              <p className="text-gray-500">Durum</p>
              <p className="font-medium text-gray-900 capitalize">{order.status}</p>
            </div>
            {order.courierId && (
              <div className="col-span-2">
                <p className="text-gray-500">Kurye</p>
                <p className="font-medium text-gray-900">{order.courierName || 'Atandı'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Reason Selection */}
        <div className="space-y-4">
          <div>
            <Label className="mb-2">İptal Nedeni *</Label>
            <div className="space-y-2">
              {reasons.map((reason) => (
                <button
                  key={reason}
                  onClick={() => setSelectedReason(reason)}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${
                    selectedReason === reason
                      ? 'border-red-500 bg-red-50 text-red-900'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <span className="text-sm font-medium">{reason}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div>
            <Label>Detaylar (İsteğe Bağlı)</Label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="İptal nedeni hakkında ek bilgi..."
              className="w-full px-3 py-2 border rounded-xl min-h-[80px] resize-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none mt-1"
              maxLength={300}
            />
            <p className="text-xs text-gray-400 mt-1">{details.length}/300</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-6">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 rounded-xl"
          >
            Vazgeç
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedReason || isSubmitting}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-xl"
          >
            {isSubmitting ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                />
                İptal Ediliyor...
              </>
            ) : (
              'İptal Et'
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
