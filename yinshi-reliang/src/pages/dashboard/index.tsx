import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import { Plus, TrendingUp, Flame, Utensils, Beef, Droplets, Wheat, Sun, Moon, Coffee, Apple, Activity, Heart, Zap, Scale } from 'lucide-react';
import { Card, Button, Progress, Modal, Select, InputNumber, message, Tooltip } from 'antd';
import { useAppStore } from '@/store';
import { calculateDailyProgress, getBMIStatus } from '@/utils/calculator';
import { Food, MealType, MEAL_TYPES } from '@/types';
import dayjs from 'dayjs';

const { Option } = Select;

const nutrientIcons = {
  protein: Beef,
  fat: Droplets,
  carbs: Wheat,
};

const nutrientColors = {
  protein: '#3B82F6',
  fat: '#F59E0B',
  carbs: '#8B5CF6',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    user,
    foods,
    nutritionGoal,
    weeklyStats,
    currentDate,
    getTodayTotal,
    getMealRecords,
    addDietRecord,
    getUserBMRInfo,
  } = useAppStore();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');
  const [selectedFood, setSelectedFood] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(100);

  const todayTotal = getTodayTotal();
  const bmrInfo = getUserBMRInfo();
  const bmiStatus = bmrInfo.bmi > 0 ? getBMIStatus(bmrInfo.bmi) : null;

  const caloriesProgress = calculateDailyProgress(todayTotal.calories, nutritionGoal.targetCalories);
  const proteinProgress = calculateDailyProgress(todayTotal.protein, nutritionGoal.targetProtein);
  const fatProgress = calculateDailyProgress(todayTotal.fat, nutritionGoal.targetFat);
  const carbsProgress = calculateDailyProgress(todayTotal.carbs, nutritionGoal.targetCarbs);

  const handleAddFood = () => {
    if (!selectedFood) {
      message.warning('请选择食物');
      return;
    }

    const food = foods.find((f) => f.id === selectedFood);
    if (!food) return;

    const multiplier = quantity / food.servingSize;
    const newItem = {
      id: Date.now().toString(),
      foodId: food.id,
      foodName: food.name,
      foodCategory: food.category,
      foodImage: food.image,
      quantity,
      unit: food.unit,
      originalQuantity: quantity,
      originalUnit: food.defaultUnit || food.unit,
      baseWeightInGrams: quantity,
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
  };

  const trendChartOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e5e7eb',
      textStyle: { color: '#374151' },
    },
    legend: {
      data: ['热量摄入', '目标热量'],
      top: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: weeklyStats.map((s) => dayjs(s.date).format('MM-DD')),
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisLabel: { color: '#6b7280' },
    },
    yAxis: {
      type: 'value',
      name: 'kcal',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: { color: '#6b7280' },
    },
    series: [
      {
        name: '热量摄入',
        type: 'line',
        smooth: true,
        data: weeklyStats.map((s) => s.calories),
        lineStyle: { color: '#10B981', width: 3 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0.05)' },
            ],
          },
        },
        itemStyle: { color: '#10B981' },
      },
      {
        name: '目标热量',
        type: 'line',
        smooth: true,
        lineStyle: { color: '#EF4444', type: 'dashed', width: 2 },
        data: Array(7).fill(nutritionGoal.targetCalories),
        itemStyle: { color: '#EF4444' },
      },
    ],
  };

  const mealIcons = {
    breakfast: Coffee,
    lunch: Sun,
    dinner: Moon,
    snack: Apple,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">今日概览</h1>
          <p className="text-gray-500 mt-1">
            {dayjs(currentDate).format('YYYY年MM月DD日')} · 继续保持健康饮食！
          </p>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<Plus size={18} />}
          onClick={() => setAddModalVisible(true)}
          className="bg-emerald-500 hover:bg-emerald-600 h-11 px-6"
        >
          记录饮食
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="col-span-1 border-0 shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 text-sm">今日热量</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">
                {todayTotal.calories}
                <span className="text-base font-normal text-gray-400 ml-1">kcal</span>
              </p>
              <p className="text-sm text-gray-500 mt-1">
                目标 {nutritionGoal.targetCalories} kcal
              </p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center">
              <Flame className="text-white" size={24} />
            </div>
          </div>
          <Progress
            percent={caloriesProgress.percentage}
            showInfo={false}
            strokeColor={{
              '0%': '#F59E0B',
              '100%': '#EF4444',
            }}
            trailColor="#E5E7EB"
            className="mt-4"
          />
          <p className="text-xs text-gray-500 mt-2">
            {caloriesProgress.status === 'exceed'
              ? `已超出 ${Math.abs(nutritionGoal.targetCalories - todayTotal.calories)} kcal`
              : `还可摄入 ${caloriesProgress.remaining} kcal`}
          </p>
        </Card>

        {(['protein', 'fat', 'carbs'] as const).map((nutrient) => {
          const Icon = nutrientIcons[nutrient];
          const progress =
            nutrient === 'protein'
              ? proteinProgress
              : nutrient === 'fat'
              ? fatProgress
              : carbsProgress;
          const current =
            nutrient === 'protein'
              ? todayTotal.protein
              : nutrient === 'fat'
              ? todayTotal.fat
              : todayTotal.carbs;
          const target =
            nutrient === 'protein'
              ? nutritionGoal.targetProtein
              : nutrient === 'fat'
              ? nutritionGoal.targetFat
              : nutritionGoal.targetCarbs;
          const label = nutrient === 'protein' ? '蛋白质' : nutrient === 'fat' ? '脂肪' : '碳水';

          return (
            <Card key={nutrient} className="col-span-1 border-0 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{label}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">
                    {current}
                    <span className="text-sm font-normal text-gray-400 ml-1">g</span>
                  </p>
                  <p className="text-sm text-gray-500 mt-1">目标 {target} g</p>
                </div>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${nutrientColors[nutrient]}20` }}
                >
                  <Icon style={{ color: nutrientColors[nutrient] }} size={20} />
                </div>
              </div>
              <Progress
                percent={progress.percentage}
                showInfo={false}
                strokeColor={nutrientColors[nutrient]}
                trailColor="#E5E7EB"
                className="mt-4"
                size="small"
              />
            </Card>
          );
        })}
      </div>

      <Card
        className="border-0 shadow-md"
        styles={{ body: { padding: 0 } }}
      >
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg p-5 text-white">
          <div className="flex items-center gap-2 mb-4">
            <Heart size={20} />
            <h3 className="text-lg font-semibold">基础代谢参考</h3>
            <Tooltip title="根据您的性别、年龄、身高、体重自动测算，基于Mifflin-St Jeor公式">
              <span className="ml-1 text-emerald-200 text-xs cursor-help border border-emerald-300 rounded-full px-2 py-0.5">?</span>
            </Tooltip>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap size={16} className="text-yellow-200" />
                <span className="text-emerald-100 text-sm">基础代谢率</span>
              </div>
              <p className="text-2xl font-bold">{bmrInfo.bmr}</p>
              <p className="text-emerald-200 text-xs mt-1">kcal/天</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Activity size={16} className="text-blue-200" />
                <span className="text-emerald-100 text-sm">每日总消耗</span>
              </div>
              <p className="text-2xl font-bold">{bmrInfo.tdee}</p>
              <p className="text-emerald-200 text-xs mt-1">kcal/天</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Flame size={16} className="text-orange-200" />
                <span className="text-emerald-100 text-sm">参考摄入热量</span>
              </div>
              <p className="text-2xl font-bold">{bmrInfo.referenceCalories}</p>
              <p className="text-emerald-200 text-xs mt-1">kcal/天</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Scale size={16} className="text-purple-200" />
                <span className="text-emerald-100 text-sm">BMI 指数</span>
              </div>
              <p className="text-2xl font-bold">{bmrInfo.bmi}</p>
              {bmiStatus && (
                <p className="text-emerald-200 text-xs mt-1">{bmiStatus.status}</p>
              )}
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-emerald-100 text-sm">今日摄入</span>
              </div>
              <p className="text-2xl font-bold">{todayTotal.calories}</p>
              <p className="text-emerald-200 text-xs mt-1">
                {bmrInfo.referenceCalories > 0
                  ? `参考 ${Math.round((todayTotal.calories / bmrInfo.referenceCalories) * 100)}%`
                  : 'kcal/天'}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-4 text-sm text-emerald-100">
            <span>数据基于: {user?.gender === 'male' ? '男' : '女'} · {user?.age}岁 · {user?.height}cm · {user?.weight}kg</span>
            <span className="text-emerald-200">|</span>
            <span>基础代谢为静息状态下维持生命所需的最低热量</span>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          title={
            <div className="flex items-center gap-2">
              <Utensils size={18} className="text-emerald-500" />
              <span className="font-semibold">今日餐次</span>
            </div>
          }
          className="col-span-1 border-0 shadow-md"
          extra={
            <Button type="link" size="small" onClick={() => navigate('/diet/record')}>
              查看全部
            </Button>
          }
        >
          <div className="space-y-4">
            {MEAL_TYPES.map((meal) => {
              const MealIcon = mealIcons[meal.value];
              const record = getMealRecords(meal.value);
              const hasItems = record && record.items.length > 0;

              return (
                <div
                  key={meal.value}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    hasItems
                      ? 'border-emerald-100 bg-emerald-50 hover:border-emerald-200'
                      : 'border-gray-100 bg-gray-50 hover:border-gray-200'
                  }`}
                  onClick={() => {
                    setSelectedMeal(meal.value);
                    setAddModalVisible(true);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{meal.icon}</span>
                      <div>
                        <p className="font-medium text-gray-800">{meal.label}</p>
                        <p className="text-sm text-gray-500">
                          {hasItems
                            ? `${record?.totalCalories} kcal · ${record?.items.length}种食物`
                            : '点击添加食物'}
                        </p>
                      </div>
                    </div>
                    {!hasItems && <Plus size={20} className="text-gray-400" />}
                  </div>
                  {hasItems && record && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {record.items.slice(0, 3).map((item) => (
                        <span
                          key={item.id}
                          className="px-2 py-1 bg-white rounded-md text-xs text-gray-600"
                        >
                          {item.foodName}
                        </span>
                      ))}
                      {record.items.length > 3 && (
                        <span className="px-2 py-1 bg-white rounded-md text-xs text-gray-500">
                          +{record.items.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card
          title={
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-blue-500" />
              <span className="font-semibold">近7天趋势</span>
            </div>
          }
          className="col-span-2 border-0 shadow-md"
        >
          <ReactECharts
            option={trendChartOption}
            style={{ height: '280px' }}
            opts={{ renderer: 'svg' }}
          />
        </Card>
      </div>

      <Modal
        title="添加饮食记录"
        open={addModalVisible}
        onCancel={() => setAddModalVisible(false)}
        onOk={handleAddFood}
        okText="添加"
        cancelText="取消"
        okButtonProps={{ className: 'bg-emerald-500 hover:bg-emerald-600' }}
      >
        <div className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择餐次</label>
            <Select
              value={selectedMeal}
              onChange={(value) => setSelectedMeal(value)}
              className="w-full"
              size="large"
            >
              {MEAL_TYPES.map((meal) => (
                <Option key={meal.value} value={meal.value}>
                  {meal.icon} {meal.label}
                </Option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择食物</label>
            <Select
              value={selectedFood}
              onChange={(value) => setSelectedFood(value)}
              className="w-full"
              size="large"
              showSearch
              placeholder="搜索或选择食物"
              filterOption={(input, option) =>
                String(option?.children)?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {foods.map((food) => (
                <Option key={food.id} value={food.id}>
                  {food.name} ({food.calories}kcal/{food.servingSize}{food.unit})
                </Option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">食用量</label>
            <InputNumber
              value={quantity}
              onChange={(value) => value && setQuantity(value)}
              className="w-full"
              size="large"
              min={1}
              addonAfter={
                selectedFood
                  ? foods.find((f) => f.id === selectedFood)?.unit || 'g'
                  : 'g'
              }
            />
          </div>
          {selectedFood && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                预计摄入:{' '}
                <span className="font-semibold text-emerald-600">
                  {Math.round(
                    (foods.find((f) => f.id === selectedFood)?.calories || 0) *
                      (quantity / (foods.find((f) => f.id === selectedFood)?.servingSize || 100))
                  )}
                </span>{' '}
                kcal
              </p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
