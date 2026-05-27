import { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Plus, Trash2, Calendar, Clock } from 'lucide-react';
import { Card, Button, Tabs, List, Tag, Modal, Select, InputNumber, message, DatePicker } from 'antd';
import { useAppStore } from '@/store';
import { MEAL_TYPES, MealType } from '@/types';
import dayjs from 'dayjs';

const { Option } = Select;

export default function DietRecord() {
  const {
    user,
    foods,
    currentDate,
    setCurrentDate,
    getMealRecords,
    getTodayTotal,
    addDietRecord,
    deleteDietRecord,
  } = useAppStore();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');
  const [selectedFood, setSelectedFood] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(100);

  const todayTotal = getTodayTotal();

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
      quantity,
      unit: food.unit,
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

  const tabItems = MEAL_TYPES.map((meal) => {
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
              {record ? `${record.items.length} 种食物 · ${record.totalCalories} kcal` : '暂无记录'}
            </div>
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

          {record && record.items.length > 0 ? (
            <List
              dataSource={record.items}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button
                      key="delete"
                      type="text"
                      danger
                      icon={<Trash2 size={16} />}
                      onClick={() => handleDeleteItem(meal.value, item.id)}
                    />,
                  ]}
                  className="border-b border-gray-100"
                >
                  <List.Item.Meta
                    title={
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-800">{item.foodName}</span>
                        <span className="text-orange-600 font-semibold">{item.calories} kcal</span>
                      </div>
                    }
                    description={
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>
                          {item.quantity} {item.unit}
                        </span>
                        <span>蛋白质 {item.protein}g</span>
                        <span>脂肪 {item.fat}g</span>
                        <span>碳水 {item.carbs}g</span>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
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
          <Tabs defaultActiveKey="breakfast" items={tabItems} />
        </Card>
      </div>

      <Modal
        title="添加食物"
        open={addModalVisible}
        onCancel={() => setAddModalVisible(false)}
        onOk={handleAddFood}
        okText="添加"
        cancelText="取消"
        okButtonProps={{ className: 'bg-emerald-500 hover:bg-emerald-600' }}
      >
        <div className="space-y-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择食物</label>
            <Select
              value={selectedFood}
              onChange={(value) => setSelectedFood(value)}
              className="w-full"
              size="large"
              showSearch
              placeholder="搜索或选择食物"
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
                selectedFood ? foods.find((f) => f.id === selectedFood)?.unit || 'g' : 'g'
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
