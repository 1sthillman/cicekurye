import { useState, useEffect, useRef } from 'react';
import { LayoutGrid, ShoppingBag, Box, Wallet, User } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  glowColor: string;
}

const navItems: NavItem[] = [
  { id: 'panel', label: 'Panel', icon: LayoutGrid, color: '#81c784', glowColor: 'rgba(129, 199, 132, 0.5)' },
  { id: 'siparisler', label: 'Siparişler', icon: ShoppingBag, color: '#ffab91', glowColor: 'rgba(255, 171, 145, 0.5)' },
  { id: 'envanter', label: 'Envanter', icon: Box, color: '#ce93d8', glowColor: 'rgba(206, 147, 216, 0.5)' },
  { id: 'odemeler', label: 'Ödemeler', icon: Wallet, color: '#fff176', glowColor: 'rgba(255, 241, 118, 0.5)' },
  { id: 'profil', label: 'Profil', icon: User, color: '#f48fb1', glowColor: 'rgba(244, 143, 177, 0.5)' },
];

// Elegant Vine Component - Thin, organic, flowing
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
      viewBox="0 0 700 100"
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
      style={{ 
        width: '110%', 
        minWidth: '700px',
        maxWidth: '900px',
        zIndex: 1,
        filter: 'drop-shadow(0 2px 4px rgba(124, 179, 66, 0.3))'
      }}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        {/* Gradient for the main vine */}
        <linearGradient id="vineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#aed581" />
          <stop offset="30%" stopColor="#9ccc65" />
          <stop offset="60%" stopColor="#8bc34a" />
          <stop offset="100%" stopColor="#7cb342" />
        </linearGradient>
        
        {/* Soft glow filter */}
        <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Main elegant vine - thin, organic, flowing */}
      <path
        ref={pathRef}
        d="M 10 50 
           C 30 35, 50 65, 80 50
           S 130 30, 160 50
           S 210 70, 240 50
           S 290 35, 320 50
           S 370 65, 400 50
           S 450 30, 480 50
           S 530 70, 560 50
           S 610 35, 640 50
           S 680 55, 690 50"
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

      {/* Small decorative leaves - minimal */}
      {[
        { x: 55, y: 42, rot: -45, showAt: 0 },
        { x: 120, y: 58, rot: 30, showAt: 0 },
        { x: 200, y: 40, rot: -30, showAt: 1 },
        { x: 280, y: 60, rot: 45, showAt: 1 },
        { x: 360, y: 38, rot: -40, showAt: 2 },
        { x: 440, y: 62, rot: 35, showAt: 2 },
        { x: 520, y: 40, rot: -35, showAt: 3 },
        { x: 600, y: 58, rot: 40, showAt: 3 },
        { x: 665, y: 45, rot: -25, showAt: 4 },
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

      {/* Tiny flowers - appear at each button position */}
      {[
        { x: 80, y: 50, color: '#e1bee7', showAt: 0 },
        { x: 240, y: 50, color: '#ffcc80', showAt: 1 },
        { x: 400, y: 50, color: '#f8bbd0', showAt: 2 },
        { x: 560, y: 50, color: '#fff59d', showAt: 3 },
        { x: 690, y: 50, color: '#e1bee7', showAt: 4 },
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
          {/* 5 small petals */}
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
          {/* Center */}
          <circle cx={flower.x} cy={flower.y} r="2" fill="#fff9c4" />
        </g>
      ))}
    </svg>
  );
}

export default function NavigationMenu() {
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [hoveredIndex, setHoveredIndex] = useState<number>(-1);
  const [clickedIndex, setClickedIndex] = useState<number>(-1);

  const handleClick = (index: number) => {
    setClickedIndex(index);
    setActiveIndex(index);
    
    setTimeout(() => {
      setClickedIndex(-1);
    }, 200);
  };

  return (
    <div className="relative flex items-center justify-center px-4 py-16">
      {/* Elegant Vine - positioned behind buttons */}
      <ElegantVine activeIndex={activeIndex} />

      {/* Navigation Buttons Container */}
      <div className="relative z-20 flex items-center gap-8 sm:gap-12 md:gap-16">
        {navItems.map((item, index) => {
          const isActive = activeIndex === index;
          const isHovered = hoveredIndex === index;
          const isClicked = clickedIndex === index;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => handleClick(index)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(-1)}
              className={`
                relative group flex flex-col items-center justify-center
                w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24
                transition-all duration-300 ease-out
                ${isActive ? 'scale-110' : ''}
                ${isHovered ? 'scale-105 -translate-y-1' : ''}
                ${isClicked ? 'scale-95' : ''}
              `}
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
                border: isActive
                  ? `1.5px solid ${item.color}`
                  : '1px solid rgba(255,255,255,0.6)',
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
                className={`
                  absolute inset-0 rounded-[24%] overflow-hidden pointer-events-none
                  transition-opacity duration-500
                  ${isHovered ? 'opacity-100' : 'opacity-0'}
                `}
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
                className={`
                  relative z-10 mb-1.5
                  transition-all duration-300
                  ${isHovered ? 'scale-110 -translate-y-0.5' : ''}
                `}
              >
                <Icon
                  size={24}
                  strokeWidth={1.7}
                  style={{
                    color: isActive ? '#37474f' : '#546e7a',
                    filter: isActive ? `drop-shadow(0 2px 4px ${item.glowColor})` : 'none',
                  }}
                />
              </div>

              {/* Label */}
              <span
                className={`
                  relative z-10 text-[10px] sm:text-xs font-semibold
                  transition-all duration-300
                  ${isHovered ? 'scale-105' : ''}
                `}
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
            </button>
          );
        })}
      </div>
    </div>
  );
}
