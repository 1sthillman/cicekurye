import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Lock, AlertCircle, Check } from 'lucide-react';
import { iyzicoService } from '@/services/iyzicoService';
import { PaymentCard } from '@/types/payment';
import { useAuth } from '@/store';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  orderNumber: string;
  amount: number;
  onSuccess: (paymentId: string) => void;
}

export function PaymentModal({
  isOpen,
  onClose,
  orderId,
  orderNumber,
  amount,
  onSuccess,
}: PaymentModalProps) {
  const { user } = useAuth();
  const [step, setStep] = useState<'select' | 'new-card' | 'processing' | 'success' | 'error'>('select');
  const [savedCards, setSavedCards] = useState<PaymentCard[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string>('');
  const [saveCard, setSaveCard] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [cvc, setCvc] = useState('');

  useEffect(() => {
    if (isOpen && user) {
      loadSavedCards();
    }
  }, [isOpen, user]);

  const loadSavedCards = async () => {
    if (!user) return;
    const cards = await iyzicoService.getUserCards(user.id);
    setSavedCards(cards);
  };

  const handlePayWithSavedCard = async () => {
    if (!selectedCardId) {
      setError('Lütfen bir kart seçin');
      return;
    }

    setLoading(true);
    setStep('processing');

    // Simulate payment processing
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onSuccess(`payment_${Date.now()}`);
        onClose();
      }, 2000);
    }, 2000);
  };

  const handlePayWithNewCard = async () => {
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

    setLoading(true);
    setStep('processing');

    try {
      // Save card if requested
      if (saveCard && user) {
        await iyzicoService.saveCard({
          userId: user.id,
          cardHolderName: cardHolder,
          cardNumber: cardNumber.replace(/\s/g, ''),
          expireMonth: expiryMonth,
          expireYear: expiryYear,
          cardAlias: `Kartım ${cardNumber.slice(-4)}`,
        });
      }

      // Process payment
      const result = await iyzicoService.createPayment({
        orderId,
        orderNumber,
        amount,
        customerId: user!.id,
        customerName: user!.name,
        customerEmail: user!.email,
        customerPhone: user!.phone || '',
        cardHolderName: cardHolder,
        cardNumber: cardNumber.replace(/\s/g, ''),
        expireMonth: expiryMonth,
        expireYear: expiryYear,
        cvc,
        billingAddress: {
          address: (user as any).shopAddress || (user as any).address || 'Adres',
          city: 'İstanbul',
          district: 'Kadıköy',
          country: 'Turkey',
        },
        shippingAddress: {
          address: (user as any).shopAddress || (user as any).address || 'Adres',
          city: 'İstanbul',
          district: 'Kadıköy',
          country: 'Turkey',
        },
        items: [{
          id: orderId,
          name: `Sipariş #${orderNumber}`,
          category: 'Çiçek Teslimatı',
          price: amount,
        }],
      });

      if (result.success) {
        setStep('success');
        setTimeout(() => {
          onSuccess(result.paymentId!);
          onClose();
        }, 2000);
      } else {
        setStep('error');
        setError(result.error || 'Ödeme başarısız');
      }
    } catch (err) {
      setStep('error');
      setError('Ödeme işlemi sırasında bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumberInput = (value: string) => {
    const formatted = iyzicoService.formatCardNumber(value);
    setCardNumber(formatted);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    Ödeme
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Sipariş #{orderNumber}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Amount */}
                <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl p-6 text-white mb-6">
                  <p className="text-sm opacity-90 mb-1">Ödenecek Tutar</p>
                  <p className="text-4xl font-bold">₺{amount.toFixed(2)}</p>
                </div>

                {/* Select Card Step */}
                {step === 'select' && (
                  <div className="space-y-4">
                    {savedCards.length > 0 && (
                      <div>
                        <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                          Kayıtlı Kartlarım
                        </h3>
                        <div className="space-y-2">
                          {savedCards.map((card) => (
                            <button
                              key={card.id}
                              onClick={() => setSelectedCardId(card.id)}
                              className={`w-full p-4 rounded-xl border-2 transition-all ${
                                selectedCardId === card.id
                                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                                  : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <CreditCard className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                                  <div className="text-left">
                                    <p className="font-medium text-slate-900 dark:text-white">
                                      {card.brand.toUpperCase()} •••• {card.last4}
                                    </p>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                      {card.expiryMonth}/{card.expiryYear}
                                    </p>
                                  </div>
                                </div>
                                {selectedCardId === card.id && (
                                  <Check className="w-5 h-5 text-emerald-500" />
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={handlePayWithSavedCard}
                          disabled={!selectedCardId || loading}
                          className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Ödemeyi Tamamla
                        </button>
                        <div className="relative my-6">
                          <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
                          </div>
                          <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-white dark:bg-slate-800 text-slate-500">veya</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => setStep('new-card')}
                      className="w-full p-4 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all"
                    >
                      <div className="flex items-center justify-center gap-2 text-slate-700 dark:text-slate-300">
                        <CreditCard className="w-5 h-5" />
                        <span className="font-medium">Yeni Kart ile Öde</span>
                      </div>
                    </button>
                  </div>
                )}

                {/* New Card Step */}
                {step === 'new-card' && (
                  <div className="space-y-4">
                    <button
                      onClick={() => setStep('select')}
                      className="text-sm text-emerald-600 hover:text-emerald-700 mb-4"
                    >
                      ← Geri Dön
                    </button>

                    {/* Card Number */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Kart Numarası
                      </label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => formatCardNumberInput(e.target.value)}
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
                      />
                    </div>

                    {/* Card Holder */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Kart Sahibi
                      </label>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                        placeholder="AD SOYAD"
                        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white uppercase"
                      />
                    </div>

                    {/* Expiry and CVC */}
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Ay
                        </label>
                        <input
                          type="text"
                          value={expiryMonth}
                          onChange={(e) => setExpiryMonth(e.target.value)}
                          placeholder="MM"
                          maxLength={2}
                          className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Yıl
                        </label>
                        <input
                          type="text"
                          value={expiryYear}
                          onChange={(e) => setExpiryYear(e.target.value)}
                          placeholder="YY"
                          maxLength={2}
                          className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          CVC
                        </label>
                        <input
                          type="text"
                          value={cvc}
                          onChange={(e) => setCvc(e.target.value)}
                          placeholder="123"
                          maxLength={4}
                          className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white text-center"
                        />
                      </div>
                    </div>

                    {/* Save Card */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveCard}
                        onChange={(e) => setSaveCard(e.target.checked)}
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300">
                        Kartımı kaydet (güvenli)
                      </span>
                    </label>

                    {/* Error */}
                    {error && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    {/* Security Info */}
                    <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-sm text-slate-600 dark:text-slate-400">
                      <Lock className="w-4 h-4 flex-shrink-0" />
                      <span>Ödemeniz 256-bit SSL ile güvence altındadır</span>
                    </div>

                    {/* Pay Button */}
                    <button
                      onClick={handlePayWithNewCard}
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? 'İşleniyor...' : `₺${amount.toFixed(2)} Öde`}
                    </button>
                  </div>
                )}

                {/* Processing Step */}
                {step === 'processing' && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-lg font-medium text-slate-900 dark:text-white">
                      Ödeme işleniyor...
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                      Lütfen bekleyin
                    </p>
                  </div>
                )}

                {/* Success Step */}
                {step === 'success' && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Check className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-lg font-medium text-slate-900 dark:text-white">
                      Ödeme Başarılı!
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                      Siparişiniz onaylandı
                    </p>
                  </div>
                )}

                {/* Error Step */}
                {step === 'error' && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <X className="w-8 h-8 text-white" />
                    </div>
                    <p className="text-lg font-medium text-slate-900 dark:text-white">
                      Ödeme Başarısız
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                      {error}
                    </p>
                    <button
                      onClick={() => setStep('select')}
                      className="mt-4 px-6 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                    >
                      Tekrar Dene
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
