import { useState, useMemo } from 'react';
import { Droplets, GlassWater } from 'lucide-react';

interface AnimatedAmountSliderProps {
  minValue: number;
  maxValue: number;
  onMinChange: (value: number) => void;
  onMaxChange: (value: number) => void;
  minLimit?: number;
  maxLimit?: number;
}

export const AnimatedAmountSlider = ({
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  minLimit = 50,
  maxLimit = 2000,
}: AnimatedAmountSliderProps) => {
  const [isDragging, setIsDragging] = useState<'min' | 'max' | null>(null);

  const tiltAngle = useMemo(() => {
    if (!isDragging) return 0;
    const range = maxLimit - minLimit;
    const midPoint = (minValue + maxValue) / 2;
    const offset = (midPoint - (minLimit + maxLimit) / 2) / (range / 2);
    return offset * 15;
  }, [minValue, maxValue, isDragging, minLimit, maxLimit]);

  const fillPercentage = useMemo(() => {
    const range = maxLimit - minLimit;
    return ((maxValue - minValue) / range) * 100;
  }, [minValue, maxValue, minLimit, maxLimit]);

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <div 
          className="relative w-12 h-16 transition-transform duration-300"
          style={{ transform: `rotate(${tiltAngle}deg)` }}
        >
          <GlassWater className="w-full h-full text-gray-300" />
          
          <div 
            className="absolute bottom-2 left-1 right-1 bg-blue-400/60 rounded-b-lg transition-all duration-300"
            style={{ height: `${Math.min(fillPercentage, 70)}%` }}
          />
          
          {isDragging && (
            <>
              <Droplets 
                className="absolute -top-2 right-0 w-3 h-3 text-blue-400 animate-drop-ghost"
                style={{ animationDelay: '0ms' }}
              />
              <Droplets 
                className="absolute -top-1 right-2 w-2 h-2 text-blue-300 animate-drop-ghost"
                style={{ animationDelay: '150ms' }}
              />
              <Droplets 
                className="absolute -top-3 right-1 w-2 h-2 text-blue-500 animate-drop-ghost"
                style={{ animationDelay: '300ms' }}
              />
            </>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 w-12">最小</span>
          <input
            type="range"
            min={minLimit}
            max={maxValue}
            value={minValue}
            onChange={(e) => onMinChange(Number(e.target.value))}
            onMouseDown={() => setIsDragging('min')}
            onMouseUp={() => setIsDragging(null)}
            onMouseLeave={() => setIsDragging(null)}
            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <span className="text-sm font-medium text-gray-700 w-16 text-right">{minValue}ml</span>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 w-12">最大</span>
          <input
            type="range"
            min={minValue}
            max={maxLimit}
            value={maxValue}
            onChange={(e) => onMaxChange(Number(e.target.value))}
            onMouseDown={() => setIsDragging('max')}
            onMouseUp={() => setIsDragging(null)}
            onMouseLeave={() => setIsDragging(null)}
            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <span className="text-sm font-medium text-gray-700 w-16 text-right">{maxValue}ml</span>
        </div>
      </div>
    </div>
  );
};
