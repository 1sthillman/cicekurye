import { motion } from 'framer-motion';
import { Flower2, Leaf, Bike } from 'lucide-react';

// Floating petals animation
export const FloatingPetals = () => {
  const petals = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: i * 0.5,
    duration: 8 + Math.random() * 4,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{ 
            x: `${petal.x}%`, 
            y: -50, 
            rotate: 0,
            opacity: 0 
          }}
          animate={{ 
            y: '110vh',
            rotate: 360,
            opacity: [0, 0.6, 0.6, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute"
        >
          <Leaf 
            className="w-4 h-4 text-[#2d5a27]/20" 
            style={{ transform: `scale(${0.5 + Math.random() * 0.5})` }}
          />
        </motion.div>
      ))}
    </div>
  );
};

// Page transition with flower
export const FlowerPageTransition = ({ children }: { children: React.ReactNode }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="relative"
    >
      {/* Flower bloom effect */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ 
          duration: 0.8, 
          ease: [0.16, 1, 0.3, 1],
          delay: 0.1
        }}
        className="absolute -top-4 -right-4 w-20 h-20 pointer-events-none"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        >
          <Flower2 className="w-full h-full text-[#2d5a27]/10" />
        </motion.div>
      </motion.div>
      
      {children}
    </motion.div>
  );
};

// Courier speed lines animation
export const CourierSpeedLines = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ x: '-100%', opacity: 0 }}
          animate={{ 
            x: '200vw',
            opacity: [0, 0.3, 0.3, 0],
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            delay: i * 0.3,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute h-px bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
          style={{ 
            top: `${10 + Math.random() * 80}%`,
            width: '100px',
          }}
        />
      ))}
    </div>
  );
};

// Bike delivery animation
export const BikeDeliveryAnimation = () => {
  return (
    <motion.div
      initial={{ x: '-100%' }}
      animate={{ x: '100vw' }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: 'linear',
      }}
      className="fixed bottom-20 pointer-events-none z-10"
    >
      <div className="relative">
        <Bike className="w-12 h-12 text-[#2d5a27]" />
        <motion.div
          animate={{ rotate: -10 }}
          transition={{ duration: 0.3, repeat: Infinity, repeatType: 'reverse' }}
          className="absolute -top-2 -right-2"
        >
          <Flower2 className="w-6 h-6 text-pink-400" />
        </motion.div>
      </div>
    </motion.div>
  );
};

// Loading spinner with flower
export const FlowerLoadingSpinner = ({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) => {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  return (
    <div className="flex items-center justify-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className={sizes[size]}
      >
        <Flower2 className="w-full h-full text-[#2d5a27]" />
      </motion.div>
    </div>
  );
};

// Success check with flower burst
export const FlowerSuccessBurst = ({ onComplete }: { onComplete?: () => void }) => {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: [0, 1.2, 1] }}
      transition={{ duration: 0.5 }}
      onAnimationComplete={onComplete}
      className="relative flex items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0, opacity: 1 }}
        animate={{ scale: 2, opacity: 0 }}
        transition={{ duration: 0.8 }}
        className="absolute inset-0 bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] rounded-full"
      />
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-[#2d5a27] to-[#4a7c43] flex items-center justify-center"
      >
        <Flower2 className="w-10 h-10 text-white" />
      </motion.div>
      
      {/* Bursting petals */}
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, x: 0, y: 0 }}
          animate={{ 
            scale: [0, 1, 0],
            x: Math.cos(i * 45 * Math.PI / 180) * 60,
            y: Math.sin(i * 45 * Math.PI / 180) * 60,
          }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="absolute"
        >
          <Leaf className="w-4 h-4 text-[#4a7c43]" />
        </motion.div>
      ))}
    </motion.div>
  );
};

// Button hover effect with flower
export const FlowerButton = ({ 
  children, 
  onClick,
  className,
  variant = 'primary'
}: { 
  children: React.ReactNode; 
  onClick?: () => void;
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline';
}) => {
  const variants = {
    primary: 'bg-gradient-to-r from-[#2d5a27] to-[#4a7c43] text-white',
    secondary: 'bg-gradient-to-r from-pink-500 to-rose-500 text-white',
    outline: 'border-2 border-[#2d5a27] text-[#2d5a27] hover:bg-[#2d5a27] hover:text-white',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        relative overflow-hidden px-6 py-3 rounded-xl font-medium
        transition-all duration-300 ${variants[variant]} ${className}
      `}
    >
      <motion.span
        initial={{ x: '-100%' }}
        whileHover={{ x: '100%' }}
        transition={{ duration: 0.5 }}
        className="absolute inset-0 bg-white/20 skew-x-12"
      />
      <span className="relative z-10 flex items-center gap-2">
        {variant === 'primary' && <Flower2 className="w-4 h-4" />}
        {children}
      </span>
    </motion.button>
  );
};

// Card bloom animation
export const CardBloom = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.6, 
        delay,
        ease: [0.16, 1, 0.3, 1]
      }}
      whileHover={{ 
        y: -4,
        boxShadow: '0 20px 40px -10px rgba(45, 90, 39, 0.15)',
      }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
    >
      {children}
    </motion.div>
  );
};
