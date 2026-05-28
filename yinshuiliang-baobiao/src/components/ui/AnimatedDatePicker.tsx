import { useState, useRef } from 'react';
import { Calendar, Droplets } from 'lucide-react';

interface AnimatedDatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export const AnimatedDatePicker = ({ value, onChange, placeholder }: AnimatedDatePickerProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [showDropSlide, setShowDropSlide] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const rippleIdRef = useRef(0);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const newRipple: Ripple = {
      id: rippleIdRef.current++,
      x,
      y,
    };
    
    setRipples(prev => [...prev, newRipple]);
    
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== newRipple.id));
    }, 800);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value && !value) {
      setShowDropSlide(true);
      setTimeout(() => setShowDropSlide(false), 600);
    }
    onChange(e.target.value);
  };

  return (
    <div 
      ref={containerRef}
      className="relative overflow-hidden rounded-lg"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
    >
      {ripples.map(ripple => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-blue-400/30 pointer-events-none animate-water-ripple"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
          }}
        />
      ))}
      
      <div className="flex items-center">
        <div className="absolute left-3 z-10 flex items-center">
          <Calendar 
            className={`w-5 h-5 transition-all duration-300 ${isHovered ? 'text-blue-500 scale-110' : 'text-gray-400'}`} 
          />
          {showDropSlide && (
            <Droplets className="w-4 h-4 text-blue-500 ml-1 animate-drop-slide" />
          )}
        </div>
        <input
          type="date"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className="relative w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
        />
      </div>
    </div>
  );
};
