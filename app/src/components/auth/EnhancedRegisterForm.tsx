import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight, Loader2, Store, Bike, CheckCircle2, AlertCircle, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { IDCardScanner } from './IDCardScanner';
import { showToast } from '@/components/common/ToastProvider';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';
import { FLOWERIST_TERMS, COURIER_TERMS, PRIVACY_POLICY, KVKK_TEXT } from '@/constants/termsOfService';

interface EnhancedRegisterData {
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  shopName?: string;
  tcNo: string;
  idCardFront: File | null;
  idCardBack: File | null;
  termsAccepted: boolean;
  privacyAccepted: boolean;
  kvkkAccepted: boolean;
}

interface Props {
  onSubmit: (data: EnhancedRegisterData) => void;
  isLoading?: boolean;
  googleUser?: any;
  onGoogleLogin?: () => void;
}

export function EnhancedRegisterForm({ onSubmit, isLoading = false, googleUser, onGoogleLogin }: Props) {
  const [step, setStep] = useState(googleUser ? 1 : 1); // Google kullanıcısı varsa 1. adımdan başla
  const [formData, setFormData] = useState<EnhancedRegisterData>({
    role: googleUser?.selectedRole || null,
    name: googleUser?.displayName || '',
    email: googleUser?.email || '',
    phone: '',
    password: googleUser ? 'google-auth-no-password' : '',
    confirmPassword: googleUser ? 'google-auth-no-password' : '',
    shopName: '',
    tcNo: '',
    idCardFront: null,
    idCardBack: null,
    termsAccepted: false,
    privacyAccepted: false,
    kvkkAccepted: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof EnhancedRegisterData, string>>>({});
  const [showTerms, setShowTerms] = useState(false);

  // OCR event listener - TC Kimlik No otomatik doldur
  useEffect(() => {
    const handleOCR = (event: any) => {
      const { tcNo, name, surname } = event.detail;
      
      if (tcNo && !formData.tcNo) {
        setFormData(prev => ({ ...prev, tcNo }));
        showToast.success('TC Kimlik No okundu', tcNo);
      }
      
      // İsim soyisim de okunduysa ve boşsa doldur
      if (name && surname && !formData.name) {
        const fullName = `${name} ${surname}`;
        setFormData(prev => ({ ...prev, name: fullName }));
        showToast.success('İsim okundu', fullName);
      }
    };

    window.addEventListener('idCardOCR', handleOCR);
    return () => window.removeEventListener('idCardOCR', handleOCR);
  }, [formData.tcNo, formData.name]);

  const validateStep1 = () => {
    const newErrors: Partial<Record<keyof EnhancedRegisterData, string>> = {};
    
    if (!formData.role) newErrors.role = 'Rol seçimi zorunludur';
    if (!formData.name.trim()) newErrors.name = 'Ad soyad gereklidir';
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Geçerli e-posta gereklidir';
    }
    if (!formData.phone || !/^\+?[0-9]{10,12}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Geçerli telefon gereklidir';
    }
    if (formData.role === 'flowerist' && !formData.shopName?.trim()) {
      newErrors.shopName = 'Dükkan adı gereklidir';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Partial<Record<keyof EnhancedRegisterData, string>> = {};
    
    // Google kullanıcısı için şifre kontrolü yapma
    if (!googleUser) {
      if (!formData.password || formData.password.length < 6) {
        newErrors.password = 'Şifre en az 6 karakter olmalıdır';
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Şifreler eşleşmiyor';
      }
    }
    
    if (!formData.tcNo || !/^[1-9][0-9]{10}$/.test(formData.tcNo)) {
      newErrors.tcNo = 'Geçerli 11 haneli TC Kimlik No gereklidir';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors: Partial<Record<keyof EnhancedRegisterData, string>> = {};
    
    if (!formData.idCardFront) newErrors.idCardFront = 'Kimlik ön yüzü gereklidir';
    if (!formData.idCardBack) newErrors.idCardBack = 'Kimlik arka yüzü gereklidir';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep4 = () => {
    const newErrors: Partial<Record<keyof EnhancedRegisterData, string>> = {};
    
    if (!formData.termsAccepted) newErrors.termsAccepted = 'Kullanım şartlarını kabul etmelisiniz';
    if (!formData.privacyAccepted) newErrors.privacyAccepted = 'Gizlilik politikasını kabul etmelisiniz';
    if (!formData.kvkkAccepted) newErrors.kvkkAccepted = 'KVKK metnini kabul etmelisiniz';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    let isValid = false;
    if (step === 1) isValid = validateStep1();
    else if (step === 2) isValid = validateStep2();
    else if (step === 3) isValid = validateStep3();
    
    if (isValid) setStep(step + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep4()) {
      onSubmit(formData);
    }
  };

  const updateField = (field: keyof EnhancedRegisterData, value: any) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const handleFileUpload = (field: 'idCardFront' | 'idCardBack', file: File | null) => {
    if (file && file.size > 5 * 1024 * 1024) {
      setErrors({ ...errors, [field]: 'Dosya boyutu 5MB\'dan küçük olmalıdır' });
      return;
    }
    updateField(field, file);
  };

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex items-center justify-between mb-8">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center flex-1">
            <div className={cn(
              'w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all',
              step >= s ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'
            )}>
              {step > s ? <CheckCircle2 className="w-6 h-6" /> : s}
            </div>
            {s < 4 && (
              <div className={cn(
                'flex-1 h-1 mx-2 transition-all',
                step > s ? 'bg-emerald-500' : 'bg-slate-700'
              )} />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <h3 className="text-xl font-bold text-white mb-4">Temel Bilgiler</h3>
              
              {/* Role Selection */}
              <div>
                <Label className="text-sm font-medium text-slate-300">Hesap Türü *</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => updateField('role', 'flowerist')}
                    className={cn(
                      'p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2',
                      formData.role === 'flowerist'
                        ? 'border-pink-500 bg-pink-500/10'
                        : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'
                    )}
                  >
                    <Store className={cn('w-6 h-6', formData.role === 'flowerist' ? 'text-pink-400' : 'text-slate-500')} />
                    <span className={cn('text-sm font-medium', formData.role === 'flowerist' ? 'text-pink-400' : 'text-slate-400')}>
                      Çiçekçi
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField('role', 'courier')}
                    className={cn(
                      'p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2',
                      formData.role === 'courier'
                        ? 'border-emerald-500 bg-emerald-500/10'
                        : 'border-slate-700 hover:border-slate-600 bg-slate-800/50'
                    )}
                  >
                    <Bike className={cn('w-6 h-6', formData.role === 'courier' ? 'text-emerald-400' : 'text-slate-500')} />
                    <span className={cn('text-sm font-medium', formData.role === 'courier' ? 'text-emerald-400' : 'text-slate-400')}>
                      Kurye
                    </span>
                  </button>
                </div>
                {errors.role && <p className="text-xs text-red-400 mt-1">{errors.role}</p>}
              </div>

              {/* Name */}
              <div>
                <Label htmlFor="name" className="text-sm font-medium text-slate-300">
                  {formData.role === 'flowerist' ? 'Dükkan Sahibi Ad Soyad *' : 'Ad Soyad *'}
                </Label>
                <div className="relative mt-1.5 group">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <Input
                    id="name"
                    placeholder="Ahmet Yılmaz"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className={cn(
                      'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white',
                      errors.name && 'border-red-500'
                    )}
                  />
                </div>
                {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
              </div>

              {/* Shop Name (Flowerist only) */}
              {formData.role === 'flowerist' && (
                <div>
                  <Label htmlFor="shopName" className="text-sm font-medium text-slate-300">Dükkan Adı *</Label>
                  <div className="relative mt-1.5 group">
                    <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <Input
                      id="shopName"
                      placeholder="Gül Bahçesi"
                      value={formData.shopName}
                      onChange={(e) => updateField('shopName', e.target.value)}
                      className={cn(
                        'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white',
                        errors.shopName && 'border-red-500'
                      )}
                    />
                  </div>
                  {errors.shopName && <p className="text-xs text-red-400 mt-1">{errors.shopName}</p>}
                </div>
              )}

              {/* Email */}
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-slate-300">E-posta *</Label>
                <div className="relative mt-1.5 group">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="ornek@email.com"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className={cn(
                      'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white',
                      errors.email && 'border-red-500'
                    )}
                  />
                </div>
                {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
              </div>

              {/* Phone */}
              <div>
                <Label htmlFor="phone" className="text-sm font-medium text-slate-300">Telefon *</Label>
                <div className="relative mt-1.5 group">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+90 532 123 4567"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className={cn(
                      'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white',
                      errors.phone && 'border-red-500'
                    )}
                  />
                </div>
                {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
              </div>

              <Button
                type="button"
                onClick={handleNext}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600"
              >
                Devam Et <ArrowRight className="w-5 h-5 ml-2" />
              </Button>

              {/* Google Auth - Sadece Google kullanıcısı değilse göster */}
              {!googleUser && onGoogleLogin && (
                <>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-700" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-slate-900 px-2 text-slate-400">veya</span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    onClick={onGoogleLogin}
                    variant="outline"
                    className="w-full h-11 rounded-xl border-slate-700 hover:bg-slate-800/50"
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google ile Devam Et
                  </Button>
                </>
              )}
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
              <h3 className="text-xl font-bold text-white mb-4">Güvenlik ve Kimlik</h3>
              
              {/* TC Kimlik No */}
              <div>
                <Label htmlFor="tcNo" className="text-sm font-medium text-slate-300">T.C. Kimlik Numarası *</Label>
                <Input
                  id="tcNo"
                  type="text"
                  maxLength={11}
                  placeholder="12345678901"
                  value={formData.tcNo}
                  onChange={(e) => updateField('tcNo', e.target.value.replace(/\D/g, ''))}
                  className={cn(
                    'h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white',
                    errors.tcNo && 'border-red-500'
                  )}
                />
                {errors.tcNo && <p className="text-xs text-red-400 mt-1">{errors.tcNo}</p>}
                <p className="text-xs text-slate-400 mt-1">Yasal yükümlülükler için gereklidir</p>
              </div>

              {/* Password - Sadece Google kullanıcısı değilse göster */}
              {!googleUser && (
                <>
                  <div>
                    <Label htmlFor="password" className="text-sm font-medium text-slate-300">Şifre *</Label>
                    <div className="relative mt-1.5 group">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={formData.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    className={cn(
                      'pl-10 pr-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white',
                      errors.password && 'border-red-500'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <Label htmlFor="confirmPassword" className="text-sm font-medium text-slate-300">Şifre Tekrar *</Label>
                <div className="relative mt-1.5 group">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <Input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    className={cn(
                      'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white',
                      errors.confirmPassword && 'border-red-500'
                    )}
                  />
                </div>
                {errors.confirmPassword && <p className="text-xs text-red-400 mt-1">{errors.confirmPassword}</p>}
              </div>
                </>
              )}

              {googleUser && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                  <div className="flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-emerald-300">
                      <p className="font-medium">Google ile giriş yapıyorsunuz</p>
                      <p className="text-xs text-emerald-400 mt-1">Şifre belirlemenize gerek yok</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={() => setStep(1)}
                  variant="outline"
                  className="flex-1 h-11 rounded-xl"
                >
                  Geri
                </Button>
                <Button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 h-11 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600"
                >
                  Devam Et <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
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
              <h3 className="text-xl font-bold text-white mb-4">Kimlik Belgesi</h3>
              
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-300">
                    <p className="font-medium mb-1">Önemli Bilgi</p>
                    <p>Kimlik belgenizin ön ve arka yüzünü kamera ile tarayın veya yükleyin. Sistem otomatik olarak kimlik kartınızı doğrulayacaktır.</p>
                  </div>
                </div>
              </div>

              {/* ID Card Front Scanner */}
              <IDCardScanner
                side="front"
                value={formData.idCardFront}
                onCapture={(file) => updateField('idCardFront', file)}
                error={errors.idCardFront}
                expectedTcNo={formData.tcNo}
              />

              {/* ID Card Back Scanner */}
              <IDCardScanner
                side="back"
                value={formData.idCardBack}
                onCapture={(file) => updateField('idCardBack', file)}
                error={errors.idCardBack}
                expectedTcNo={formData.tcNo}
              />

              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={() => setStep(2)}
                  variant="outline"
                  className="flex-1 h-11 rounded-xl"
                >
                  Geri
                </Button>
                <Button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 h-11 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600"
                >
                  Devam Et <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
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
              <h3 className="text-xl font-bold text-white mb-4">Sözleşme ve Onay</h3>
              
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-300">
                    <p className="font-medium mb-1">Dikkat</p>
                    <p>Devam etmek için aşağıdaki sözleşmeleri okumanız ve onaylamanız gerekmektedir.</p>
                  </div>
                </div>
              </div>

              {/* Terms of Service */}
              <div className="space-y-3">
                <div className="bg-slate-800/50 rounded-xl p-4 max-h-64 overflow-y-auto border border-slate-700">
                  <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-emerald-400" />
                    Kullanım Sözleşmesi
                  </h4>
                  <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans">
                    {formData.role === 'flowerist' ? FLOWERIST_TERMS : COURIER_TERMS}
                  </pre>
                </div>
                
                <label className="flex items-start gap-3 cursor-pointer group">
                  <Checkbox
                    checked={formData.termsAccepted}
                    onCheckedChange={(checked) => updateField('termsAccepted', checked)}
                    className="mt-1"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                    Kullanım Sözleşmesini okudum, anladım ve kabul ediyorum *
                  </span>
                </label>
                {errors.termsAccepted && <p className="text-xs text-red-400">{errors.termsAccepted}</p>}
              </div>

              {/* Privacy Policy */}
              <div className="space-y-3">
                <div className="bg-slate-800/50 rounded-xl p-4 max-h-48 overflow-y-auto border border-slate-700">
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
                    checked={formData.privacyAccepted}
                    onCheckedChange={(checked) => updateField('privacyAccepted', checked)}
                    className="mt-1"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                    Gizlilik Politikasını okudum ve kabul ediyorum *
                  </span>
                </label>
                {errors.privacyAccepted && <p className="text-xs text-red-400">{errors.privacyAccepted}</p>}
              </div>

              {/* KVKK */}
              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <Checkbox
                    checked={formData.kvkkAccepted}
                    onCheckedChange={(checked) => updateField('kvkkAccepted', checked)}
                    className="mt-1"
                  />
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
                    Kişisel verilerimin 6698 sayılı KVKK kapsamında işlenmesini kabul ediyorum *
                  </span>
                </label>
                {errors.kvkkAccepted && <p className="text-xs text-red-400">{errors.kvkkAccepted}</p>}
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  type="button"
                  onClick={() => setStep(3)}
                  variant="outline"
                  className="flex-1 h-11 rounded-xl"
                >
                  Geri
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 h-11 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Hesap Oluştur <CheckCircle2 className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
