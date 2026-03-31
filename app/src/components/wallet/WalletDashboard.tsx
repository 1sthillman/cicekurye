import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet, 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight,
  CreditCard,
  History,
  TrendingUp,
  Zap,
  Star,
  Gift,
  Sparkles,
  Check,
  X,
  Lock,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '@/store';
import { collection, query, where, orderBy, getDocs, Timestamp, doc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { iyzicoService } from '@/services/iyzicoService';
import { showToast } from '@/components/common/ToastProvider';

interface WalletTransaction {
  id: string;
  type: 'deposit' | 'payment' | 'refund';
  amount: number;
  description: string;
  orderId?: string;
  orderNumber?: string;
  createdAt: Date;
  status: 'completed' | 'pending' | 'failed';
}

// Popüler paketler - Minimal & Professional
const POPULAR_PACKAGES = [
  { 
    amount: 100, 
    label: '₺100',
    icon: Zap,
  },
  { 
    amount: 250, 
    label: '₺250',
    icon: Star,
    popular: true
  },
  { 
    amount: 500, 
    label: '₺500',
    icon: Gift,
  },
  { 
    amount: 1000, 
    label: '₺1,000',
    icon: Sparkles,
  },
];

export function WalletDashboard() {
  const { user, updateUser } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(0);
  const [customAmount, setCustomAmount] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);
  
  // Kart bilgileri
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [cvc, setCvc] = useState('');
  const [saveCard, setSaveCard] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.id) {
      loadWalletData();
    }
  }, [user?.id]); // Sadece user ID değiştiğinde yükle

  const loadWalletData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Get user document to check/initialize wallet balance
      const userService = await import('@/services/userService').then(m => m.default);
      const userDoc = await userService.getUserById(user.id);
      
      if (userDoc) {
        // If walletBalance doesn't exist, initialize it
        if (typeof (userDoc as any).walletBalance === 'undefined') {
          const { doc: docRef, updateDoc } = await import('firebase/firestore');
          await updateDoc(docRef(db, 'users', user.id), {
            walletBalance: 0
          });
          setBalance(0);
        } else {
          const balance = (userDoc as any).walletBalance || 0;
          setBalance(balance);
        }
      } else {
        setBalance(0);
      }

      // Get transactions
      const txRef = collection(db, 'wallet_transactions');
      const q = query(
        txRef,
        where('userId', '==', user.id),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      const txs = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
        } as WalletTransaction;
      });

      setTransactions(txs);
    } catch (error) {
      console.error('❌ Load wallet error:', error);
      // Set default balance on error
      setBalance(0);
    } finally {
      setLoading(false);
    }
  };

  const handlePackageSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount('');
    setShowDepositModal(true);
  };

  const handleCustomAmount = () => {
    const amount = parseFloat(customAmount);
    if (amount && amount >= 10 && amount <= 10000) {
      setSelectedAmount(amount);
      setShowDepositModal(true);
    } else {
      showToast.error('Geçersiz tutar', 'Lütfen 10-10,000 TL arası bir tutar girin');
    }
  };

  const handleDeposit = async () => {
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

    setProcessingPayment(true);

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

      // Process payment with iyzico
      const result = await iyzicoService.createPayment({
        orderId: `wallet_${Date.now()}`,
        orderNumber: `WALLET-${Date.now()}`,
        amount: selectedAmount,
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
          id: `wallet_${Date.now()}`,
          name: 'Cüzdan Bakiye Yükleme',
          category: 'Bakiye',
          price: selectedAmount,
        }],
      });

      if (result.success) {
        // Update wallet balance
        const newBalance = balance + selectedAmount;
        await updateDoc(doc(db, 'users', user!.id), {
          walletBalance: newBalance,
        });

        // Create transaction record
        const txId = `tx_${Date.now()}`;
        await setDoc(doc(db, 'wallet_transactions', txId), {
          id: txId,
          userId: user!.id,
          type: 'deposit',
          amount: selectedAmount,
          description: `Bakiye Yükleme - ₺${selectedAmount}`,
          status: 'completed',
          createdAt: Timestamp.now(),
        });

        showToast.success('Bakiye yüklendi!', `₺${selectedAmount} başarıyla eklendi`);
        setShowDepositModal(false);
        setSelectedAmount(0);
        setCardNumber('');
        setCardHolder('');
        setExpiryMonth('');
        setExpiryYear('');
        setCvc('');
        await loadWalletData();
      } else {
        setError(result.error || 'Ödeme başarısız');
      }
    } catch (err) {
      console.error('❌ Deposit error:', err);
      setError('Ödeme işlemi sırasında bir hata oluştu');
    } finally {
      setProcessingPayment(false);
    }
  };

  const formatCardNumberInput = (value: string) => {
    const formatted = iyzicoService.formatCardNumber(value);
    setCardNumber(formatted);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
        return <ArrowDownRight className="w-5 h-5 text-emerald-400" />;
      case 'payment':
        return <ArrowUpRight className="w-5 h-5 text-pink-400" />;
      case 'refund':
        return <ArrowDownRight className="w-5 h-5 text-blue-400" />;
      default:
        return <CreditCard className="w-5 h-5 text-slate-400" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="space-y-6 p-4 md:p-6 max-w-6xl mx-auto">
        {/* Balance Card - Minimal Professional Design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-2xl p-8 md:p-10 shadow-sm border border-slate-200 dark:border-slate-700"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center">
                <Wallet className="w-7 h-7 text-slate-700 dark:text-slate-300" />
              </div>
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-medium mb-1">Cüzdan Bakiyesi</p>
                <p className="text-xs text-slate-500">Kullanılabilir Bakiye</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Güvenli</span>
            </div>
          </div>

          <div className="mb-8">
            <p className="text-5xl md:text-6xl font-bold text-slate-900 dark:text-white mb-4">₺{balance.toFixed(2)}</p>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <TrendingUp className="w-4 h-4" />
              <span>Son 30 günde {transactions.filter(t => t.type === 'deposit').length} yükleme yapıldı</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-5 border border-slate-200 dark:border-slate-600">
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 font-medium">Toplam Yükleme</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                ₺{transactions
                  .filter(t => t.type === 'deposit' && t.status === 'completed')
                  .reduce((sum, t) => sum + t.amount, 0)
                  .toFixed(2)}
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-5 border border-slate-200 dark:border-slate-600">
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 font-medium">Toplam Harcama</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                ₺{transactions
                  .filter(t => t.type === 'payment' && t.status === 'completed')
                  .reduce((sum, t) => sum + t.amount, 0)
                  .toFixed(2)}
              </p>
            </div>
          </div>
        </motion.div>

      {/* Popular Packages - Minimal Professional Cards */}
      <div>
        <div className="mb-6">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">
            Popüler Paketler
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">Hızlı bakiye yükleme seçenekleri</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {POPULAR_PACKAGES.map((pkg, index) => (
            <motion.button
              key={pkg.amount}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handlePackageSelect(pkg.amount)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`bg-white dark:bg-slate-800 rounded-xl p-6 text-left transition-all shadow-sm hover:shadow-md border-2 ${
                pkg.popular 
                  ? 'border-emerald-500 dark:border-emerald-400' 
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {pkg.popular && (
                <div className="mb-3">
                  <span className="px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded">
                    ⭐ EN POPÜLER
                  </span>
                </div>
              )}

              <div className="mb-4">
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center mb-3">
                  <pkg.icon className="w-6 h-6 text-slate-700 dark:text-slate-300" />
                </div>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{pkg.label}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Custom Amount - Minimal Professional */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center">
            <Plus className="w-6 h-6 text-slate-700 dark:text-slate-300" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Özel Tutar
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">İstediğiniz miktarı girin</p>
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <input
              type="number"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder="Tutar girin (₺10 - ₺10,000)"
              min="10"
              max="10000"
              className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white text-lg font-semibold shadow-sm placeholder:text-slate-400 transition-all"
            />
          </div>
          <button
            onClick={handleCustomAmount}
            disabled={!customAmount || parseFloat(customAmount) < 10}
            className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-lg hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Yükle
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          Minimum ₺10, Maksimum ₺10,000
        </p>
      </div>

      {/* Transaction History - Minimal Professional */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center">
              <History className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                İşlem Geçmişi
              </h3>
              <p className="text-xs text-slate-500">Son işlemleriniz</p>
            </div>
          </div>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-8 h-8 text-slate-400 dark:text-slate-500" />
            </div>
            <p className="text-slate-600 dark:text-slate-400 font-medium">Henüz işlem yok</p>
            <p className="text-sm text-slate-500 mt-1">İlk bakiye yüklemenizi yapın</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {transactions.slice(0, 10).map((tx, index) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-5 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-100 dark:bg-slate-700 rounded-xl">
                      {getTransactionIcon(tx.type)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white mb-1">
                        {tx.description}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {formatDate(tx.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xl font-bold ${
                      tx.type === 'deposit' || tx.type === 'refund'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {tx.type === 'deposit' || tx.type === 'refund' ? '+' : '-'}₺{tx.amount.toFixed(2)}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Deposit Modal */}
      <AnimatePresence>
        {showDepositModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setShowDepositModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-pink-100/50">
                {/* Header - Minimal Professional */}
                <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Bakiye Yükle</h2>
                    <button
                      onClick={() => setShowDepositModal(false)}
                      className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors"
                    >
                      <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                    </button>
                  </div>
                  <div className="text-center bg-slate-50 dark:bg-slate-700 rounded-2xl p-6 border border-slate-200 dark:border-slate-600">
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2 font-medium">Yüklenecek Tutar</p>
                    <p className="text-5xl font-bold text-slate-900 dark:text-white">₺{selectedAmount.toFixed(2)}</p>
                  </div>
                </div>

                {/* Form - Minimal Professional Inputs */}
                <div className="p-6 space-y-5">
                  {/* Card Number */}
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
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-mono text-lg"
                    />
                  </div>

                  {/* Card Holder */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Kart Sahibi
                    </label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                      placeholder="AD SOYAD"
                      className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white uppercase"
                    />
                  </div>

                  {/* Expiry and CVC */}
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
                        className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white text-center font-semibold"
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
                        className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white text-center font-semibold"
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
                        className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white text-center font-semibold"
                      />
                    </div>
                  </div>

                  {/* Save Card */}
                  <label className="flex items-center gap-3 cursor-pointer p-4 bg-slate-50 dark:bg-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-600 transition-all border border-slate-200 dark:border-slate-600">
                    <input
                      type="checkbox"
                      checked={saveCard}
                      onChange={(e) => setSaveCard(e.target.checked)}
                      className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 border-slate-300"
                    />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Kartımı kaydet (güvenli)
                    </span>
                  </label>

                  {/* Error */}
                  {error && (
                    <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      <span className="font-medium">{error}</span>
                    </div>
                  )}

                  {/* Security Info */}
                  <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl text-sm text-emerald-700 dark:text-emerald-400">
                    <Lock className="w-5 h-5 flex-shrink-0" />
                    <span className="font-medium">iyzico ile güvenli ödeme - 256-bit SSL şifreleme</span>
                  </div>

                  {/* Pay Button - Minimal Professional */}
                  <button
                    onClick={handleDeposit}
                    disabled={processingPayment}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-5 rounded-xl font-bold text-lg hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {processingPayment ? (
                      <>
                        <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                        İşleniyor...
                      </>
                    ) : (
                      <>
                        <Check className="w-6 h-6" />
                        ₺{selectedAmount.toFixed(2)} Yükle
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
