import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface WaterProgressRingProps {
  current: number;
  target: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  className?: string;
}

export const WaterProgressRing = ({
  current,
  target,
  size = 200,
  strokeWidth = 12,
  showLabel = true,
  className,
}: WaterProgressRingProps) => {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const progressRef = useRef<number>(0);
  
  const percentage = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (animatedProgress / 100) * circumference;
  
  useEffect(() => {
    const duration = 1000;
    const startTime = performance.now();
    const startProgress = progressRef.current;
    const targetProgress = percentage;
    
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentProgress = startProgress + (targetProgress - startProgress) * easeOut;
      
      setAnimatedProgress(currentProgress);
      progressRef.current = currentProgress;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [percentage]);
  
  const getColor = (pct: number) => {
    if (pct >= 100) return '#4CAF50';
    if (pct >= 75) return '#8BC34A';
    if (pct >= 50) return '#FFC107';
    if (pct >= 25) return '#FF9800';
    return '#FF5722';
  };
  
  const color = getColor(animatedProgress);
  
  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E3F2FD"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E88E5" />
            <stop offset="100%" stopColor="#42A5F5" />
          </linearGradient>
        </defs>
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-gray-800">
            {Math.round(animatedProgress)}%
          </span>
          <span className="text-sm text-gray-500 mt-1">
            {current} / {target} ml
          </span>
        </div>
      )}
    </div>
  );
};
