import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  progress: number;
  className?: string;
  barClassName?: string;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const sizeConfig = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export function ProgressBar({
  progress,
  className,
  barClassName,
  showPercentage = false,
  size = 'md',
  animated = true,
}: ProgressBarProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={cn('w-full', className)}>
      <div className={cn('w-full bg-gray-200 rounded-full overflow-hidden', sizeConfig[size])}>
        <motion.div
          className={cn(
            'h-full bg-gradient-to-r from-[#2d5a27] to-[#4a7c43] rounded-full',
            barClassName
          )}
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={animated ? { duration: 1, ease: [0.16, 1, 0.3, 1] } : { duration: 0 }}
        />
      </div>
      {showPercentage && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-sm text-gray-600 mt-1 block"
        >
          {Math.round(clampedProgress)}%
        </motion.span>
      )}
    </div>
  );
}
