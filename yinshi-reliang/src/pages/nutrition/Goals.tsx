import { useState } from 'react';
import { Target, Edit2, RefreshCw, TrendingDown, TrendingUp, Activity } from 'lucide-react';
import { Card, Form, InputNumber, Button, Switch, message, Select } from 'antd';
import { useAppStore } from '@/store';
import { calculateTDEE, calculateNutrientGoals } from '@/utils/calculator';
import { ACTIVITY_LEVELS } from '@/types';

const { Option } = Select;

export default function NutritionGoals() {
  const { user, nutritionGoal, updateNutritionGoal, updateUser } = useAppStore();
  const [editing, setEditing] = useState(false);
  const [autoCalculate, setAutoCalculate] = useState(true);
  const [form] = Form.useForm();

  const tdee = calculateTDEE(user);
  const autoGoals = calculateNutrientGoals(tdee);

  const handleSave = (values: any) => {
    updateNutritionGoal(values);
    setEditing(false);
    message.success('营养目标已更新');
  };

  const handleAutoCalculate = () => {
    form.setFieldsValue({
      targetCalories: tdee,
      targetProtein: autoGoals.protein,
      targetFat: autoGoals.fat,
      targetCarbs: autoGoals.carbs,
    });
    message.success('已自动计算目标');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">营养目标</h1>
        <Button
          type="primary"
          icon={<Edit2 size={16} />}
          onClick={() => setEditing(!editing)}
          className="bg-emerald-500 hover:bg-emerald-600"
        >
          {editing ? '取消' : '编辑目标'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="col-span-2 border-0 shadow-md">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">目标设置</h2>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">自动计算</span>
              <Switch
                checked={autoCalculate}
                onChange={setAutoCalculate}
                disabled={!editing}
              />
            </div>
          </div>

          <Form
            form={form}
            layout="vertical"
            initialValues={nutritionGoal}
            onFinish={handleSave}
            disabled={!editing}
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Form.Item
                name="targetCalories"
                label="每日热量目标 (kcal)"
                rules={[{ required: true }]}
              >
                <InputNumber size="large" min={1000} max={5000} className="w-full" />
              </Form.Item>
              <Form.Item
                name="targetProtein"
                label="蛋白质目标 (g)"
                rules={[{ required: true }]}
              >
                <InputNumber size="large" min={20} max={300} className="w-full" />
              </Form.Item>
              <Form.Item
                name="targetFat"
                label="脂肪目标 (g)"
                rules={[{ required: true }]}
              >
                <InputNumber size="large" min={20} max={200} className="w-full" />
              </Form.Item>
              <Form.Item
                name="targetCarbs"
                label="碳水目标 (g)"
                rules={[{ required: true }]}
              >
                <InputNumber size="large" min={50} max={500} className="w-full" />
              </Form.Item>
            </div>

            {editing && autoCalculate && (
              <div className="mb-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Form.Item name="activityLevel" label="活动水平" className="mb-0">
                    <Select
                      size="large"
                      value={user.activityLevel}
                      onChange={(val) => updateUser({ activityLevel: val })}
                    >
                      {ACTIVITY_LEVELS.map((level) => (
                        <Option key={level.value} value={level.value}>
                          {level.label} - {level.description}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Button
                    type="dashed"
                    icon={<RefreshCw size={16} />}
                    onClick={handleAutoCalculate}
                    size="large"
                    className="mt-6"
                  >
                    重新计算目标
                  </Button>
                </div>
              </div>
            )}

            {editing && (
              <Form.Item className="mb-0">
                <Button type="primary" htmlType="submit" size="large" className="w-full bg-emerald-500 hover:bg-emerald-600">
                  保存目标
                </Button>
              </Form.Item>
            )}
          </Form>
        </Card>

        <Card className="col-span-1 border-0 shadow-md">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">营养比例</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">蛋白质</span>
                <span className="font-semibold text-blue-600">
                  {Math.round((nutritionGoal.targetProtein * 4 / nutritionGoal.targetCalories) * 100)}%
                </span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${Math.round((nutritionGoal.targetProtein * 4 / nutritionGoal.targetCalories) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {nutritionGoal.targetProtein}g = {nutritionGoal.targetProtein * 4} kcal
              </p>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">脂肪</span>
                <span className="font-semibold text-amber-600">
                  {Math.round((nutritionGoal.targetFat * 9 / nutritionGoal.targetCalories) * 100)}%
                </span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${Math.round((nutritionGoal.targetFat * 9 / nutritionGoal.targetCalories) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {nutritionGoal.targetFat}g = {nutritionGoal.targetFat * 9} kcal
              </p>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">碳水化合物</span>
                <span className="font-semibold text-purple-600">
                  {Math.round((nutritionGoal.targetCarbs * 4 / nutritionGoal.targetCalories) * 100)}%
                </span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full"
                  style={{ width: `${Math.round((nutritionGoal.targetCarbs * 4 / nutritionGoal.targetCalories) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {nutritionGoal.targetCarbs}g = {nutritionGoal.targetCarbs * 4} kcal
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-0 shadow-md">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="text-blue-600" size={20} />
            </div>
            <div>
              <p className="text-gray-500 text-sm">减重目标</p>
              <p className="font-semibold text-gray-800">{user.targetWeight || '--'} kg</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingDown className="text-emerald-500" size={16} />
            <span className="text-gray-600">需要减重 {(user.weight - (user.targetWeight || user.weight)).toFixed(1)} kg</span>
          </div>
        </Card>

        <Card className="border-0 shadow-md">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Activity className="text-emerald-600" size={20} />
            </div>
            <div>
              <p className="text-gray-500 text-sm">每日消耗</p>
              <p className="font-semibold text-gray-800">{tdee} kcal</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <TrendingUp className="text-orange-500" size={16} />
            <span className="text-gray-600">基于活动水平计算</span>
          </div>
        </Card>

        <Card className="border-0 shadow-md">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Target className="text-orange-600" size={20} />
            </div>
            <div>
              <p className="text-gray-500 text-sm">建议摄入</p>
              <p className="font-semibold text-gray-800">{tdee - 300} kcal</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-600">每日赤字 300 kcal，每周减重约 0.25kg</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
