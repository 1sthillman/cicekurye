import { motion } from 'framer-motion';
import { Flower2, Bike } from 'lucide-react';

interface LoadingScreenProps {
  type?: 'flowerist' | 'courier' | 'admin';
  message?: string;
}

export function LoadingScreen({ type = 'flowerist', message = 'Yükleniyor...' }: LoadingScreenProps) {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center z-50">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-pink-500/20 to-rose-500/20 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        {/* Icon Animation */}
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            rotate: type === 'flowerist' ? [0, 10, -10, 0] : [0, 360],
          }}
          transition={{
            duration: type === 'flowerist' ? 2 : 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="relative mb-8"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-green-600 rounded-3xl blur-2xl opacity-50 animate-pulse" />
          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-2xl">
            {type === 'flowerist' ? (
              <Flower2 className="w-12 h-12 text-white" />
            ) : (
              <Bike className="w-12 h-12 text-white" />
            )}
          </div>
        </motion.div>

        {/* Loading Dots */}
        <div className="flex items-center gap-2 mb-4">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.3, 1, 0.3],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2,
              }}
              className="w-3 h-3 rounded-full bg-emerald-500"
            />
          ))}
        </div>

        {/* Message */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-slate-300 text-lg font-medium"
        >
          {message}
        </motion.p>
      </div>
    </div>
  );
}
