import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Store, 
  Bike, 
  Check, 
  Upload, 
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  FileText,
  Shield,
  Camera
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { showToast } from '@/components/common/ToastProvider';
import { TERMS_OF_SERVICE } from './TermsOfService';
import { cn } from '@/lib/utils';

interface OnboardingData {
  role: 'flowerist' | 'courier' | null;
  businessName?: string;
  fullName?: string;
  tcNo: string;
  phone: string;
  address: string;
  taxNumber?: string;
  idCardFront: File | null;
  idCardBack: File | null;
  termsAccepted: boolean;
}

interface Props {
  onComplete: (data: OnboardingData) => void;
  onCancel: () => void;
}

export function OnboardingFlow({ onComplete, onCancel }: Props) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    role: null,
    tcNo: '',
    phone: '',
    address: '',
    idCardFront: null,
    idCardBack: null,
    termsAccepted: false,
  });

  const [idFrontPreview, setIdFrontPreview] = useState<string | null>(null);
  const [idBackPreview, setIdBackPreview] = useState<string | null>(null);
  const [showTerms, setShowTerms] = useState(false);

  const validateTCNo = (tc: string): boolean => {
    if (tc.length !== 11) return false;
    if (tc[0] === '0') return false;
    
    const digits = tc.split('').map(Number);
    const sum1 = (digits[0] + digits[2] + digits[4] + digits[6] + digits[8]) * 7;
    const sum2 = digits[1] + digits[3] + digits[5] + digits[7];
    const check1 = (sum1 - sum2) % 10;
    
    if (check1 !== digits[9]) return false;
    
    const sum3 = digits.slice(0, 10).reduce((a, b) => a + b, 0);
    const check2 = sum3 % 10;
    
    return check2 === digits[10];
  };

  const handleFileUpload = (type: 'front' | 'back', file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast.error('Lütfen geçerli bir resim dosyası seçin');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast.error('Dosya boyutu 5MB\'dan küçük olmalıdır');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'front') {
        setIdFrontPreview(reader.result as string);
        setData({ ...data, idCardFront: file });
      } else {
        setIdBackPreview(reader.result as string);
        setData({ ...data, idCardBack: file });
      }
    };
    reader.readAsDataURL(file);
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return data.role !== null;
      case 2:
        if (data.role === 'flowerist') {
          return data.businessName && data.businessName.length >= 3;
        } else {
          return data.fullName && data.fullName.length >= 3;
        }
      case 3:
        return (
          validateTCNo(data.tcNo) &&
          data.phone.length === 11 &&
          data.address.length >= 10
        );
      case 4:
        return data.idCardFront !== null && data.idCardBack !== null;
      case 5:
        return data.termsAccepted;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (!canProceed()) {
      showToast.error('Lütfen tüm alanları doldurun');
      return;
    }
    if (step < 5) {
      setStep(step + 1);
    } else {
      onComplete(data);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      onCancel();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Hesap Oluşturma</h2>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <div
                  key={s}
                  className={cn(
                    'w-2 h-2 rounded-full transition-all',
                    s === step ? 'w-8 bg-[#2d5a27]' : s < step ? 'bg-[#2d5a27]' : 'bg-gray-200'
                  )}
                />
              ))}
            </div>
          </div>
          <p className="text-gray-600">Adım {step} / 5</p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h3 className="text-xl font-semibold mb-4">Rol Seçimi</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setData({ ...data, role: 'flowerist' })}
                    className={cn(
                      'p-6 rounded-xl border-2 transition-all',
                      data.role === 'flowerist'
                        ? 'border-[#2d5a27] bg-[#2d5a27]/10'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <Store className="w-12 h-12 mx-auto mb-3 text-[#2d5a27]" />
                    <h4 className="font-semibold text-lg">Çiçekçi</h4>
                    <p className="text-sm text-gray-600 mt-1">Sipariş alın ve teslimat organize edin</p>
                  </button>
                  <button
                    onClick={() => setData({ ...data, role: 'courier' })}
                    className={cn(
                      'p-6 rounded-xl border-2 transition-all',
                      data.role === 'courier'
                        ? 'border-[#2d5a27] bg-[#2d5a27]/10'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <Bike className="w-12 h-12 mx-auto mb-3 text-[#2d5a27]" />
                    <h4 className="font-semibold text-lg">Kurye</h4>
                    <p className="text-sm text-gray-600 mt-1">Teslimat yapın ve kazanın</p>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h3 className="text-xl font-semibold mb-4">
                  {data.role === 'flowerist' ? 'İşletme Bilgileri' : 'Kişisel Bilgiler'}
                </h3>
                {data.role === 'flowerist' ? (
                  <div>
                    <label className="block text-sm font-medium mb-2">İşletme Adı</label>
                    <Input
                      value={data.businessName || ''}
                      onChange={(e) => setData({ ...data, businessName: e.target.value })}
                      placeholder="Örn: Gül Bahçesi Çiçekçilik"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium mb-2">Ad Soyad</label>
                    <Input
                      value={data.fullName || ''}
                      onChange={(e) => setData({ ...data, fullName: e.target.value })}
                      placeholder="Örn: Ahmet Yılmaz"
                    />
                  </div>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h3 className="text-xl font-semibold mb-4">İletişim Bilgileri</h3>
                <div>
                  <label className="block text-sm font-medium mb-2">TC Kimlik No</label>
                  <Input
                    value={data.tcNo}
                    onChange={(e) => setData({ ...data, tcNo: e.target.value.replace(/\D/g, '').slice(0, 11) })}
                    placeholder="12345678901"
                    maxLength={11}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Telefon</label>
                  <Input
                    value={data.phone}
                    onChange={(e) => setData({ ...data, phone: e.target.value.replace(/\D/g, '').slice(0, 11) })}
                    placeholder="05321234567"
                    maxLength={11}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Adres</label>
                  <Textarea
                    value={data.address}
                    onChange={(e) => setData({ ...data, address: e.target.value })}
                    placeholder="Tam adresinizi girin"
                    rows={3}
                  />
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h3 className="text-xl font-semibold mb-4">Kimlik Belgesi</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <p className="text-sm text-blue-800">
                      Kimlik kartınızın ön ve arka yüzünü yükleyin. Tüm bilgiler net ve okunabilir olmalıdır.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Ön Yüz</label>
                    <label className="block cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleFileUpload('front', e.target.files[0])}
                      />
                      <div className={cn(
                        'border-2 border-dashed rounded-lg p-4 text-center transition-colors',
                        idFrontPreview ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-gray-400'
                      )}>
                        {idFrontPreview ? (
                          <img src={idFrontPreview} alt="ID Front" className="w-full h-32 object-cover rounded" />
                        ) : (
                          <>
                            <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                            <p className="text-sm text-gray-600">Yükle</p>
                          </>
                        )}
                      </div>
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Arka Yüz</label>
                    <label className="block cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => e.target.files?.[0] && handleFileUpload('back', e.target.files[0])}
                      />
                      <div className={cn(
                        'border-2 border-dashed rounded-lg p-4 text-center transition-colors',
                        idBackPreview ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-gray-400'
                      )}>
                        {idBackPreview ? (
                          <img src={idBackPreview} alt="ID Back" className="w-full h-32 object-cover rounded" />
                        ) : (
                          <>
                            <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                            <p className="text-sm text-gray-600">Yükle</p>
                          </>
                        )}
                      </div>
                    </label>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h3 className="text-xl font-semibold mb-4">Kullanım Koşulları</h3>
                <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                  <pre className="text-xs whitespace-pre-wrap font-sans">{TERMS_OF_SERVICE}</pre>
                </div>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.termsAccepted}
                    onChange={(e) => setData({ ...data, termsAccepted: e.target.checked })}
                    className="mt-1"
                  />
                  <span className="text-sm">
                    Kullanım koşullarını okudum ve kabul ediyorum
                  </span>
                </label>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex justify-between">
          <Button
            onClick={handleBack}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            {step === 1 ? 'İptal' : 'Geri'}
          </Button>
          <Button
            onClick={handleNext}
            disabled={!canProceed()}
            className="flex items-center gap-2 bg-[#2d5a27] hover:bg-[#234520]"
          >
            {step === 5 ? 'Tamamla' : 'Devam'}
            {step < 5 && <ChevronRight className="w-4 h-4" />}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}