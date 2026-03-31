import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  hover?: boolean;
  onClick?: () => void;
}

export function AnimatedCard({ 
  children, 
  className, 
  delay = 0, 
  hover = true,
  onClick 
}: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.6, 
        delay,
        ease: 'easeOut'
      }}
      whileHover={hover ? { 
        y: -4, 
        boxShadow: '0 20px 40px -10px rgba(45, 90, 39, 0.15)',
        transition: { duration: 0.2, ease: 'easeOut' }
      } : undefined}
      className={cn(
        'bg-white rounded-2xl border border-[#e8e8e8] overflow-hidden will-change-transform',
        hover && 'cursor-pointer',
        className
      )}
      onClick={onClick}
      style={{ transform: 'translateZ(0)' }} // GPU acceleration
    >
      {children}
    </motion.div>
  );
}
