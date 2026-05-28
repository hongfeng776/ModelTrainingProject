import { useState, useEffect, useRef, useMemo } from 'react';
import { FOOD_CATEGORY_META, FoodCategory } from '@/types';
import { Utensils, Apple, Beef, Fish, Cookie, Coffee, Droplets, Leaf, Wheat } from 'lucide-react';

interface FoodImageProps {
  src?: string;
  alt: string;
  category?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  onClick?: () => void;
}

const sizeClasses: Record<string, string> = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

const categoryIcons: Record<string, React.ReactNode> = {
  '主食': <Wheat size={20} />,
  '蔬菜': <Leaf size={20} />,
  '肉类': <Beef size={20} />,
  '水产': <Fish size={20} />,
  '水果': <Apple size={20} />,
  '零食': <Cookie size={20} />,
  '饮品': <Coffee size={20} />,
  '调味品': <Droplets size={20} />,
};

function getCategoryColor(category?: string): string {
  if (!category) return '#6b7280';
  return FOOD_CATEGORY_META[category as FoodCategory]?.color || '#6b7280';
}

function generatePlaceholderSvg(category?: string, name?: string): string {
  const color = getCategoryColor(category);
  const icon = categoryIcons[category || ''] || <Utensils size={20} />;
  const initial = name?.charAt(0) || '?';
  
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
      <rect width="100" height="100" fill="${color}" fill-opacity="0.15"/>
      <circle cx="50" cy="40" r="18" fill="${color}" fill-opacity="0.3"/>
      <text x="50" y="78" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="${color}">
        ${initial}
      </text>
    </svg>
  `;
  
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function FoodImage({
  src,
  alt,
  category,
  size = 'md',
  className = '',
  onClick,
}: FoodImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const placeholderSvg = useMemo(() => {
    return generatePlaceholderSvg(category, alt);
  }, [category, alt]);

  const currentSrc = useMemo(() => {
    if (hasError || !src) {
      return placeholderSvg;
    }
    return src;
  }, [src, hasError, placeholderSvg]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      {
        rootMargin: '100px',
        threshold: 0.1,
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    observerRef.current = observer;

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    setHasError(true);
    setIsLoaded(true);
  };

  useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [src]);

  return (
    <div
      ref={imgRef}
      className={`relative overflow-hidden rounded-lg ${sizeClasses[size]} ${className}`}
      onClick={onClick}
      style={{ backgroundColor: getCategoryColor(category) + '15' }}
    >
      {!isLoaded && (
        <div
          className="absolute inset-0 animate-pulse"
          style={{ backgroundColor: getCategoryColor(category) + '20' }}
        />
      )}

      {isVisible && (
        <img
          src={currentSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          className={`
            w-full h-full object-cover transition-opacity duration-300
            ${isLoaded ? 'opacity-100' : 'opacity-0'}
          `}
        />
      )}

      {!isVisible && (
        <div
          className="absolute inset-0 flex items-center justify-center"
          dangerouslySetInnerHTML={{ __html: '' }}
        />
      )}

      {(hasError || (!src && isVisible)) && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ color: getCategoryColor(category) }}
        >
          {categoryIcons[category || ''] || <Utensils size={16} />}
          {alt && size !== 'sm' && (
            <span className="text-xs font-semibold mt-0.5">{alt.charAt(0)}</span>
          )}
        </div>
      )}
    </div>
  );
}

export function optimizeImageUrl(url: string, size: 'small' | 'medium' | 'large' = 'small'): string {
  if (!url) return url;
  
  if (url.includes('text_to_image')) {
    const sizeMap = {
      small: 'square',
      medium: 'square',
      large: 'square_hd',
    };
    return url.replace(/image_size=[^&]+/, `image_size=${sizeMap[size]}`);
  }
  
  return url;
}

export default FoodImage;
