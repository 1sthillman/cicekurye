import { motion } from 'framer-motion';
import { Flower2, Bike } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

interface RoleSelectorProps {
  selectedRole: UserRole;
  onSelect: (role: UserRole) => void;
}

const roles = [
  {
    id: 'flowerist' as UserRole,
    label: 'Çiçekçi',
    description: 'Siparişlerinizi yönetin',
    icon: Flower2,
    color: 'from-pink-500 to-rose-500',
    bgColor: 'bg-pink-50',
    borderColor: 'border-pink-200',
    hoverColor: 'hover:border-pink-400',
  },
  {
    id: 'courier' as UserRole,
    label: 'Kurye',
    description: 'Teslimat yapin, kazanin',
    icon: Bike,
    color: 'from-emerald-500 to-green-500',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    hoverColor: 'hover:border-emerald-400',
  },
];

export function RoleSelector({ selectedRole, onSelect }: RoleSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {roles.map((role, index) => {
        const Icon = role.icon;
        const isSelected = selectedRole === role.id;
        
        return (
          <motion.button
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onSelect(role.id)}
            className={cn(
              'relative p-6 rounded-2xl border-2 transition-all duration-300 text-left',
              'flex flex-col items-center gap-3',
              role.bgColor,
              role.borderColor,
              role.hoverColor,
              isSelected && `ring-2 ring-offset-2 ring-${role.id === 'flowerist' ? 'pink' : 'emerald'}-500`,
              isSelected && 'scale-[1.02]'
            )}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div
              className={cn(
                'w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center',
                role.color
              )}
              animate={isSelected ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              <Icon className="w-7 h-7 text-white" />
            </motion.div>
            
            <div className="text-center">
              <h3 className="font-semibold text-gray-900">{role.label}</h3>
              <p className="text-xs text-gray-500 mt-1">{role.description}</p>
            </div>
            
            {isSelected && (
              <motion.div
                layoutId="selected-indicator"
                className={cn(
                  'absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br flex items-center justify-center',
                  role.color
                )}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              >
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
