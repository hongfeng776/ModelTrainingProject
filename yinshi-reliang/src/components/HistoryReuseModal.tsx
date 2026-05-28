import { useState, useRef, useEffect } from 'react';
import { X, Clock, Flame, ChevronLeft, ChevronRight } from 'lucide-react';
import { Modal, Button, Tag, message, Empty, Spin } from 'antd';
import { DietRecord, Meal } from '@/types';
import dayjs from 'dayjs';

interface HistoryReuseModalProps {
  open: boolean;
  onClose: () => void;
  recentRecords: {
    date: string;
    records: DietRecord[];
    totalCalories: number;
  }[];
  meals: Meal[];
  onReuseItem: (item: DietRecord['items'][0], sourceRect?: DOMRect) => void;
}

export function HistoryReuseModal({
  open,
  onClose,
  recentRecords,
  meals,
  onReuseItem,
}: HistoryReuseModalProps) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<string | null>(null);
  const [animatingItem, setAnimatingItem] = useState<string | null>(null);
  const [lightParticles, setLightParticles] = useState<{ id: string; startX: number; startY: number }[]>([]);
  const modalRef = useRef<HTMLDivElement>(null);

  const getMealInfo = (mealType: string) => {
    return meals.find((m) => m.value === mealType) || { label: mealType, icon: '🍽️' };
  };

  const formatDate = (dateStr: string) => {
    const date = dayjs(dateStr);
    const today = dayjs();
    const yesterday = today.subtract(1, 'day');
    
    if (date.isSame(today, 'day')) return '今天';
    if (date.isSame(yesterday, 'day')) return '昨天';
    return date.format('MM月DD日');
  };

  const getDayOfWeek = (dateStr: string) => {
    return dayjs(dateStr).format('dddd').replace('星期', '周');
  };

  const handleReuseItem = (item: DietRecord['items'][0], event: React.MouseEvent) => {
    if (animatingItem) return;
    
    setAnimatingItem(item.id);
    
    const buttonRect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const modalRect = modalRef.current?.getBoundingClientRect();
    
    if (modalRect) {
      const particles: { id: string; startX: number; startY: number }[] = [];
      for (let i = 0; i < 6; i++) {
        particles.push({
          id: `${item.id}_${i}`,
          startX: buttonRect.left + buttonRect.width / 2,
          startY: buttonRect.top + buttonRect.height / 2,
        });
      }
      setLightParticles(particles);
    }

    setTimeout(() => {
      onReuseItem(item, buttonRect);
      setAnimatingItem(null);
      setLightParticles([]);
      message.success(`已添加 ${item.foodName} 到记录`);
    }, 600);
  };

  const selectedDateData = selectedDate
    ? recentRecords.find((r) => r.date === selectedDate)
    : null;

  const selectedMealData = selectedDateData?.records.find((r) => r.mealType === selectedMeal);

  const dateCirclePositions = [
    { x: 50, y: 20 },
    { x: 80, y: 35 },
    { x: 80, y: 65 },
    { x: 50, y: 80 },
    { x: 20, y: 65 },
    { x: 20, y: 35 },
    { x: 50, y: 50 },
  ];

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={800}
      centered
      closeIcon={<X size={20} />}
      title={
        <div className="flex items-center gap-2 text-lg font-semibold">
          <Clock size={20} className="text-emerald-500" />
          历史记录复用
          <span className="text-sm text-gray-400 font-normal">近 7 日</span>
        </div>
      }
    >
      <div ref={modalRef} className="relative min-h-[500px]">
        {lightParticles.map((particle) => (
          <div
            key={particle.id}
            className="light-stream-particle"
            style={{
              left: particle.startX,
              top: particle.startY,
              animationDelay: `${Math.random() * 0.2}s`,
            }}
          />
        ))}

        {!selectedDate && (
          <div className="history-ring-container relative h-[450px]">
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
              <defs>
                <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              <ellipse
                cx="50%"
                cy="50%"
                rx="45%"
                ry="45%"
                fill="none"
                stroke="url(#ringGradient)"
                strokeWidth="2"
                strokeDasharray="8 4"
              />
            </svg>

            {recentRecords.map((dayData, index) => {
              const pos = dateCirclePositions[index];
              const hasRecords = dayData.records.length > 0;
              return (
                <div
                  key={dayData.date}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 hover:scale-110 ${
                    hasRecords ? '' : 'opacity-40 pointer-events-none'
                  }`}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  onClick={() => hasRecords && setSelectedDate(dayData.date)}
                >
                  <div
                    className={`history-ring-item flex flex-col items-center p-4 rounded-2xl shadow-lg border-2 ${
                      hasRecords
                        ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 hover:border-emerald-400'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <span className="text-sm font-medium text-gray-500">
                      {getDayOfWeek(dayData.date)}
                    </span>
                    <span className="text-lg font-bold text-gray-800 my-1">
                      {formatDate(dayData.date)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Flame size={14} className="text-orange-500" />
                      <span className="text-sm font-semibold text-orange-600">
                        {dayData.totalCalories} kcal
                      </span>
                    </div>
                    <Tag color={hasRecords ? 'success' : 'default'} className="mt-2">
                      {dayData.records.reduce((sum, r) => sum + r.items.filter(i => i.status !== 'voided').length, 0)} 条记录
                    </Tag>
                  </div>
                </div>
              );
            })}

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <p className="text-gray-400 text-sm">点击日期查看详情</p>
                <p className="text-gray-300 text-xs mt-1">选择记录一键复用</p>
              </div>
            </div>
          </div>
        )}

        {selectedDate && !selectedMeal && (
          <div className="history-fly-in">
            <div className="flex items-center gap-2 mb-4">
              <Button
                type="text"
                icon={<ChevronLeft size={16} />}
                onClick={() => setSelectedDate(null)}
              >
                返回
              </Button>
              <span className="text-lg font-semibold">
                {formatDate(selectedDate)} - 选择餐次
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {selectedDateData?.records.map((record) => {
                const mealInfo = getMealInfo(record.mealType);
                const validItems = record.items.filter((i) => i.status !== 'voided');
                return (
                  <div
                    key={record.id}
                    className="p-4 rounded-xl border-2 border-gray-100 hover:border-emerald-300 cursor-pointer transition-all hover:shadow-md hover:-translate-y-1"
                    onClick={() => setSelectedMeal(record.mealType)}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">{mealInfo.icon}</span>
                      <span className="font-semibold">{mealInfo.label}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {validItems.length} 种食物
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      <Flame size={14} className="text-orange-500" />
                      <span className="font-semibold text-orange-600">
                        {record.totalCalories} kcal
                      </span>
                    </div>
                  </div>
                );
              })}
              {selectedDateData?.records.length === 0 && (
                <div className="col-span-full">
                  <Empty description="该日期暂无记录" />
                </div>
              )}
            </div>
          </div>
        )}

        {selectedDate && selectedMeal && selectedMealData && (
          <div className="history-fly-in">
            <div className="flex items-center gap-2 mb-4">
              <Button
                type="text"
                icon={<ChevronLeft size={16} />}
                onClick={() => setSelectedMeal(null)}
              >
                返回
              </Button>
              <span className="text-lg font-semibold">
                {formatDate(selectedDate)} - {getMealInfo(selectedMeal).icon} {getMealInfo(selectedMeal).label}
              </span>
            </div>
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
              {selectedMealData.items
                .filter((item) => item.status !== 'voided')
                .map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-emerald-300 transition-all ${
                      animatingItem === item.id ? 'record-merge-effect scale-95 opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-lg">
                        🍽️
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">{item.foodName}</div>
                        <div className="text-sm text-gray-500">
                          {item.originalQuantity ?? item.quantity} {item.originalUnit ?? item.unit}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-orange-600">
                        {item.calories} kcal
                      </span>
                      <Button
                        type="primary"
                        size="small"
                        onClick={(e) => handleReuseItem(item, e)}
                        disabled={animatingItem === item.id}
                        className="bg-emerald-500 hover:bg-emerald-600"
                      >
                        {animatingItem === item.id ? <Spin size="small" /> : '复用'}
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
