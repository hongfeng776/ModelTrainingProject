import { useMemo } from 'react';
import { Droplets, Coffee, GlassWater, Wine, ThermometerSun, Flame, Info, Heart, Zap } from 'lucide-react';
import { Card } from './Card';
import { WATER_TYPES, WATER_NUTRITION } from '@/constants/config';

interface WaterTypeDetailCardProps {
  waterType: string;
  amount: number;
}

const waterTypeIcons: Record<string, React.ElementType> = {
  water: Droplets,
  tea: Coffee,
  coffee: Coffee,
  juice: GlassWater,
  milk: GlassWater,
  soda: Wine,
  soup: ThermometerSun,
  other: Droplets,
};

const caloriesLevelConfig = {
  low: { label: '低热量', color: 'bg-success-100 text-success-700', barColor: 'bg-success-500', badge: 'bg-success-50 text-success-600' },
  medium: { label: '中热量', color: 'bg-warning-100 text-warning-700', barColor: 'bg-warning-500', badge: 'bg-warning-50 text-warning-600' },
  high: { label: '高热量', color: 'bg-danger-100 text-danger-700', barColor: 'bg-danger-500', badge: 'bg-danger-50 text-danger-600' },
};

const BubbleAnimation = () => (
  <div className="relative w-24 h-24">
    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 opacity-20 animate-pulse" />
    {[...Array(5)].map((_, i) => (
      <div
        key={i}
        className="absolute rounded-full bg-blue-400 opacity-60 animate-float"
        style={{
          width: `${8 + i * 3}px`,
          height: `${8 + i * 3}px`,
          left: `${20 + i * 12}%`,
          bottom: '10%',
          animationDelay: `${i * 0.3}s`,
          animationDuration: `${2 + i * 0.5}s`,
        }}
      />
    ))}
    <div className="absolute inset-0 flex items-center justify-center">
      <Droplets className="w-10 h-10 text-blue-500 animate-bounce" />
    </div>
  </div>
);

const SteamAnimation = () => (
  <div className="relative w-24 h-24">
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
      <div className="w-14 h-10 rounded-t-full bg-gradient-to-t from-amber-800 to-amber-600" />
      <div className="w-10 h-2 mx-auto bg-amber-900 rounded-b" />
    </div>
    {[...Array(3)].map((_, i) => (
      <div
        key={i}
        className="absolute left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gray-300 opacity-40 animate-steam"
        style={{
          bottom: `${50 + i * 5}%`,
          animationDelay: `${i * 0.4}s`,
        }}
      />
    ))}
  </div>
);

const FruitAnimation = () => (
  <div className="relative w-24 h-24">
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 animate-spin-slow shadow-lg">
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-1 h-4 bg-green-500 rounded-full" />
      </div>
    </div>
    <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-yellow-400 animate-ping opacity-75" />
    <div className="absolute bottom-4 left-3 w-2 h-2 rounded-full bg-red-400 animate-ping opacity-75" style={{ animationDelay: '0.5s' }} />
  </div>
);

const WaveAnimation = () => (
  <div className="relative w-24 h-24">
    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-blue-100 to-blue-50 animate-wave" />
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-blue-200 to-transparent animate-wave opacity-60" style={{ animationDelay: '0.5s' }} />
    </div>
    <div className="absolute inset-0 flex items-center justify-center">
      <GlassWater className="w-8 h-8 text-blue-400" />
    </div>
  </div>
);

const FizzAnimation = () => (
  <div className="relative w-24 h-24">
    <div className="absolute inset-2 rounded-2xl bg-gradient-to-br from-pink-400 to-pink-600 overflow-hidden">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-white opacity-60 animate-float"
          style={{
            width: `${4 + (i % 3) * 3}px`,
            height: `${4 + (i % 3) * 3}px`,
            left: `${15 + (i % 4) * 20}%`,
            bottom: `${10 + Math.floor(i / 4) * 40}%`,
            animationDelay: `${i * 0.2}s`,
            animationDuration: `${1.5 + (i % 3) * 0.5}s`,
          }}
        />
      ))}
    </div>
  </div>
);

const GenericAnimation = () => (
  <div className="relative w-24 h-24">
    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse" />
    <div className="absolute inset-0 flex items-center justify-center">
      <Droplets className="w-10 h-10 text-gray-500" />
    </div>
  </div>
);

const animations: Record<string, React.FC> = {
  bubbles: BubbleAnimation,
  steam: SteamAnimation,
  fruits: FruitAnimation,
  waves: WaveAnimation,
  fizz: FizzAnimation,
  generic: GenericAnimation,
};

export const WaterTypeDetailCard = ({ waterType, amount }: WaterTypeDetailCardProps) => {
  const typeInfo = WATER_TYPES.find(t => t.value === waterType);
  const nutrition = WATER_NUTRITION[waterType];
  const Icon = waterTypeIcons[waterType] || Droplets;
  const Animation = animations[nutrition?.animation || 'generic'];

  const totalCalories = useMemo(() => {
    return Math.round((nutrition?.calories || 0) * (amount / 100));
  }, [nutrition, amount]);

  const caloriesLevel = nutrition?.caloriesLevel || 'low';
  const levelConfig = caloriesLevelConfig[caloriesLevel];

  if (!typeInfo || !nutrition) return null;

  const nutrientItems = [
    { label: '蛋白质', value: nutrition.protein, unit: 'g', max: 10 },
    { label: '碳水化合物', value: nutrition.carbs, unit: 'g', max: 15 },
    { label: '脂肪', value: nutrition.fat, unit: 'g', max: 5 },
    ...(nutrition.caffeine !== undefined ? [{ label: '咖啡因', value: nutrition.caffeine, unit: 'mg', max: 200 }] : []),
    ...(nutrition.sugar !== undefined ? [{ label: '糖分', value: nutrition.sugar, unit: 'g', max: 20 }] : []),
    ...(nutrition.calcium !== undefined ? [{ label: '钙', value: nutrition.calcium, unit: 'mg', max: 200 }] : []),
    ...(nutrition.vitaminC !== undefined ? [{ label: '维生素C', value: nutrition.vitaminC, unit: 'mg', max: 50 }] : []),
  ];

  return (
    <Card className="overflow-hidden bg-gradient-to-br from-white to-gray-50">
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <Animation />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Icon className="w-5 h-5" style={{ color: typeInfo.color }} />
              <h4 className="text-lg font-semibold text-gray-900">{typeInfo.label}</h4>
              <span className="text-xs text-gray-400">· {typeInfo.englishName}</span>
            </div>
            
            <p className="text-sm text-gray-500 mb-3">{nutrition.description}</p>
            
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="text-2xl font-bold text-gray-900">{totalCalories}</span>
                <span className="text-sm text-gray-500">kcal</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${levelConfig.badge}`}>
                {levelConfig.label}
              </span>
            </div>
            
            <p className="text-xs text-gray-400">
              每100ml含 {nutrition.calories} kcal · 当前 {amount}ml
            </p>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">营养成分（每100ml）</span>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {nutrientItems.slice(0, 6).map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">{item.label}</span>
                  <span className="font-medium text-gray-700">{item.value}{item.unit}</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${levelConfig.barColor}`}
                    style={{ width: `${Math.min((item.value / item.max) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-4 h-4 text-rose-400" />
            <span className="text-sm font-medium text-gray-700">健康益处</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {nutrition.benefits.map((benefit, index) => (
              <span
                key={index}
                className="px-2.5 py-1 bg-rose-50 text-rose-600 text-xs rounded-full"
              >
                {benefit}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium text-gray-700">小贴士</span>
          </div>
          <p className="text-sm text-gray-500 leading-relaxed">
            💡 {nutrition.tips}
          </p>
        </div>
      </div>
    </Card>
  );
};
