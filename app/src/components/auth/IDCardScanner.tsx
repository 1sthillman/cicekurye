import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, CheckCircle2, AlertCircle, Loader2, Shield } from 'lucide-react';
import { showToast } from '@/components/common/ToastProvider';
import { cn } from '@/lib/utils';
import { IDCardValidationService } from '@/services/idCardValidationService';

interface IDCardScannerProps {
  side: 'front' | 'back';
  onCapture: (file: File) => void;
  value: File | null;
  error?: string;
  expectedTcNo?: string;
}

export function IDCardScanner({ side, onCapture, value, error }: IDCardScannerProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [validationProgress, setValidationProgress] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Dosya tipi kontrolü
    if (!file.type.startsWith('image/')) {
      showToast.error('Geçersiz dosya', 'Sadece resim dosyaları yükleyebilirsiniz');
      return;
    }

    setIsValidating(true);
    setValidationProgress('Görsel sıkıştırılıyor...');

    try {
      // Aggressive compression for ID cards
      const imageCompression = (await import('browser-image-compression')).default;
      const compressionOptions = {
        maxSizeMB: 0.8, // 800KB max
        maxWidthOrHeight: 1600, // Good resolution for ID cards
        useWebWorker: true,
        fileType: 'image/jpeg',
        initialQuality: 0.85,
      };

      const compressedFile = await imageCompression(file, compressionOptions);
      
      setValidationProgress('Kimlik kartı kontrol ediliyor...');

      // Basit validasyon - sadece dosya kontrolü (OCR YOK)
      const validationResult = await IDCardValidationService.validateIDCard(
        compressedFile,
        side,
        undefined,
        {
          onProgress: (message) => setValidationProgress(message)
        }
      );

      if (validationResult.isValid) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreview(reader.result as string);
          onCapture(compressedFile);
          showToast.success('Kimlik kartı yüklendi', `Orijinal: ${(file.size / 1024 / 1024).toFixed(2)} MB → Sıkıştırılmış: ${(compressedFile.size / 1024).toFixed(0)} KB`);
        };
        reader.readAsDataURL(compressedFile);
      } else {
        const errorMsg = validationResult.errors.join(', ');
        showToast.error('Yükleme başarısız', errorMsg);
      }
    } catch (error) {
      console.error('File upload error:', error);
      showToast.error('Hata', 'Dosya yüklenirken bir hata oluştu');
    } finally {
      setIsValidating(false);
      setValidationProgress('');
    }
  };

  const removePhoto = () => {
    setPreview(null);
    onCapture(null as any);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-300">
          Kimlik Kartı {side === 'front' ? 'Ön Yüz' : 'Arka Yüz'} *
        </label>
        {preview && (
          <button
            onClick={removePhoto}
            className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            Kaldır
          </button>
        )}
      </div>

      {preview ? (
        // Preview - Yüklenen görsel
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative rounded-xl overflow-hidden border-2 border-emerald-500"
        >
          <img src={preview} alt={`ID ${side}`} className="w-full h-48 object-cover" />
          <div className="absolute top-2 right-2 bg-emerald-500 text-white px-2 py-1 rounded-lg flex items-center gap-1 text-xs">
            <CheckCircle2 className="w-3 h-3" />
            Yüklendi
          </div>
        </motion.div>
      ) : (
        // Dosya Yükleme - SADECE BU
        <div className="space-y-2">
          {isValidating ? (
            // Yükleniyor durumu
            <div className="w-full p-8 rounded-xl border-2 border-emerald-500 bg-emerald-500/10 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-12 h-12 animate-spin text-emerald-400" />
              <div className="text-center">
                <p className="font-medium text-slate-300 mb-1">Yükleniyor</p>
                <p className="text-xs text-slate-400">{validationProgress}</p>
              </div>
            </div>
          ) : (
            // Dosya seçme butonu
            <button
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                'w-full p-6 rounded-xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-3',
                error 
                  ? 'border-red-500 bg-red-500/10 hover:bg-red-500/20' 
                  : 'border-slate-700 bg-slate-800/50 hover:border-emerald-500 hover:bg-emerald-500/10'
              )}
            >
              <Upload className={cn('w-12 h-12', error ? 'text-red-400' : 'text-slate-400')} />
              <div className="text-center">
                <p className={cn('font-medium text-lg mb-1', error ? 'text-red-400' : 'text-slate-300')}>
                  Dosyadan Yükle
                </p>
                <p className="text-sm text-slate-500">
                  Galeriden seç veya fotoğraf çek
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Max 10MB • JPG, PNG
                </p>
              </div>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl"
        >
          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-400">{error}</p>
        </motion.div>
      )}

      <div className="space-y-2">
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3">
          <div className="flex gap-2">
            <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300">
              <p className="font-medium mb-1">
                {side === 'front' ? 'Ön Yüz İpuçları:' : 'Arka Yüz İpuçları:'}
              </p>
              <ul className="list-disc list-inside space-y-0.5 text-slate-400">
                {side === 'front' ? (
                  <>
                    <li>TC Kimlik No net görünmeli</li>
                    <li>Fotoğraf ve ad soyad okunabilir olmalı</li>
                    <li>Doğum tarihi görünmeli</li>
                  </>
                ) : (
                  <>
                    <li>MRZ (3 satır kod) net görünmeli</li>
                    <li>Anne ve baba adı okunabilir olmalı</li>
                    <li>Veren makam bilgisi görünmeli</li>
                  </>
                )}
                <li>Kimlik kartınızın tamamı görünmeli</li>
                <li>Parlama veya gölge olmamalı</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
          <div className="flex gap-2">
            <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-300">
              <p className="font-medium mb-1">Güvenlik:</p>
              <p className="text-emerald-400">
                Kimlik bilgileriniz güvenli bir şekilde saklanır ve sadece doğrulama amacıyla kullanılır.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
