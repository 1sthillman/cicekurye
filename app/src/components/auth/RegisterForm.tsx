import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight, Loader2, Store, Bike } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

interface RegisterFormProps {
  onSubmit: (data: RegisterData) => void;
  isLoading?: boolean;
}

export interface RegisterData {
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  shopName?: string;
  vehicleType?: 'motorcycle' | 'bicycle' | 'car';
}

export function RegisterForm({ onSubmit, isLoading = false }: RegisterFormProps) {
  const [formData, setFormData] = useState<RegisterData>({
    role: null,
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    shopName: '',
    vehicleType: 'motorcycle',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterData, string>>>({});

  const validate = () => {
    const newErrors: Partial<Record<keyof RegisterData, string>> = {};
    
    if (!formData.role) {
      newErrors.role = 'Lutfen bir rol secin';
    }
    
    if (!formData.name.trim()) {
      newErrors.name = 'Ad soyad gereklidir';
    }
    
    if (!formData.email) {
      newErrors.email = 'E-posta adresi gereklidir';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Gecerli bir e-posta adresi girin';
    }
    
    if (!formData.phone) {
      newErrors.phone = 'Telefon numarasi gereklidir';
    } else if (!/^\+?[0-9]{10,12}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Gecerli bir telefon numarasi girin';
    }
    
    if (!formData.password) {
      newErrors.password = 'Sifre gereklidir';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Sifre en az 6 karakter olmalidir';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Sifreler eslesmiyor';
    }
    
    if (formData.role === 'flowerist' && !formData.shopName?.trim()) {
      newErrors.shopName = 'Dukkan adi gereklidir';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const updateField = (field: keyof RegisterData, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Role Selection */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Label className="text-sm font-medium text-slate-300">
          Kayit Turu *
        </Label>
        <div className="grid grid-cols-2 gap-3 mt-1.5">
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
              Cicekci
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
        <AnimatePresence>
          {errors.role && (
            <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-xs text-red-400 mt-1">
              {errors.role}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Name */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Label htmlFor="name" className="text-sm font-medium text-slate-300">
          Ad Soyad
        </Label>
        <div className="relative mt-1.5 group">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
          <Input
            id="name"
            placeholder="Ahmet Yilmaz"
            value={formData.name}
            onChange={(e) => updateField('name', e.target.value)}
            className={cn(
              'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500',
              'focus:border-emerald-500 focus:ring-emerald-500/20 transition-all',
              errors.name && 'border-red-500'
            )}
          />
        </div>
        <AnimatePresence>
          {errors.name && (
            <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-xs text-red-400 mt-1">
              {errors.name}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Email */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Label htmlFor="reg-email" className="text-sm font-medium text-slate-300">
          E-posta Adresi
        </Label>
        <div className="relative mt-1.5 group">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
          <Input
            id="reg-email"
            type="email"
            placeholder="ornek@email.com"
            value={formData.email}
            onChange={(e) => updateField('email', e.target.value)}
            className={cn(
              'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500',
              'focus:border-emerald-500 focus:ring-emerald-500/20 transition-all',
              errors.email && 'border-red-500'
            )}
          />
        </div>
        <AnimatePresence>
          {errors.email && (
            <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-xs text-red-400 mt-1">
              {errors.email}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Phone */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Label htmlFor="phone" className="text-sm font-medium text-slate-300">
          Telefon Numarasi
        </Label>
        <div className="relative mt-1.5 group">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
          <Input
            id="phone"
            type="tel"
            placeholder="+90 532 123 4567"
            value={formData.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            className={cn(
              'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500',
              'focus:border-emerald-500 focus:ring-emerald-500/20 transition-all',
              errors.phone && 'border-red-500'
            )}
          />
        </div>
        <AnimatePresence>
          {errors.phone && (
            <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-xs text-red-400 mt-1">
              {errors.phone}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Role-specific fields */}
      {formData.role === 'flowerist' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <Label htmlFor="shopName" className="text-sm font-medium text-slate-300">
            Dukkan Adi
          </Label>
          <div className="relative mt-1.5 group">
            <Store className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
            <Input
              id="shopName"
              placeholder="Gul Bahcesi"
              value={formData.shopName}
              onChange={(e) => updateField('shopName', e.target.value)}
              className={cn(
                'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500',
                'focus:border-emerald-500 focus:ring-emerald-500/20 transition-all',
                errors.shopName && 'border-red-500'
              )}
            />
          </div>
          <AnimatePresence>
            {errors.shopName && (
              <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-xs text-red-400 mt-1">
                {errors.shopName}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {formData.role === 'courier' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <Label className="text-sm font-medium text-slate-300">
            Arac Turu
          </Label>
          <div className="grid grid-cols-3 gap-2 mt-1.5">
            {(['motorcycle', 'bicycle', 'car'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData({ ...formData, vehicleType: type })}
                className={cn(
                  'p-3 rounded-xl border-2 text-sm font-medium transition-all',
                  formData.vehicleType === type
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                    : 'border-slate-700 hover:border-slate-600 bg-slate-800/50 text-slate-400'
                )}
              >
                {type === 'motorcycle' && 'Motosiklet'}
                {type === 'bicycle' && 'Bisiklet'}
                {type === 'car' && 'Araba'}
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Password */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Label htmlFor="reg-password" className="text-sm font-medium text-slate-300">
          Sifre
        </Label>
        <div className="relative mt-1.5 group">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
          <Input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => updateField('password', e.target.value)}
            className={cn(
              'pl-10 pr-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500',
              'focus:border-emerald-500 focus:ring-emerald-500/20 transition-all',
              errors.password && 'border-red-500'
            )}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-emerald-400 transition-colors"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        <AnimatePresence>
          {errors.password && (
            <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-xs text-red-400 mt-1">
              {errors.password}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Confirm Password */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Label htmlFor="confirmPassword" className="text-sm font-medium text-slate-300">
          Sifre Tekrar
        </Label>
        <div className="relative mt-1.5 group">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" />
          <Input
            id="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            className={cn(
              'pl-10 h-11 rounded-xl bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500',
              'focus:border-emerald-500 focus:ring-emerald-500/20 transition-all',
              errors.confirmPassword && 'border-red-500'
            )}
          />
        </div>
        <AnimatePresence>
          {errors.confirmPassword && (
            <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-xs text-red-400 mt-1">
              {errors.confirmPassword}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Submit */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="pt-2"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={isLoading}
          className="relative w-full h-11 rounded-xl overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-green-600" />
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="relative flex items-center justify-center text-white font-semibold">
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Hesap Oluştur
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </span>
        </motion.button>
      </motion.div>
    </form>
  );
}
