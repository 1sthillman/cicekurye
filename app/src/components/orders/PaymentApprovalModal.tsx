import { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Wallet, AlertCircle, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { showToast } from '@/components/common/ToastProvider';
import { iyzicoService } from '@/services/iyzicoService';
import { doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { calculateCourierNetAmount, calculateFloweristPayment, COURIER_COMMISSION_RATE, FLOWERIST_COMMISSION_RATE } from '@/utils/commissionCalculator';
import type { Order } from '@/types';

interface PaymentApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  userWalletBalance: number;
  onPaymentComplete: () => void;
}

export function PaymentApprovalModal({
  isOpen,
  onClose,
  order,
  userWalletBalance,
  onPaymentComplete,
}: PaymentApprovalModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wallet' | null>(null);
  const [processing, setProcessing] = useState(false);
  
  // Card form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [cvc, setCvc] = useState('');
  const [saveCard, setSaveCard] = useState(false);
  const [error, setError] = useState('');

  // IMPORTANT: order.deliveryFee is the BID AMOUNT (what courier offered)
  // Courier receives: bidAmount - 15%
  // Flowerist pays: bidAmount + 15%
  // Platform gets: 15% + 15% = 30%
  const bidAmount = order.deliveryFee || 0;
  const courierNetAmount = calculateCourierNetAmount(bidAmount);
  const floweristPayment = calculateFloweristPayment(bidAmount);
  const courierCommission = bidAmount * COURIER_COMMISSION_RATE;
  const floweristCommission = bidAmount * FLOWERIST_COMMISSION_RATE;
  
  const hasEnoughBalance = userWalletBalance >= floweristPayment;

  const handlePayWithWallet = async () => {
    // CRITICAL: Check if order ID is temporary
    if (order.id.startsWith('temp_')) {
      showToast.error('Sipariş henüz hazır değil', 'Lütfen birkaç saniye bekleyin ve tekrar deneyin');
      return;
    }

    if (!hasEnoughBalance) {
      showToast.error('Yetersiz bakiye', 'Lütfen bakiye yükleyin veya kart ile ödeme yapın');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      // Deduct flowerist payment from wallet
      const newBalance = userWalletBalance - floweristPayment;
      
      // Update user wallet balance
      await updateDoc(doc(db, 'users', order.floweristId), {
        walletBalance: newBalance,
      });

      // Create wallet transaction for flowerist
      const txId = `tx_${Date.now()}_${order.id}`;
      const { setDoc, doc: docRef } = await import('firebase/firestore');
      await setDoc(docRef(db, 'wallet_transactions', txId), {
        id: txId,
        userId: order.floweristId,
        type: 'payment',
        amount: floweristPayment,
        description: `Kurye Ödemesi - ${order.orderNumber} (₺${bidAmount} teklif + ₺${floweristCommission.toFixed(2)} komisyon)`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        bidAmount: bidAmount,
        courierNetAmount: courierNetAmount,
        floweristCommission: floweristCommission,
        courierCommission: courierCommission,
        status: 'completed',
        createdAt: Timestamp.now(),
      });

      // Update order status to assigned
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'assigned',
        paymentMethod: 'wallet',
        paymentStatus: 'paid',
        paidAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });

      showToast.success('Ödeme başarılı!', `₺${floweristPayment.toFixed(2)} bakiyenizden düşüldü`);
      onPaymentComplete();
      onClose();
    } catch (err) {
      console.error('❌ Wallet payment error:', err);
      setError('Ödeme işlemi başarısız oldu');
    } finally {
      setProcessing(false);
    }
  };

  const handlePayWithCard = async () => {
    // CRITICAL: Check if order ID is temporary
    if (order.id.startsWith('temp_')) {
      showToast.error('Sipariş henüz hazır değil', 'Lütfen birkaç saniye bekleyin ve tekrar deneyin');
      return;
    }

    setError('');

    // Validation
    if (!iyzicoService.validateCardNumber(cardNumber)) {
      setError('Geçersiz kart numarası');
      return;
    }

    if (!iyzicoService.validateExpiryDate(expiryMonth, expiryYear)) {
      setError('Geçersiz son kullanma tarihi');
      return;
    }

    if (!iyzicoService.validateCVC(cvc)) {
      setError('Geçersiz CVC');
      return;
    }

    if (!cardHolder.trim()) {
      setError('Kart sahibi adı gerekli');
      return;
    }

    setProcessing(true);

    try {
      // Save card if requested
      if (saveCard) {
        await iyzicoService.saveCard({
          userId: order.floweristId,
          cardHolderName: cardHolder,
          cardNumber: cardNumber.replace(/\s/g, ''),
          expireMonth: expiryMonth,
          expireYear: expiryYear,
          cardAlias: `Kartım ${cardNumber.slice(-4)}`,
        });
      }

      // Process payment with iyzico
      const result = await iyzicoService.createPayment({
        orderId: order.id,
        orderNumber: order.orderNumber,
        amount: floweristPayment, // Flowerist payment (bid + 15%)
        customerId: order.floweristId,
        customerName: order.floweristName || 'Çiçekçi',
        customerEmail: 'flowerist@cicekurye.com', // TODO: Get from user
        customerPhone: order.customerPhone || '',
        cardHolderName: cardHolder,
        cardNumber: cardNumber.replace(/\s/g, ''),
        expireMonth: expiryMonth,
        expireYear: expiryYear,
        cvc,
        billingAddress: {
          address: order.deliveryAddress,
          city: 'İstanbul',
          district: 'Kadıköy',
          country: 'Turkey',
        },
        shippingAddress: {
          address: order.deliveryAddress,
          city: 'İstanbul',
          district: 'Kadıköy',
          country: 'Turkey',
        },
        items: [{
          id: order.id,
          name: `Kurye Ücreti - ${order.orderNumber}`,
          category: 'Teslimat',
          price: floweristPayment,
        }],
      });

      if (result.success) {
        // Update order status to assigned
        await updateDoc(doc(db, 'orders', order.id), {
          status: 'assigned',
          paymentMethod: 'card',
          paymentStatus: 'paid',
          paidAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });

        showToast.success('Ödeme başarılı!', `₺${floweristPayment.toFixed(2)} kartınızdan çekildi`);
        onPaymentComplete();
        onClose();
      } else {
        setError(result.error || 'Ödeme başarısız');
      }
    } catch (err) {
      console.error('❌ Card payment error:', err);
      setError('Ödeme işlemi sırasında bir hata oluştu');
    } finally {
      setProcessing(false);
    }
  };

  const formatCardNumberInput = (value: string) => {
    const formatted = iyzicoService.formatCardNumber(value);
    setCardNumber(formatted);
  };

  if (!isOpen) return null;

  const modalContent = (
    <AnimatePresence>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-end sm:items-center justify-center"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          padding: 0,
          margin: 0
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto"
          style={{
            position: 'relative',
            margin: 0
          }}
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-br from-emerald-600 to-green-700 p-4 sm:p-6 text-white rounded-t-3xl sm:rounded-t-3xl">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-xl sm:text-2xl font-bold">Ödeme Onayı</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3 sm:p-4">
              <p className="text-xs sm:text-sm text-white/70 mb-1">Ödenecek Tutar</p>
              <p className="text-3xl sm:text-4xl font-bold">₺{floweristPayment.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-white/20 space-y-1">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-white/70">Kurye Teklifi:</span>
                  <span className="text-white font-medium">₺{bidAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-white/70">Platform Komisyonu (%{(FLOWERIST_COMMISSION_RATE * 100).toFixed(0)}):</span>
                  <span className="text-white font-medium">₺{floweristCommission.toFixed(2)}</span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-white/70 mt-2 sm:mt-3">Sipariş: {order.orderNumber}</p>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-3 sm:mb-4">
              Ödeme Yöntemi Seçin
            </h3>

            {/* Wallet Payment */}
            <button
              onClick={() => setPaymentMethod('wallet')}
              disabled={!hasEnoughBalance}
              className={`w-full p-4 sm:p-6 rounded-2xl border-2 transition-all ${
                paymentMethod === 'wallet'
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
              } ${!hasEnoughBalance ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${
                    paymentMethod === 'wallet' ? 'bg-emerald-500' : 'bg-slate-100 dark:bg-slate-700'
                  }`}>
                    <Wallet className={`w-5 h-5 sm:w-6 sm:h-6 ${
                      paymentMethod === 'wallet' ? 'text-white' : 'text-slate-600 dark:text-slate-400'
                    }`} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">Cüzdan Bakiyesi</p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Mevcut: ₺{userWalletBalance.toLocaleString('tr-TR')}
                    </p>
                    {!hasEnoughBalance && (
                      <p className="text-xs sm:text-sm text-red-600 dark:text-red-400 mt-1">
                        Yetersiz bakiye
                      </p>
                    )}
                  </div>
                </div>
                {paymentMethod === 'wallet' && (
                  <Check className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500" />
                )}
              </div>
            </button>

            {/* Card Payment */}
            <button
              onClick={() => setPaymentMethod('card')}
              className={`w-full p-4 sm:p-6 rounded-2xl border-2 transition-all ${
                paymentMethod === 'card'
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${
                    paymentMethod === 'card' ? 'bg-emerald-500' : 'bg-slate-100 dark:bg-slate-700'
                  }`}>
                    <CreditCard className={`w-5 h-5 sm:w-6 sm:h-6 ${
                      paymentMethod === 'card' ? 'text-white' : 'text-slate-600 dark:text-slate-400'
                    }`} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">Kredi/Banka Kartı</p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Güvenli ödeme ile
                    </p>
                  </div>
                </div>
                {paymentMethod === 'card' && (
                  <Check className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-500" />
                )}
              </div>
            </button>

            {/* Card Form */}
            {paymentMethod === 'card' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 pt-4"
              >
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Kart Numarası
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => formatCardNumberInput(e.target.value)}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Kart Sahibi
                  </label>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    placeholder="AD SOYAD"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white uppercase"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Ay
                    </label>
                    <input
                      type="text"
                      value={expiryMonth}
                      onChange={(e) => setExpiryMonth(e.target.value)}
                      placeholder="MM"
                      maxLength={2}
                      className="w-full px-3 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white text-center font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Yıl
                    </label>
                    <input
                      type="text"
                      value={expiryYear}
                      onChange={(e) => setExpiryYear(e.target.value)}
                      placeholder="YY"
                      maxLength={2}
                      className="w-full px-3 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white text-center font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      CVC
                    </label>
                    <input
                      type="text"
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value)}
                      placeholder="123"
                      maxLength={4}
                      className="w-full px-3 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white text-center font-semibold"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-3 cursor-pointer p-4 bg-slate-50 dark:bg-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-600 transition-all">
                  <input
                    type="checkbox"
                    checked={saveCard}
                    onChange={(e) => setSaveCard(e.target.checked)}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Kartımı kaydet (güvenli)
                  </span>
                </label>
              </motion.div>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            {/* Pay Button */}
            <Button
              onClick={paymentMethod === 'wallet' ? handlePayWithWallet : handlePayWithCard}
              disabled={!paymentMethod || processing}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 sm:py-6 rounded-xl font-bold text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 mr-2 animate-spin" />
                  İşleniyor...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  ₺{floweristPayment.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Öde
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
