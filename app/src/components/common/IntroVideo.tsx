import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, VolumeX } from 'lucide-react';

interface IntroVideoProps {
  onComplete: () => void;
}

export function IntroVideo({ onComplete }: IntroVideoProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Capacitor native app'te ses otomatik açılabilir
    const isNativeApp = (window as any).Capacitor?.isNativePlatform();
    
    if (isNativeApp) {
      // Native app - sesli başlat
      video.muted = false;
      setIsMuted(false);
    } else {
      // Web - sessiz başlat
      video.muted = true;
      setIsMuted(true);
    }

    const handleEnded = () => {
      handleSkip();
    };

    video.addEventListener('ended', handleEnded);
    
    return () => {
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  const handleSkip = () => {
    setIsVisible(false);
    setTimeout(() => {
      onComplete();
    }, 300);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = !video.muted;
      setIsMuted(video.muted);
    }
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4"
      >
        {/* Video Container - Yuvarlak ve Yakınlaştırılmış */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative w-full max-w-md aspect-square"
        >
          {/* Glow Effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/30 via-purple-500/30 to-pink-500/30 rounded-full blur-3xl animate-pulse" />
          
          {/* Video Circle */}
          <div className="relative w-full h-full rounded-full overflow-hidden shadow-2xl border-4 border-white/10">
            <video
              ref={videoRef}
              className="w-full h-full object-cover scale-110"
              playsInline
              autoPlay
              muted
              preload="auto"
              loop={false}
            >
              <source src="/intro.mp4" type="video/mp4" />
            </video>
          </div>
        </motion.div>

        {/* Skip Button */}
        <motion.button
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          onClick={handleSkip}
          className="absolute top-6 right-6 z-10 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white px-6 py-3 rounded-full font-medium transition-all duration-200 flex items-center gap-2 shadow-lg"
        >
          <span>Geç</span>
          <X className="w-4 h-4" />
        </motion.button>

        {/* Volume Button */}
        <motion.button
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          onClick={toggleMute}
          className="absolute top-6 left-6 z-10 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white p-3 rounded-full transition-all duration-200 shadow-lg"
          title={isMuted ? 'Sesi Aç' : 'Sesi Kapat'}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5" />
          ) : (
            <Volume2 className="w-5 h-5" />
          )}
        </motion.button>

        {/* Progress Bar */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 w-64 h-1.5 bg-white/20 rounded-full overflow-hidden"
        >
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 6, ease: 'linear' }}
            className="h-full bg-gradient-to-r from-emerald-400 via-purple-400 to-pink-400 rounded-full"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
