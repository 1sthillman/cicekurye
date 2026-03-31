import { useEffect, useState } from 'react';

interface BokehCircle {
  id: number;
  size: number;
  x: number;
  y: number;
  color: string;
  delay: number;
  duration: number;
}

const colors = [
  'rgba(168, 230, 207, 0.4)',   // green
  'rgba(255, 211, 182, 0.4)',   // orange
  'rgba(220, 237, 193, 0.4)',   // light green
  'rgba(255, 249, 196, 0.4)',   // yellow
  'rgba(248, 187, 208, 0.4)',   // pink
  'rgba(225, 190, 231, 0.4)',   // purple
];

export default function BokehBackground() {
  const [circles, setCircles] = useState<BokehCircle[]>([]);

  useEffect(() => {
    const generatedCircles: BokehCircle[] = [];
    for (let i = 0; i < 25; i++) {
      generatedCircles.push({
        id: i,
        size: Math.random() * 150 + 80,
        x: Math.random() * 100,
        y: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 5,
        duration: Math.random() * 10 + 8,
      });
    }
    setCircles(generatedCircles);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#f8f9fa] via-[#f0f4f0] to-[#f5f0f5]" />
      
      {/* Bokeh circles */}
      {circles.map((circle) => (
        <div
          key={circle.id}
          className="absolute rounded-full blur-3xl animate-pulse"
          style={{
            width: circle.size,
            height: circle.size,
            left: `${circle.x}%`,
            top: `${circle.y}%`,
            backgroundColor: circle.color,
            animationDelay: `${circle.delay}s`,
            animationDuration: `${circle.duration}s`,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      
      {/* Additional soft overlay */}
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[1px]" />
    </div>
  );
}
