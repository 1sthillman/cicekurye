import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Shield, FileText, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IDCardScanner } from './IDCardScanner';
import { Checkbox } from '@/components/ui/checkbox';
import { FLOWERIST_TERMS, COURIER_TERMS, PRIVACY_POLICY, KVKK_TEXT } from '@/constants/termsOfService';
import { showToast } from '@/components/common/ToastProvider';
import { cn } from '@/lib/utils';

interface VerificationRequiredProps {
  user: any;
  onComplete: () => void;
}

export function VerificationRequired({ user, onComplete }: VerificationRequiredProps) {
  const [step, setStep] = useState<'id' | 'terms'>('id');
  const [idCardFront, setIdCardFront] = useState<File | null>(null);
  const [idCardBack, setIdCardBack] = useState<File | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  const needsIdCard = !user.idCardFront || !user.idCardBack;
  const needsTerms = !user.termsAcceptedAt;

  const handleIdSubmit = async () => {
    if (!idCardFront || !idCardBack) {
      showToast.error('Lütfen kimlik kartınızın her iki yüzünü de yükleyin');
      return;
    }

    setLoading(true);
    try {
      const { default: userService } = await import('@/services/userService');
      const imageCompression = (await import('browser-image-compression')).default;
      
      // Compress images before converting to base64
      const compressionOptions = {
        maxSizeMB: 0.8, // 800KB max
        maxWidthOrHeight: 1600, // Higher resolution for ID cards
        useWebWorker: true,
        fileType: 'image/jpeg',
        initialQuality: 0.85,
      };

      showToast.success('Görseller sıkıştırılıyor...', 'Lütfen bekleyin');
      
      const compressedFront = await imageCompression(idCardFront, compressionOptions);
      const compressedBack = await imageCompression(idCardBack, compressionOptions);
      
      // Convert to base64
      const frontBase64 = await fileToBase64(compressedFront);
      const backBase64 = await fileToBase64(compressedBack);

      await userService.updateUser(user.id, {
        idCardFront: frontBase64,
        idCardBack: backBase64,
      });

      const totalOriginal = (idCardFront.size + idCardBack.size) / 1024 / 1024;
      const totalCompressed = (compressedFront.size + compressedBack.size) / 1024;
      showToast.success('Kimlik kartınız başarıyla yüklendi', `Orijinal: ${totalOriginal.toFixed(2)} MB → Sıkıştırılmış: ${totalCompressed.toFixed(0)} KB`);
      
      if (needsTerms) {
        setStep('terms');
      } else {
        onComplete();
      }
    } catch (error) {
      console.error('Error uploading ID:', error);
      showToast.error('Kimlik kartı yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleTermsSubmit = async () => {
    if (!termsAccepted || !privacyAccepted || !kvkkAccepted) {
      showToast.error('Lütfen tüm sözleşmeleri kabul edin');
      return;
    }

    setLoading(true);
    try {
      const { default: userService } = await import('@/services/userService');

      await userService.updateUser(user.id, {
        termsAcceptedAt: new Date(),
        privacyAcceptedAt: new Date(),
        kvkkAcceptedAt: new Date(),
      });

      showToast.success('Sözleşmeler kabul edildi');
      onComplete();
    } catch (error) {
      console.error('Error accepting terms:', error);
      showToast.error('Sözleşmeler kabul edilirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  // Eğer sadece sözleşme eksikse direkt sözleşme adımına geç
  if (!needsIdCard && needsTerms && step === 'id') {
    setStep('terms');
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-700"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-700 bg-gradient-to-r from-red-500/10 to-orange-500/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Doğrulama Gerekli</h2>
              <p className="text-sm text-slate-400">
                Devam etmek için lütfen aşağıdaki adımları tamamlayın
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'id' && needsIdCard && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                <div className="flex gap-3">
                  <Shield className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-300">
                    <p className="font-medium mb-1">Kimlik Doğrulama</p>
                    <p>Güvenliğiniz için kimlik kartınızın ön ve arka yüzünü yüklemeniz gerekmektedir.</p>
                  </div>
                </div>
              </div>

              <IDCardScanner
                side="front"
                value={idCardFront}
                onCapture={setIdCardFront}
                expectedTcNo={user.tcNo}
              />

              <IDCardScanner
                side="back"
                value={idCardBack}
                onCapture={setIdCardBack}
                expectedTcNo={user.tcNo}
              />

              <Button
                onClick={handleIdSubmit}
                disabled={!idCardFront || !idCardBack || loading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700"
              >
                {loading ? 'Yükleniyor...' : 'Devam Et'}
              </Button>
            </motion.div>
          )}

          {step === 'terms' && needsTerms && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                <div className="flex gap-3">
                  <FileText className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-300">
                    <p className="font-medium mb-1">Sözleşme Onayı</p>
                    <p>Platformu kullanmaya devam etmek için sözleşmeleri okumanız ve onaylamanız gerekmektedir.</p>
                  </div>
                </div>
              </div>

              {/* Terms of Service */}
              <div className="space-y-3">
                <div className="bg-slate-900/50 rounded-xl p-4 max-h-64 overflow-y-auto border border-slate-700">
                  <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-emerald-400" />
                    Kullanım Sözleşmesi
                  </h4>
                  <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans">
                    {user.role === 'flowerist' ? FLOWERIST_TERMS : COURIER_TERMS}
                  </pre>
                </div>
                
                <label className="flex items-start gap-3 cursor-pointer group">
                  <Checkbox
                    checked={termsAccepted}
                    onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
                    className="mt-1"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                    Kullanım Sözleşmesini okudum, anladım ve kabul ediyorum
                  </span>
                </label>
              </div>

              {/* Privacy Policy */}
              <div className="space-y-3">
                <div className="bg-slate-900/50 rounded-xl p-4 max-h-48 overflow-y-auto border border-slate-700">
                  <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-400" />
                    Gizlilik Politikası
                  </h4>
                  <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans">
                    {PRIVACY_POLICY}
                  </pre>
                </div>
                
                <label className="flex items-start gap-3 cursor-pointer group">
                  <Checkbox
                    checked={privacyAccepted}
                    onCheckedChange={(checked) => setPrivacyAccepted(checked as boolean)}
                    className="mt-1"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                    Gizlilik Politikasını okudum ve kabul ediyorum
                  </span>
                </label>
              </div>

              {/* KVKK */}
              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <Checkbox
                    checked={kvkkAccepted}
                    onCheckedChange={(checked) => setKvkkAccepted(checked as boolean)}
                    className="mt-1"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                    Kişisel verilerimin 6698 sayılı KVKK kapsamında işlenmesini kabul ediyorum
                  </span>
                </label>
              </div>

              <Button
                onClick={handleTermsSubmit}
                disabled={!termsAccepted || !privacyAccepted || !kvkkAccepted || loading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700"
              >
                {loading ? 'Kaydediliyor...' : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Onayla ve Devam Et
                  </>
                )}
              </Button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
