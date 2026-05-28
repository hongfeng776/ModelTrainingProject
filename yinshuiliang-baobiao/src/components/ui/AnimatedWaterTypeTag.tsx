import { useState } from 'react';
import { Droplets } from 'lucide-react';

interface WaterTypeOption {
  value: string;
  label: string;
  color: string;
}

interface AnimatedWaterTypeTagProps {
  type: WaterTypeOption;
  isSelected: boolean;
  onToggle: (value: string) => void;
}

interface SteamParticle {
  id: number;
  drift: number;
}

export const AnimatedWaterTypeTag = ({ type, isSelected, onToggle }: AnimatedWaterTypeTagProps) => {
  const [animation, setAnimation] = useState<'idle' | 'merge' | 'evaporate'>('idle');
  const [steamParticles, setSteamParticles] = useState<SteamParticle[]>([]);

  const handleClick = () => {
    if (!isSelected) {
      setAnimation('merge');
      setTimeout(() => setAnimation('idle'), 500);
    } else {
      setAnimation('evaporate');
      const particles: SteamParticle[] = [];
      for (let i = 0; i < 5; i++) {
        particles.push({
          id: Date.now() + i,
          drift: (Math.random() - 0.5) * 40,
        });
      }
      setSteamParticles(particles);
      setTimeout(() => {
        setSteamParticles([]);
        setAnimation('idle');
      }, 800);
    }
    onToggle(type.value);
  };

  return (
    <button
      onClick={handleClick}
      className={`relative px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-300 overflow-hidden
        ${isSelected 
          ? 'text-white shadow-md' 
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }
        ${animation === 'merge' ? 'animate-liquid-merge' : ''}
        ${animation === 'evaporate' ? 'animate-evaporate' : ''}
      `}
      style={{
        backgroundColor: isSelected ? type.color : undefined,
      }}
    >
      {steamParticles.map(particle => (
        <span
          key={particle.id}
          className="absolute bottom-full left-1/2 w-2 h-2 rounded-full bg-white/60 animate-steam-particle"
          style={{
            '--drift': `${particle.drift}px`,
          } as React.CSSProperties}
        />
      ))}
      
      <span className="relative z-10 flex items-center gap-1.5">
        <Droplets className="w-3.5 h-3.5" />
        {type.label}
      </span>
    </button>
  );
};
