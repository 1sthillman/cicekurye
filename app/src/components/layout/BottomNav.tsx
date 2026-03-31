import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  MapPin, 
  Wallet, 
  User,
  Package
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth, useUI } from '@/store';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  glowColor: string;
}

const floweristNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Panel', icon: LayoutDashboard, color: '#81c784', glowColor: 'rgba(129, 199, 132, 0.5)' },
  { id: 'orders', label: 'Siparişler', icon: ShoppingBag, color: '#ffab91', glowColor: 'rgba(255, 171, 145, 0.5)' },
  { id: 'inventory', label: 'Envanter', icon: Package, color: '#ce93d8', glowColor: 'rgba(206, 147, 216, 0.5)' },
  { id: 'wallet', label: 'Cüzdan', icon: Wallet, color: '#fff176', glowColor: 'rgba(255, 241, 118, 0.5)' },
  { id: 'profile', label: 'Profil', icon: User, color: '#f48fb1', glowColor: 'rgba(244, 143, 177, 0.5)' },
];

const courierNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Panel', icon: LayoutDashboard, color: '#81c784', glowColor: 'rgba(129, 199, 132, 0.5)' },
  { id: 'available', label: 'Siparişler', icon: ShoppingBag, color: '#ffab91', glowColor: 'rgba(255, 171, 145, 0.5)' },
  { id: 'my-deliveries', label: 'Teslimatlar', icon: MapPin, color: '#ce93d8', glowColor: 'rgba(206, 147, 216, 0.5)' },
  { id: 'earnings', label: 'Kazanç', icon: Wallet, color: '#fff176', glowColor: 'rgba(255, 241, 118, 0.5)' },
  { id: 'profile', label: 'Profil', icon: User, color: '#f48fb1', glowColor: 'rgba(244, 143, 177, 0.5)' },
];

// Elegant Vine - ince, organik, akan
function ElegantVine({ activeIndex }: { activeIndex: number }) {
  const pathRef = useRef<SVGPathElement>(null);
  const [pathLength, setPathLength] = useState(0);

  useEffect(() => {
    if (pathRef.current) {
      setPathLength(pathRef.current.getTotalLength());
    }
  }, []);

  const getStrokeDashoffset = () => {
    if (activeIndex === -1) return pathLength;
    const progress = (activeIndex + 1) / 5;
    return pathLength * (1 - progress);
  };

  return (
    <svg
      viewBox="0 0 700 76"
      className="absolute left-0 right-0 pointer-events-none"
      style={{ 
        width: '100%',
        height: '76px',
        top: '0',
        zIndex: 1,
        filter: 'drop-shadow(0 2px 4px rgba(124, 179, 66, 0.3))'
      }}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="vineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#aed581" />
          <stop offset="30%" stopColor="#9ccc65" />
          <stop offset="60%" stopColor="#8bc34a" />
          <stop offset="100%" stopColor="#7cb342" />
        </linearGradient>
        
        <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ana sarmaşık - ince, organik, akan */}
      <path
        ref={pathRef}
        d="M 10 38 
           C 30 28, 50 48, 80 38
           S 130 23, 160 38
           S 210 53, 240 38
           S 290 28, 320 38
           S 370 48, 400 38
           S 450 23, 480 38
           S 530 53, 560 38
           S 610 28, 640 38
           S 680 40, 690 38"
        fill="none"
        stroke="url(#vineGradient)"
        strokeWidth="2"
        strokeLinecap="round"
        filter="url(#softGlow)"
        style={{
          strokeDasharray: pathLength,
          strokeDashoffset: getStrokeDashoffset(),
          transition: 'stroke-dashoffset 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      />

      {/* Küçük yapraklar - minimal */}
      {[
        { x: 55, y: 32, rot: -45, showAt: 0 },
        { x: 120, y: 44, rot: 30, showAt: 0 },
        { x: 200, y: 30, rot: -30, showAt: 1 },
        { x: 280, y: 46, rot: 45, showAt: 1 },
        { x: 360, y: 30, rot: -40, showAt: 2 },
        { x: 440, y: 46, rot: 35, showAt: 2 },
        { x: 520, y: 30, rot: -35, showAt: 3 },
        { x: 600, y: 44, rot: 40, showAt: 3 },
        { x: 665, y: 34, rot: -25, showAt: 4 },
      ].map((leaf, i) => (
        <g
          key={i}
          style={{
            opacity: activeIndex >= leaf.showAt ? 1 : 0,
            transform: `scale(${activeIndex >= leaf.showAt ? 1 : 0})`,
            transformOrigin: `${leaf.x}px ${leaf.y}px`,
            transition: `all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55) ${leaf.showAt * 0.15 + 0.3}s`,
          }}
        >
          <path
            d={`M ${leaf.x} ${leaf.y} Q ${leaf.x + (leaf.rot > 0 ? 8 : -8)} ${leaf.y - 5}, ${leaf.x + (leaf.rot > 0 ? 12 : -12)} ${leaf.y} Q ${leaf.x + (leaf.rot > 0 ? 8 : -8)} ${leaf.y + 5}, ${leaf.x} ${leaf.y}`}
            fill="#aed581"
            opacity="0.9"
          />
          <path
            d={`M ${leaf.x} ${leaf.y} L ${leaf.x + (leaf.rot > 0 ? 10 : -10)} ${leaf.y}`}
            stroke="#7cb342"
            strokeWidth="0.5"
            opacity="0.6"
          />
        </g>
      ))}

      {/* Küçük çiçekler - her buton pozisyonunda */}
      {[
        { x: 80, y: 38, color: '#e1bee7', showAt: 0 },
        { x: 240, y: 38, color: '#ffcc80', showAt: 1 },
        { x: 400, y: 38, color: '#f8bbd0', showAt: 2 },
        { x: 560, y: 38, color: '#fff59d', showAt: 3 },
        { x: 690, y: 38, color: '#e1bee7', showAt: 4 },
      ].map((flower, i) => (
        <g
          key={`flower-${i}`}
          style={{
            opacity: activeIndex >= flower.showAt ? 1 : 0,
            transform: `scale(${activeIndex >= flower.showAt ? 1 : 0})`,
            transformOrigin: `${flower.x}px ${flower.y}px`,
            transition: `all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55) ${flower.showAt * 0.15 + 0.4}s`,
          }}
        >
          {/* 5 küçük taç yaprak */}
          {[0, 72, 144, 216, 288].map((angle, j) => {
            const rad = (angle * Math.PI) / 180;
            const px = flower.x + Math.cos(rad) * 5;
            const py = flower.y + Math.sin(rad) * 5;
            return (
              <circle
                key={j}
                cx={px}
                cy={py}
                r="3"
                fill={flower.color}
                opacity="0.85"
              />
            );
          })}
          {/* Merkez */}
          <circle cx={flower.x} cy={flower.y} r="2" fill="#fff9c4" />
        </g>
      ))}
    </svg>
  );
}

export function BottomNav() {
  const { userRole } = useAuth();
  const { activeTab, setActiveTab } = useUI();
  const [hoveredIndex, setHoveredIndex] = useState<number>(-1);

  const navItems = userRole === 'flowerist' ? floweristNavItems : courierNavItems;
  const activeIndex = navItems.findIndex(item => item.id === activeTab);

  return (
    <motion.nav
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-gray-100 shadow-2xl lg:hidden overflow-hidden"
      style={{ height: '76px' }}
    >
      {/* Elegant Vine */}
      <ElegantVine activeIndex={activeIndex} />

      <div className="relative z-20 flex items-center justify-around h-full px-2">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isHovered = hoveredIndex === index;

          return (
            <motion.button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(-1)}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "relative flex flex-col items-center justify-center",
                "w-14 h-14 sm:w-16 sm:h-16",
                "transition-all duration-300 ease-out"
              )}
              style={{
                borderRadius: '24%',
                background: isActive
                  ? `linear-gradient(145deg, ${item.color}dd 0%, ${item.color}aa 100%)`
                  : `linear-gradient(145deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0.6) 100%)`,
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                boxShadow: isActive
                  ? `0 8px 32px ${item.glowColor}, 0 4px 16px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.8)`
                  : isHovered
                  ? `0 12px 40px rgba(0,0,0,0.12), 0 6px 20px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.9)`
                  : `0 4px 20px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.7)`,
                border: isActive ? `1.5px solid ${item.color}` : '1px solid rgba(255,255,255,0.6)',
                transform: isActive ? 'scale(1.1)' : isHovered ? 'scale(1.05) translateY(-2px)' : 'scale(1)',
              }}
            >
              {/* Inner highlight */}
              <div
                className="absolute inset-0 rounded-[24%] overflow-hidden pointer-events-none"
                style={{
                  background: isActive
                    ? `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.5) 0%, transparent 50%)`
                    : `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.9) 0%, transparent 45%)`,
                }}
              />

              {/* Subtle shine on hover */}
              <div
                className={cn(
                  "absolute inset-0 rounded-[24%] overflow-hidden pointer-events-none",
                  "transition-opacity duration-500",
                  isHovered ? "opacity-100" : "opacity-0"
                )}
              >
                <div
                  className="absolute -top-1/2 -left-full w-[200%] h-[200%]"
                  style={{
                    background: 'linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.4) 50%, transparent 70%)',
                    transform: isHovered ? 'translateX(50%) rotate(25deg)' : 'translateX(-50%) rotate(25deg)',
                    transition: 'transform 0.7s ease',
                  }}
                />
              </div>

              {/* Icon */}
              <div
                className={cn(
                  "relative z-10 mb-1",
                  "transition-all duration-300",
                  isHovered && "scale-110 -translate-y-0.5"
                )}
              >
                <Icon
                  size={20}
                  strokeWidth={1.7}
                  style={{
                    color: isActive ? '#37474f' : '#546e7a',
                    filter: isActive ? `drop-shadow(0 2px 4px ${item.glowColor})` : 'none',
                  }}
                />
              </div>

              {/* Label */}
              <span
                className={cn(
                  "relative z-10 text-[9px] font-semibold",
                  "transition-all duration-300",
                  isHovered && "scale-105"
                )}
                style={{
                  color: isActive ? '#263238' : '#455a64',
                  textShadow: isActive ? `0 0 8px ${item.glowColor}` : 'none',
                }}
              >
                {item.label}
              </span>

              {/* Active pulse ring */}
              {isActive && (
                <div
                  className="absolute -inset-2 rounded-[28%] pointer-events-none animate-pulse"
                  style={{
                    border: `1.5px solid ${item.color}`,
                    opacity: 0.4,
                  }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
}
