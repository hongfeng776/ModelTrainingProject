import { Droplets } from 'lucide-react';

export const EmptyResultAnimation = () => {
  return (
    <div className="py-12 text-center relative">
      <div className="relative inline-block">
        <div className="relative">
          <Droplets className="w-16 h-16 mx-auto text-gray-300 animate-water-pour" />
          
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-4 overflow-hidden">
            <div 
              className="w-1 mx-auto bg-gradient-to-b from-blue-400 to-blue-200 animate-pour-stream rounded-full"
            />
          </div>
        </div>
        
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2">
          <div className="relative">
            <div className="w-12 h-6 rounded-full bg-blue-100/50 animate-empty-splash" />
            <div className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-4 rounded-full bg-blue-200/30 animate-empty-splash" style={{ animationDelay: '0.3s' }} />
          </div>
        </div>
      </div>
      
      <p className="text-gray-500 mt-12">暂无匹配的记录</p>
      <p className="text-gray-400 text-sm mt-1">试试调整筛选条件</p>
    </div>
  );
};
