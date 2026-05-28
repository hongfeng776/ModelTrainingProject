import { useState, useMemo, useCallback, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { Plus, Trash2, Calendar, Clock, Crown, Search, AlertTriangle, Info, History, ScrollText } from 'lucide-react';
import { Card, Button, Tabs, List, Tag, Modal, Select, InputNumber, message, DatePicker, Input, Alert, Empty, Badge, Divider } from 'antd';
import { useAppStore } from '@/store';
import { MealType, FOOD_CATEGORIES, FoodCategory, FOOD_CATEGORY_META, Food, FOOD_UNITS, FoodUnit, DietRecordItem } from '@/types';
import { FoodImage, optimizeImageUrl } from '@/components/FoodImage';
import { RecordItem } from '@/components/RecordItem';
import { HistoryReuseModal } from '@/components/HistoryReuseModal';
import { quickFilterByInitial, fuzzySearchFoods } from '@/utils/search';
import dayjs from 'dayjs';

const { Option } = Select;

export default function DietRecord() {
  const {
    user,
    foods,
    getFoodById,
    currentDate,
    setCurrentDate,
    getMealRecords,
    getTodayTotal,
    addDietRecord,
    deleteDietRecord,
    getMeals,
    getMealByValue,
    updateDietRecordItem,
    deleteDietRecordItem,
    voidDietRecordItem,
    getRecent7DaysRecords,
    dietRecords,
  } = useAppStore();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');
  const [selectedFood, setSelectedFood] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(100);
  const [selectedUnit, setSelectedUnit] = useState<string>('g');
  const [quantityWarning, setQuantityWarning] = useState<string | null>(null);
  const [quantityError, setQuantityError] = useState<string | null>(null);
  const [foodSearchQuery, setFoodSearchQuery] = useState('');
  const [foodCategoryFilter, setFoodCategoryFilter] = useState<FoodCategory | 'all'>('all');
  const [foodInitialFilter, setFoodInitialFilter] = useState<string>('');
  const [mergeAnimationTarget, setMergeAnimationTarget] = useState<string | null>(null);

  const handleFoodSearch = (keyword: string) => {
    if (keyword.startsWith('category:')) {
      const category = keyword.replace('category:', '') as FoodCategory;
      setFoodCategoryFilter(category);
      setFoodSearchQuery('');
      setFoodInitialFilter('');
    } else if (keyword.startsWith('initial:')) {
      const initial = keyword.replace('initial:', '');
      setFoodInitialFilter(initial);
      setFoodSearchQuery('');
      setFoodCategoryFilter('all');
    } else {
      setFoodSearchQuery(keyword);
      setFoodInitialFilter('');
    }
  };

  const handleFoodInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFoodSearchQuery(value);
    setFoodInitialFilter('');
  }, []);

  const filteredFoodOptions = useMemo(() => {
    let results: Food[] = foods;
    
    if (foodCategoryFilter !== 'all') {
      results = results.filter((f) => f.category === foodCategoryFilter);
    }
    
    if (foodSearchQuery.trim()) {
      results = fuzzySearchFoods(results, foodSearchQuery);
    }
    
    if (foodInitialFilter && foodInitialFilter !== '#') {
      results = quickFilterByInitial(results, foodInitialFilter);
    }
    
    return results.slice(0, 100);
  }, [foods, foodSearchQuery, foodCategoryFilter, foodInitialFilter]);

  const selectedFoodData = useMemo(() => {
    const food = selectedFood ? getFoodById(selectedFood) : undefined;
    if (food) {
      setSelectedUnit(food.defaultUnit || 'g');
      const defaultUnitConversion = food.unitConversions?.find(uc => uc.unit === food.defaultUnit);
      const baseWeight = defaultUnitConversion?.toGram || 1;
      if (food.baseWeightPerUnit) {
        setQuantity(1);
      } else if (baseWeight > 1) {
        setQuantity(1);
      } else {
        setQuantity(100);
      }
    }
    return food;
  }, [selectedFood, getFoodById]);

  const availableUnits = useMemo(() => {
    if (!selectedFoodData) return FOOD_UNITS.filter(u => u.value === 'g' || u.value === 'ml');
    if (selectedFoodData.unitConversions && selectedFoodData.unitConversions.length > 0) {
      return selectedFoodData.unitConversions.map(uc => {
        const unitInfo = FOOD_UNITS.find(u => u.value === uc.unit);
        return unitInfo || { value: uc.unit, label: uc.unit, type: 'weight' as const, allowsDecimal: true };
      });
    }
    return FOOD_UNITS.filter(u => u.value === 'g');
  }, [selectedFoodData]);

  const allowsDecimal = useMemo(() => {
    const unitInfo = availableUnits.find(u => u.value === selectedUnit);
    return unitInfo?.allowsDecimal ?? true;
  }, [availableUnits, selectedUnit]);

  const baseWeightInGrams = useMemo(() => {
    if (!selectedFoodData) return quantity;
    const conversion = selectedFoodData.unitConversions?.find(uc => uc.unit === selectedUnit);
    if (conversion) {
      return quantity * conversion.toGram;
    }
    return quantity;
  }, [selectedFoodData, quantity, selectedUnit]);

  const nutritionPreview = useMemo(() => {
    if (!selectedFoodData) return null;
    const multiplier = baseWeightInGrams / selectedFoodData.servingSize;
    return {
      calories: Math.round(selectedFoodData.calories * multiplier),
      protein: Math.round(selectedFoodData.protein * multiplier * 10) / 10,
      fat: Math.round(selectedFoodData.fat * multiplier * 10) / 10,
      carbs: Math.round(selectedFoodData.carbs * multiplier * 10) / 10,
    };
  }, [selectedFoodData, baseWeightInGrams]);

  useEffect(() => {
    if (!selectedFoodData || !quantity) {
      setQuantityWarning(null);
      setQuantityError(null);
      return;
    }

    const { minQuantity = 1, maxQuantity = 1000, warningThreshold } = selectedFoodData;

    if (quantity < minQuantity) {
      setQuantityError(`分量不能少于 ${minQuantity} ${selectedUnit}`);
      setQuantityWarning(null);
    } else if (quantity > maxQuantity) {
      setQuantityError(`分量不能超过 ${maxQuantity} ${selectedUnit}`);
      setQuantityWarning(null);
    } else {
      setQuantityError(null);
      if (warningThreshold && quantity > warningThreshold) {
        setQuantityWarning(`建议单次摄入不超过 ${warningThreshold} ${selectedUnit}，请注意控制分量`);
      } else {
        setQuantityWarning(null);
      }
    }
  }, [selectedFoodData, quantity, selectedUnit]);

  const mealList = useMemo(() => {
    return getMeals();
  }, [getMeals]);

  const todayTotal = getTodayTotal();

  const handleAddFood = () => {
    if (!selectedFood) {
      message.warning('请选择食物');
      return;
    }

    if (quantityError) {
      message.error(quantityError);
      return;
    }

    const food = selectedFoodData;
    if (!food) return;

    const multiplier = baseWeightInGrams / food.servingSize;
    const newItem = {
      id: Date.now().toString(),
      foodId: food.id,
      foodName: food.name,
      foodCategory: food.category,
      foodImage: food.image,
      quantity: baseWeightInGrams,
      unit: 'g',
      originalQuantity: quantity,
      originalUnit: selectedUnit,
      baseWeightInGrams,
      calories: Math.round(food.calories * multiplier),
      protein: Math.round(food.protein * multiplier * 10) / 10,
      fat: Math.round(food.fat * multiplier * 10) / 10,
      carbs: Math.round(food.carbs * multiplier * 10) / 10,
    };

    const existingRecord = getMealRecords(selectedMeal);

    if (existingRecord) {
      const updatedItems = [...existingRecord.items, newItem];
      const newTotal = updatedItems.reduce(
        (acc, item) => ({
          calories: acc.calories + item.calories,
          protein: acc.protein + item.protein,
          fat: acc.fat + item.fat,
          carbs: acc.carbs + item.carbs,
        }),
        { calories: 0, protein: 0, fat: 0, carbs: 0 }
      );

      existingRecord.items = updatedItems;
      existingRecord.totalCalories = newTotal.calories;
      existingRecord.totalProtein = newTotal.protein;
      existingRecord.totalFat = newTotal.fat;
      existingRecord.totalCarbs = newTotal.carbs;
    } else {
      addDietRecord({
        userId: user.id,
        recordDate: currentDate,
        mealType: selectedMeal,
        items: [newItem],
        totalCalories: newItem.calories,
        totalProtein: newItem.protein,
        totalFat: newItem.fat,
        totalCarbs: newItem.carbs,
      });
    }

    message.success('添加成功');
    setAddModalVisible(false);
    setSelectedFood('');
    setQuantity(100);
    setSelectedUnit('g');
    setQuantityWarning(null);
    setQuantityError(null);
  };

  const handleReuseHistoryItem = (item: DietRecordItem) => {
    setMergeAnimationTarget(item.id);
    
    setTimeout(() => {
      const newItem = {
        ...item,
        id: Date.now().toString(),
      };

      const existingRecord = getMealRecords(selectedMeal);

      if (existingRecord) {
        const updatedItems = [...existingRecord.items, newItem];
        const newTotal = updatedItems.reduce(
          (acc, i) => ({
            calories: acc.calories + i.calories,
            protein: acc.protein + i.protein,
            fat: acc.fat + i.fat,
            carbs: acc.carbs + i.carbs,
          }),
          { calories: 0, protein: 0, fat: 0, carbs: 0 }
        );
        existingRecord.items = updatedItems;
        existingRecord.totalCalories = newTotal.calories;
        existingRecord.totalProtein = newTotal.protein;
        existingRecord.totalFat = newTotal.fat;
        existingRecord.totalCarbs = newTotal.carbs;
      } else {
        addDietRecord({
          userId: user?.id || '1',
          recordDate: currentDate,
          mealType: selectedMeal,
          items: [newItem],
          totalCalories: newItem.calories,
          totalProtein: newItem.protein,
          totalFat: newItem.fat,
          totalCarbs: newItem.carbs,
        });
      }

      setMergeAnimationTarget(null);
    }, 500);
  };

  const handleDeleteItem = (mealType: MealType, itemId: string) => {
    const record = getMealRecords(mealType);
    if (!record) return;

    record.items = record.items.filter((item) => item.id !== itemId);

    if (record.items.length === 0) {
      deleteDietRecord(record.id);
    } else {
      const newTotal = record.items.reduce(
        (acc, item) => ({
          calories: acc.calories + item.calories,
          protein: acc.protein + item.protein,
          fat: acc.fat + item.fat,
          carbs: acc.carbs + item.carbs,
        }),
        { calories: 0, protein: 0, fat: 0, carbs: 0 }
      );
      record.totalCalories = newTotal.calories;
      record.totalProtein = newTotal.protein;
      record.totalFat = newTotal.fat;
      record.totalCarbs = newTotal.carbs;
    }
    message.success('已删除');
  };

  const nutrientChartOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}g ({d}%)',
    },
    legend: {
      bottom: 0,
      data: ['蛋白质', '脂肪', '碳水'],
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '40%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        data: [
          { value: todayTotal.protein, name: '蛋白质', itemStyle: { color: '#3B82F6' } },
          { value: todayTotal.fat, name: '脂肪', itemStyle: { color: '#F59E0B' } },
          { value: todayTotal.carbs, name: '碳水', itemStyle: { color: '#8B5CF6' } },
        ],
      },
    ],
  };

  const tabItems = mealList.map((meal) => {
    const record = getMealRecords(meal.value);

    return {
      key: meal.value,
      label: (
        <span className="flex items-center gap-2">
          {meal.icon} {meal.label}
          {record && record.items.length > 0 && (
            <Tag color="success" className="ml-1">
              {record.totalCalories} kcal
            </Tag>
          )}
        </span>
      ),
      children: (
        <div>
          <div className="flex justify-between items-center mb-4">
            <div className="text-gray-500">
              {record ? `${record.items.filter(i => i.status !== 'voided').length} 种食物 · ${record.totalCalories} kcal` : '暂无记录'}
            </div>
            <div className="flex gap-2">
              <Button
                icon={<History size={16} />}
                onClick={() => {
                  setSelectedMeal(meal.value);
                  setHistoryModalVisible(true);
                }}
              >
                历史复用
              </Button>
              <Button
                type="primary"
                icon={<Plus size={16} />}
                onClick={() => {
                  setSelectedMeal(meal.value);
                  setAddModalVisible(true);
                }}
                className="bg-emerald-500 hover:bg-emerald-600"
              >
                添加食物
              </Button>
            </div>
          </div>

          {record && record.items.filter(i => i.status !== 'voided').length > 0 ? (
            <div className="space-y-3 group">
              {record.items
                .filter(item => item.status !== 'voided')
                .map((item, index) => (
                  <RecordItem
                    key={item.id}
                    item={item}
                    mealType={meal.value}
                    recordId={record.id}
                    index={index}
                    onUpdate={updateDietRecordItem}
                    onDelete={deleteDietRecordItem}
                    onVoid={voidDietRecordItem}
                    getFoodById={getFoodById}
                  />
                ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Clock size={48} className="mx-auto mb-3 opacity-50" />
              <p>还没有添加任何食物</p>
              <p className="text-sm mt-1">点击上方按钮开始记录</p>
            </div>
          )}
        </div>
      ),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">饮食记录</h1>
        <div className="flex items-center gap-2">
          <DatePicker
            value={dayjs(currentDate)}
            onChange={(date) => date && setCurrentDate(date.format('YYYY-MM-DD'))}
            className="w-40"
            format="YYYY-MM-DD"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="col-span-1 border-0 shadow-md">
          <div className="text-center">
            <p className="text-gray-500 text-sm">今日总热量</p>
            <p className="text-3xl font-bold text-orange-600 mt-1">{todayTotal.calories}</p>
            <p className="text-gray-400 text-sm">kcal</p>
          </div>
        </Card>
        <Card className="col-span-1 border-0 shadow-md">
          <div className="text-center">
            <p className="text-gray-500 text-sm">蛋白质</p>
            <p className="text-3xl font-bold text-blue-600 mt-1">{todayTotal.protein}</p>
            <p className="text-gray-400 text-sm">g</p>
          </div>
        </Card>
        <Card className="col-span-1 border-0 shadow-md">
          <div className="text-center">
            <p className="text-gray-500 text-sm">脂肪</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{todayTotal.fat}</p>
            <p className="text-gray-400 text-sm">g</p>
          </div>
        </Card>
        <Card className="col-span-1 border-0 shadow-md">
          <div className="text-center">
            <p className="text-gray-500 text-sm">碳水化合物</p>
            <p className="text-3xl font-bold text-purple-600 mt-1">{todayTotal.carbs}</p>
            <p className="text-gray-400 text-sm">g</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="今日营养素分布" className="col-span-1 border-0 shadow-md">
          <ReactECharts option={nutrientChartOption} style={{ height: '240px' }} opts={{ renderer: 'svg' }} />
        </Card>

        <Card title="餐次记录" className="col-span-2 border-0 shadow-md">
          <Tabs defaultActiveKey={mealList[0]?.value || 'breakfast'} items={tabItems} />
        </Card>
      </div>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <span>添加食物到</span>
            <Select
              value={selectedMeal}
              onChange={setSelectedMeal}
              size="small"
              className="w-32"
            >
              {mealList.map((meal) => (
                <Option key={meal.value} value={meal.value}>
                  <span className="flex items-center gap-1">
                    {meal.icon} {meal.label}
                  </span>
                </Option>
              ))}
            </Select>
          </div>
        }
        open={addModalVisible}
        onCancel={() => {
          setAddModalVisible(false);
          setFoodSearchQuery('');
          setFoodCategoryFilter('all');
          setFoodInitialFilter('');
          setSelectedFood('');
        }}
        onOk={handleAddFood}
        okText="添加"
        cancelText="取消"
        okButtonProps={{ className: 'bg-emerald-500 hover:bg-emerald-600' }}
        width={600}
      >
        <div className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">搜索食物</label>
            <Input.Search
              value={foodSearchQuery}
              onChange={handleFoodInputChange}
              onSearch={handleFoodSearch}
              placeholder="搜索名称、拼音或首字母（如dm找大米）..."
              allowClear
              enterButton
              size="large"
              className="w-full"
              prefix={<Search size={18} className="text-gray-400" />}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">分类筛选</label>
            <div className="flex flex-wrap gap-2">
              <Tag.CheckableTag
                checked={foodCategoryFilter === 'all'}
                onChange={() => {
                  setFoodCategoryFilter('all');
                  setFoodInitialFilter('');
                }}
                className="px-3 py-1 cursor-pointer"
              >
                全部
              </Tag.CheckableTag>
              {FOOD_CATEGORIES.map((cat) => (
                <Tag.CheckableTag
                  key={cat}
                  checked={foodCategoryFilter === cat}
                  onChange={() => {
                    setFoodCategoryFilter(cat);
                    setFoodInitialFilter('');
                  }}
                  className="px-3 py-1 cursor-pointer"
                  style={{
                    backgroundColor: foodCategoryFilter === cat 
                      ? FOOD_CATEGORY_META[cat]?.color + '20' 
                      : undefined,
                    borderColor: FOOD_CATEGORY_META[cat]?.color,
                    color: foodCategoryFilter === cat 
                      ? FOOD_CATEGORY_META[cat]?.color 
                      : undefined,
                  }}
                >
                  <span className="flex items-center gap-1">
                    <span style={{ color: FOOD_CATEGORY_META[cat]?.color }}>
                      {FOOD_CATEGORY_META[cat]?.icon}
                    </span>
                    {cat}
                  </span>
                </Tag.CheckableTag>
              ))}
            </div>
          </div>

          {foodInitialFilter && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div className="text-sm text-blue-700 flex items-center justify-between">
                <span>按拼音首字母筛选: <strong>{foodInitialFilter}</strong></span>
                <Button 
                  type="text" 
                  size="small" 
                  onClick={() => setFoodInitialFilter('')}
                  className="text-blue-600 h-auto p-0"
                >
                  清除筛选
                </Button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择食物 
              <span className="text-gray-400 font-normal ml-2">
                (显示前 {filteredFoodOptions.length} 条结果
                {foodSearchQuery && ` · 搜索: "${foodSearchQuery}"`}
                {foodCategoryFilter !== 'all' && ` · 分类: ${foodCategoryFilter}`}
                )
              </span>
            </label>
            <Select
              value={selectedFood}
              onChange={(value) => setSelectedFood(value)}
              className="w-full"
              size="large"
              placeholder="请选择食物"
              listHeight={300}
            >
              {filteredFoodOptions.map((food) => (
                <Option key={food.id} value={food.id}>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      {food.name}
                      {food.isOfficial && (
                        <Tag color="gold" icon={<Crown size={10} />}>官方</Tag>
                      )}
                      {food.isCustom && <Tag color="purple">自定义</Tag>}
                    </span>
                    <span className="text-gray-500 text-sm">
                      {food.calories}kcal/{food.servingSize}{food.unit}
                    </span>
                  </div>
                </Option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">食用量</label>
            <div className="flex gap-2">
              <InputNumber
                value={quantity}
                onChange={(value) => value !== null && setQuantity(Number(value))}
                className="flex-1"
                size="large"
                min={selectedFoodData?.minQuantity || 1}
                max={selectedFoodData?.maxQuantity || 99999}
                step={allowsDecimal ? 0.1 : 1}
                precision={allowsDecimal ? 1 : 0}
                status={quantityError ? 'error' : undefined}
              />
              <Select
                value={selectedUnit}
                onChange={(value) => setSelectedUnit(value)}
                className="w-28"
                size="large"
                disabled={!selectedFoodData}
              >
                {availableUnits.map((unit) => (
                  <Option key={unit.value} value={unit.value}>
                    {unit.label}
                  </Option>
                ))}
              </Select>
            </div>
            {quantityError && (
              <div className="mt-2 flex items-center gap-1 text-red-500 text-sm">
                <AlertTriangle size={14} />
                {quantityError}
              </div>
            )}
            {quantityWarning && (
              <Alert
                message={quantityWarning}
                type="warning"
                showIcon
                icon={<AlertTriangle size={14} />}
                className="mt-2"
                style={{ padding: '8px 12px', fontSize: '13px' }}
              />
            )}
          </div>

          {selectedFoodData && (
            <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border border-emerald-100">
              <div className="flex items-start gap-3">
                <FoodImage
                  src={optimizeImageUrl(selectedFoodData.image || '', 'small')}
                  alt={selectedFoodData.name}
                  category={selectedFoodData.category}
                  size="md"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-800">{selectedFoodData.name}</span>
                    <Tag color={FOOD_CATEGORY_META[selectedFoodData.category as FoodCategory]?.color}>
                      {selectedFoodData.category}
                    </Tag>
                  </div>
                  <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                    <Info size={12} />
                    每 {selectedFoodData.servingSize}{selectedFoodData.unit} 营养成分
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">热量</span>
                      <p className="font-semibold text-orange-600">{selectedFoodData.calories} kcal</p>
                    </div>
                    <div>
                      <span className="text-gray-500">蛋白质</span>
                      <p className="font-semibold text-blue-600">{selectedFoodData.protein}g</p>
                    </div>
                    <div>
                      <span className="text-gray-500">脂肪</span>
                      <p className="font-semibold text-amber-600">{selectedFoodData.fat}g</p>
                    </div>
                    <div>
                      <span className="text-gray-500">碳水</span>
                      <p className="font-semibold text-purple-600">{selectedFoodData.carbs}g</p>
                    </div>
                  </div>
                  {nutritionPreview && (
                    <div className="mt-3 pt-3 border-t border-emerald-200">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-gray-600">
                          本次摄入 ({quantity} {selectedUnit} = <span className="text-emerald-600 font-medium">{baseWeightInGrams.toFixed(1)}g</span>):
                        </p>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-sm">
                        <div className="bg-white rounded-lg p-2 text-center">
                          <span className="text-gray-500 text-xs">热量</span>
                          <p className="font-bold text-orange-600 text-lg">{nutritionPreview.calories} <span className="text-xs font-normal">kcal</span></p>
                        </div>
                        <div className="bg-white rounded-lg p-2 text-center">
                          <span className="text-gray-500 text-xs">蛋白质</span>
                          <p className="font-bold text-blue-600 text-lg">{nutritionPreview.protein} <span className="text-xs font-normal">g</span></p>
                        </div>
                        <div className="bg-white rounded-lg p-2 text-center">
                          <span className="text-gray-500 text-xs">脂肪</span>
                          <p className="font-bold text-amber-600 text-lg">{nutritionPreview.fat} <span className="text-xs font-normal">g</span></p>
                        </div>
                        <div className="bg-white rounded-lg p-2 text-center">
                          <span className="text-gray-500 text-xs">碳水</span>
                          <p className="font-bold text-purple-600 text-lg">{nutritionPreview.carbs} <span className="text-xs font-normal">g</span></p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      <HistoryReuseModal
        open={historyModalVisible}
        onClose={() => setHistoryModalVisible(false)}
        recentRecords={getRecent7DaysRecords()}
        meals={mealList}
        onReuseItem={handleReuseHistoryItem}
      />
    </div>
  );
}
