import { useState, useRef, useEffect } from 'react';
import { Edit3, Trash2, Ban, Check, X, RotateCcw } from 'lucide-react';
import { Button, InputNumber, Select, Tag, message } from 'antd';
import { DietRecordItem, Food, FOOD_UNITS, FoodUnit } from '@/types';
import { FoodImage, optimizeImageUrl } from './FoodImage';

const { Option } = Select;

interface RecordItemProps {
  item: DietRecordItem;
  mealType: string;
  recordId: string;
  index: number;
  onUpdate: (recordId: string, itemId: string, updates: Partial<DietRecordItem>) => void;
  onDelete: (recordId: string, itemId: string) => void;
  onVoid: (recordId: string, itemId: string) => void;
  getFoodById: (id: string) => Food | undefined;
}

export function RecordItem({
  item,
  mealType,
  recordId,
  index,
  onUpdate,
  onDelete,
  onVoid,
  getFoodById,
}: RecordItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editQuantity, setEditQuantity] = useState(item.originalQuantity || item.quantity);
  const [editUnit, setEditUnit] = useState(item.originalUnit || item.unit);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showParticles, setShowParticles] = useState<{ x: number; y: number }[]>([]);
  const [isVoided, setIsVoided] = useState(item.status === 'voided');
  const [showVoidStamp, setShowVoidStamp] = useState(false);
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);
  const particleContainerRef = useRef<HTMLDivElement>(null);

  const food = getFoodById(item.foodId);
  const availableUnits = food?.unitConversions?.length
    ? food.unitConversions.map((uc) => {
        const unitInfo = FOOD_UNITS.find((u) => u.value === uc.unit);
        return unitInfo || { value: uc.unit, label: uc.unit, type: 'weight' as const, allowsDecimal: true };
      })
    : FOOD_UNITS.filter((u) => u.value === 'g');

  const allowsDecimal = availableUnits.find((u) => u.value === editUnit)?.allowsDecimal ?? true;

  const calcNutrition = (qty: number, unit: string) => {
    if (!food) return null;
    const conversion = food.unitConversions?.find((uc) => uc.unit === unit);
    const baseWeight = conversion ? qty * conversion.toGram : qty;
    const multiplier = baseWeight / food.servingSize;
    return {
      baseWeight,
      calories: Math.round(food.calories * multiplier),
      protein: Math.round(food.protein * multiplier * 10) / 10,
      fat: Math.round(food.fat * multiplier * 10) / 10,
      carbs: Math.round(food.carbs * multiplier * 10) / 10,
    };
  };

  const handleEditClick = () => {
    if (isVoided || isAnimating) return;
    setIsAnimating(true);
    setIsEditing(true);
    setEditQuantity(item.originalQuantity || item.quantity);
    setEditUnit(item.originalUnit || item.unit);
    setTimeout(() => {
      setShowEditPanel(true);
      setIsAnimating(false);
    }, 100);
  };

  const handleSaveEdit = () => {
    const nutrition = calcNutrition(editQuantity, editUnit);
    if (!nutrition) return;

    onUpdate(recordId, item.id, {
      quantity: nutrition.baseWeight,
      unit: 'g',
      originalQuantity: editQuantity,
      originalUnit: editUnit,
      baseWeightInGrams: nutrition.baseWeight,
      calories: nutrition.calories,
      protein: nutrition.protein,
      fat: nutrition.fat,
      carbs: nutrition.carbs,
    });

    setShowEditPanel(false);
    setTimeout(() => {
      setIsEditing(false);
    }, 300);
    message.success('记录已更新');
  };

  const handleCancelEdit = () => {
    setShowEditPanel(false);
    setTimeout(() => {
      setIsEditing(false);
    }, 300);
  };

  const handleDeleteClick = () => {
    if (isAnimating) return;
    setIsAnimating(true);

    if (itemRef.current) {
      const rect = itemRef.current.getBoundingClientRect();
      const particles: { x: number; y: number }[] = [];
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const distance = 50 + Math.random() * 50;
        particles.push({
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
        });
      }
      setShowParticles(particles);
    }

    setIsDeleting(true);
    setTimeout(() => {
      onDelete(recordId, item.id);
      setIsAnimating(false);
    }, 800);
  };

  const handleVoidClick = () => {
    if (isVoided || isAnimating) return;
    setIsAnimating(true);
    setShowVoidStamp(true);
    setTimeout(() => {
      setIsVoided(true);
      onVoid(recordId, item.id);
      setIsAnimating(false);
      message.info('记录已作废');
    }, 600);
  };

  const itemClass = `
    relative p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-all
    record-item-slide-in
    ${isEditing ? 'record-item-editing bg-blue-50/30' : ''}
    ${isDeleting ? 'record-item-deleting pointer-events-none' : ''}
    ${isVoided ? 'record-item-voided' : ''}
  `;

  return (
    <div
      ref={itemRef}
      className={itemClass}
      style={{ animationDelay: `${index * 0.08}s` }}
    >
      {isVoided && showVoidStamp && (
        <div className="void-stamp">
          已作废
        </div>
      )}

      {showParticles.length > 0 && (
        <div ref={particleContainerRef} className="absolute inset-0 overflow-visible pointer-events-none z-20">
          {showParticles.map((p, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: '50%',
                top: '50%',
                backgroundColor: ['#f97316', '#22c55e', '#3b82f6', '#eab308'][i % 4],
                ['--tx' as any]: `${p.x}px`,
                ['--ty' as any]: `${p.y}px`,
              }}
            />
          ))}
        </div>
      )}

      <div className="flex items-start gap-3">
        <FoodImage
          src={optimizeImageUrl(food?.image || '', 'small')}
          alt={item.foodName}
          category={item.foodCategory}
          size="md"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-gray-800">{item.foodName}</span>
                {isVoided && (
                  <Tag color="default" className="text-xs">已作废</Tag>
                )}
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-500 flex-wrap">
                <span className="flex items-center gap-1">
                  <span className="font-medium">
                    {item.originalQuantity ?? item.quantity} {item.originalUnit ?? item.unit}
                  </span>
                  {item.originalUnit && item.originalUnit !== 'g' && (
                    <span className="text-gray-400 text-xs">
                      (= {item.baseWeightInGrams?.toFixed(1) ?? item.quantity}g)
                    </span>
                  )}
                </span>
                <span>蛋白质 {item.protein}g</span>
                <span>脂肪 {item.fat}g</span>
                <span>碳水 {item.carbs}g</span>
              </div>
            </div>
            <span className="text-orange-600 font-semibold whitespace-nowrap">
              {item.calories} kcal
            </span>
          </div>

          {!isVoided && !isEditing && (
            <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                type="text"
                size="small"
                icon={<Edit3 size={14} className="text-blue-500" />}
                onClick={handleEditClick}
              >
                编辑
              </Button>
              <Button
                type="text"
                size="small"
                danger
                icon={<Trash2 size={14} />}
                onClick={handleDeleteClick}
              >
                删除
              </Button>
              <Button
                type="text"
                size="small"
                icon={<Ban size={14} className="text-gray-500" />}
                onClick={handleVoidClick}
              >
                作废
              </Button>
            </div>
          )}
        </div>
      </div>

      {isEditing && (
        <div className={`mt-3 pt-3 border-t border-blue-100 ${showEditPanel ? 'edit-panel-expand' : 'edit-panel-collapse'}`}>
          {showEditPanel && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1 block">分量</label>
                  <InputNumber
                    value={editQuantity}
                    onChange={(v) => v !== null && setEditQuantity(Number(v))}
                    min={food?.minQuantity || 1}
                    max={food?.maxQuantity || 99999}
                    step={allowsDecimal ? 0.1 : 1}
                    precision={allowsDecimal ? 1 : 0}
                    className="w-full"
                  />
                </div>
                <div className="w-28">
                  <label className="text-xs text-gray-500 mb-1 block">单位</label>
                  <Select
                    value={editUnit}
                    onChange={setEditUnit}
                    className="w-full"
                  >
                    {availableUnits.map((unit) => (
                      <Option key={unit.value} value={unit.value}>
                        {unit.label}
                      </Option>
                    ))}
                  </Select>
                </div>
              </div>

              {calcNutrition(editQuantity, editUnit) && (
                <div className="grid grid-cols-4 gap-2 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg">
                  <div className="text-center">
                    <span className="text-xs text-gray-500">热量</span>
                    <p className="font-bold text-orange-600">{calcNutrition(editQuantity, editUnit)?.calories} kcal</p>
                  </div>
                  <div className="text-center">
                    <span className="text-xs text-gray-500">蛋白质</span>
                    <p className="font-bold text-blue-600">{calcNutrition(editQuantity, editUnit)?.protein}g</p>
                  </div>
                  <div className="text-center">
                    <span className="text-xs text-gray-500">脂肪</span>
                    <p className="font-bold text-amber-600">{calcNutrition(editQuantity, editUnit)?.fat}g</p>
                  </div>
                  <div className="text-center">
                    <span className="text-xs text-gray-500">碳水</span>
                    <p className="font-bold text-purple-600">{calcNutrition(editQuantity, editUnit)?.carbs}g</p>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button size="small" icon={<X size={14} />} onClick={handleCancelEdit}>
                  取消
                </Button>
                <Button
                  type="primary"
                  size="small"
                  icon={<Check size={14} />}
                  onClick={handleSaveEdit}
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  保存
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
