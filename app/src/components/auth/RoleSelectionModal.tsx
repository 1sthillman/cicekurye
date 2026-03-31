import { useState } from 'react';
import { motion } from 'framer-motion';
import { Store, Bike, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface RoleSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRole: (role: 'flowerist' | 'courier') => void;
  userName?: string;
}

export function RoleSelectionModal({ isOpen, onClose, onSelectRole, userName }: RoleSelectionModalProps) {
  const [selectedRole, setSelectedRole] = useState<'flowerist' | 'courier' | null>(null);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (selectedRole) {
      onSelectRole(selectedRole);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative w-full max-w-md bg-slate-900 rounded-2xl shadow-2xl border border-white/10 overflow-hidden"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5 text-slate-400" />
        </button>

        {/* Header */}
        <div className="p-6 border-b border-white/10">
          <h2 className="text-2xl font-bold text-white">Hoş Geldiniz!</h2>
          {userName && (
            <p className="text-slate-400 mt-1">{userName}</p>
          )}
          <p className="text-sm text-slate-400 mt-2">
            Lütfen hesap türünüzü seçin
          </p>
        </div>

        {/* Role options */}
        <div className="p-6 space-y-3">
          {/* Flowerist option */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedRole('flowerist')}
            className={cn(
              'w-full p-4 rounded-xl border-2 transition-all',
              'flex items-center gap-4',
              selectedRole === 'flowerist'
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-slate-700 hover:border-slate-600'
            )}
          >
            <div className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center',
              selectedRole === 'flowerist'
                ? 'bg-emerald-500'
                : 'bg-slate-800'
            )}>
              <Store className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-white">Çiçekçi Dükkanı</h3>
              <p className="text-sm text-slate-400">Sipariş oluştur ve kurye bul</p>
            </div>
            {selectedRole === 'flowerist' && (
              <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </motion.button>

          {/* Courier option */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedRole('courier')}
            className={cn(
              'w-full p-4 rounded-xl border-2 transition-all',
              'flex items-center gap-4',
              selectedRole === 'courier'
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-slate-700 hover:border-slate-600'
            )}
          >
            <div className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center',
              selectedRole === 'courier'
                ? 'bg-blue-500'
                : 'bg-slate-800'
            )}>
              <Bike className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-white">Kurye</h3>
              <p className="text-sm text-slate-400">Teslimat yap ve kazanç elde et</p>
            </div>
            {selectedRole === 'courier' && (
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </motion.button>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10">
          <Button
            onClick={handleConfirm}
            disabled={!selectedRole}
            className={cn(
              'w-full h-12 rounded-xl font-semibold transition-all',
              selectedRole
                ? 'bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500'
                : 'bg-slate-700 cursor-not-allowed'
            )}
          >
            Devam Et
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
