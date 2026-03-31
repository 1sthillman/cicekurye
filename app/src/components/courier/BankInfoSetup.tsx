import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, CreditCard, AlertCircle, Check, Search } from 'lucide-react';
import { TURKISH_BANKS, POPULAR_BANKS, validateIBAN, formatIBAN } from '@/constants/banks';
import { userService } from '@/services/userService';
import { useAuth } from '@/store';

interface BankInfoSetupProps {
  onComplete?: () => void;
  isModal?: boolean;
}

export function BankInfoSetup({ onComplete, isModal = false }: BankInfoSetupProps) {
  const { user } = useAuth();
  const [step, setStep] = useState<'info' | 'success'>('info');
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');
  
  // Form state
  const [accountHolderName, setAccountHolderName] = useState('');
  const [iban, setIban] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [customBankName, setCustomBankName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Load existing bank info
  useEffect(() => {
    const loadBankInfo = async () => {
      if (!user?.id) return;
      
      try {
        const userData = await userService.getUser(user.id);
        if (userData && (userData as any).bankInfo) {
          const bankInfo = (userData as any).bankInfo;
          setAccountHolderName(bankInfo.accountHolderName || '');
          setIban(formatIBAN(bankInfo.iban || ''));
          setSelectedBank(bankInfo.bankCode || '');
          if (bankInfo.bankCode === '9999') {
            setCustomBankName(bankInfo.bankName || '');
          }
        }
      } catch (err) {
        console.error('❌ Load bank info error:', err);
      } finally {
        setLoadingData(false);
      }
    };

    loadBankInfo();
  }, [user?.id]);

  // Filtered banks
  const filteredBanks = TURKISH_BANKS.filter(bank =>
    bank.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Popular banks first, then others
  const sortedBanks = [
    ...filteredBanks.filter(b => POPULAR_BANKS.includes(b.code)),
    ...filteredBanks.filter(b => !POPULAR_BANKS.includes(b.code)),
  ];

  const handleIBANChange = (value: string) => {
    const formatted = formatIBAN(value);
    setIban(formatted);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!accountHolderName.trim()) {
      setError('Hesap sahibi adı gerekli');
      return;
    }

    if (!validateIBAN(iban)) {
      setError('Geçersiz IBAN numarası');
      return;
    }

    if (!selectedBank) {
      setError('Lütfen banka seçin');
      return;
    }

    if (selectedBank === '9999' && !customBankName.trim()) {
      setError('Lütfen banka adını yazın');
      return;
    }

    setLoading(true);

    try {
      const bankName = selectedBank === '9999' 
        ? customBankName 
        : TURKISH_BANKS.find(b => b.code === selectedBank)?.name || '';

      await userService.updateUser(user!.id, {
        bankInfo: {
          accountHolderName: accountHolderName.trim(),
          iban: iban.replace(/\s/g, ''),
          bankName,
          bankCode: selectedBank,
        },
      } as any);

      setStep('success');
      
      setTimeout(() => {
        onComplete?.();
      }, 2000);
    } catch (err) {
      console.error('❌ Bank info update error:', err);
      setError('Banka bilgileri kaydedilemedi');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="text-center py-12">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <Check className="w-10 h-10 text-white" />
        </motion.div>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Banka Bilgileri Kaydedildi!
        </h3>
        <p className="text-slate-600 dark:text-slate-400">
          Kazançlarınız bu hesaba gönderilecek
        </p>
      </div>
    );
  }

  return (
    <div className={isModal ? '' : 'max-w-2xl mx-auto'}>
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Banka Bilgileriniz
        </h2>
        <p className="text-slate-600 dark:text-slate-400">
          Kazançlarınızı almak için banka bilgilerinizi girin
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Account Holder Name */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Hesap Sahibi Adı Soyadı
          </label>
          <input
            type="text"
            value={accountHolderName}
            onChange={(e) => setAccountHolderName(e.target.value.toUpperCase())}
            placeholder="AHMET YILMAZ"
            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white uppercase"
            required
          />
          <p className="text-xs text-slate-500 mt-1">
            Kimliğinizdeki isim ile aynı olmalıdır
          </p>
        </div>

        {/* IBAN */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            IBAN Numarası
          </label>
          <div className="relative">
            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={iban}
              onChange={(e) => handleIBANChange(e.target.value)}
              placeholder="TR00 0000 0000 0000 0000 0000 00"
              maxLength={34}
              className="w-full pl-10 pr-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white font-mono"
              required
            />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            TR otomatik eklenir. Sadece rakamları girin.
          </p>
          {iban && !validateIBAN(iban) && (
            <p className="text-xs text-red-600 mt-1">
              Geçersiz IBAN formatı (TR + 24 hane gerekli)
            </p>
          )}
        </div>

        {/* Bank Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Banka Seçimi
          </label>
          
          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Banka ara..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
            />
          </div>

          {/* Bank List */}
          <div className="max-h-64 overflow-y-auto border border-slate-300 dark:border-slate-600 rounded-xl">
            {sortedBanks.map((bank, index) => (
              <button
                key={bank.code}
                type="button"
                onClick={() => {
                  setSelectedBank(bank.code);
                  if (bank.code !== '9999') {
                    setCustomBankName('');
                  }
                }}
                className={`w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${
                  selectedBank === bank.code
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-l-4 border-emerald-500'
                    : ''
                } ${index > 0 ? 'border-t border-slate-200 dark:border-slate-700' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {POPULAR_BANKS.includes(bank.code) && bank.code !== '9999' && (
                      <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs rounded-full">
                        Popüler
                      </span>
                    )}
                    <span className="text-slate-900 dark:text-white font-medium">
                      {bank.name}
                    </span>
                  </div>
                  {selectedBank === bank.code && (
                    <Check className="w-5 h-5 text-emerald-500" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Bank Name (if "Diğer" selected) */}
        {selectedBank === '9999' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Banka Adı
            </label>
            <input
              type="text"
              value={customBankName}
              onChange={(e) => setCustomBankName(e.target.value)}
              placeholder="Banka adını yazın"
              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
              required
            />
          </motion.div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Info */}
        <div className="flex items-start gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-blue-700 dark:text-blue-400 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium mb-1">Önemli Bilgiler:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>Hesap sahibi adı kimliğinizdeki ile aynı olmalıdır</li>
              <li>IBAN numarası doğru girilmelidir</li>
              <li>Ödemeler haftalık/aylık olarak yapılır</li>
              <li>Minimum ödeme tutarı ₺50'dir</li>
            </ul>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !validateIBAN(iban)}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Kaydediliyor...' : 'Kaydet ve Devam Et'}
        </button>
      </form>
    </div>
  );
}
