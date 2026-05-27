import { useState, useEffect } from 'react';
import { User, Mail, Calendar, Ruler, Scale, Activity, Target, RefreshCw, Zap, Heart } from 'lucide-react';
import { Card, Form, Input, InputNumber, Select, Button, Avatar, message, Radio, Tag } from 'antd';
import { useAppStore } from '@/store';
import { calculateBMI, getBMIStatus, calculateBMR, calculateTDEE, calculateNutrientGoals } from '@/utils/calculator';
import { ACTIVITY_LEVELS } from '@/types';

const { Option } = Select;

export default function ProfilePage() {
  const { user, updateUser, getUserBMRInfo } = useAppStore();
  const [form] = Form.useForm();
  const [editing, setEditing] = useState(false);
  const [bmrSynced, setBmrSynced] = useState(false);

  useEffect(() => {
    if (user) {
      form.setFieldsValue(user);
    }
  }, [user, form]);

  if (!user) return null;

  const bmi = calculateBMI(user.weight, user.height);
  const bmiStatus = getBMIStatus(bmi);
  const bmr = calculateBMR(user);
  const tdee = calculateTDEE(user);
  const nutrientGoals = calculateNutrientGoals(tdee);
  const bmrInfo = getUserBMRInfo();

  const handleSave = (values: any) => {
    const bodyFields = ['gender', 'age', 'height', 'weight', 'activityLevel'] as const;
    const hasBodyChange = bodyFields.some(
      (field) => values[field] !== undefined && values[field] !== user[field]
    );

    updateUser(values);
    setEditing(false);

    if (hasBodyChange) {
      setBmrSynced(true);
      setTimeout(() => setBmrSynced(false), 3000);
      message.success('个人信息已更新，基础代谢与营养目标已自动同步');
    } else {
      message.success('个人信息已更新');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">个人信息</h1>
        <Button
          type="primary"
          onClick={() => setEditing(!editing)}
          className="bg-emerald-500 hover:bg-emerald-600"
        >
          {editing ? '取消编辑' : '编辑信息'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 border-0 shadow-md">
          <div className="text-center">
            <Avatar
              size={100}
              src={user.avatar}
              icon={<User size={40} />}
              className="bg-emerald-100 mx-auto"
            />
            <h2 className="text-xl font-bold text-gray-800 mt-4">{user.nickname}</h2>
            <p className="text-gray-500 text-sm">@{user.username}</p>
            <p className="text-gray-500 text-xs mt-1">{user.email}</p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <span
                className="px-3 py-1 rounded-full text-sm font-medium"
                style={{ backgroundColor: `${bmiStatus.color}20`, color: bmiStatus.color }}
              >
                BMI {bmi} · {bmiStatus.status}
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-100">
              <div className="flex items-center gap-2">
                <Zap size={18} className="text-orange-500" />
                <span className="text-gray-600">基础代谢率 (BMR)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-orange-600">{bmr} kcal</span>
                {bmrSynced && (
                  <Tag icon={<RefreshCw size={12} />} color="success" className="animate-pulse">
                    已同步
                  </Tag>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex items-center gap-2">
                <Activity size={18} className="text-blue-500" />
                <span className="text-gray-600">每日总消耗 (TDEE)</span>
              </div>
              <span className="font-semibold text-blue-600">{tdee} kcal</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100">
              <div className="flex items-center gap-2">
                <Target size={18} className="text-emerald-500" />
                <span className="text-gray-600">参考摄入热量</span>
              </div>
              <span className="font-semibold text-emerald-600">{bmrInfo.referenceCalories} kcal</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 mb-1">
                <Heart size={14} className="text-pink-500" />
                <span className="text-xs text-gray-500">BMR 基于 Mifflin-St Jeor 公式自动测算</span>
              </div>
              <p className="text-xs text-gray-400">
                修改性别、年龄、身高、体重或活动水平后，基础代谢率与营养目标将自动同步更新
              </p>
            </div>
          </div>
        </Card>

        <Card title="基本信息" className="col-span-2 border-0 shadow-md">
          <Form
            form={form}
            layout="vertical"
            initialValues={user}
            onFinish={handleSave}
            disabled={!editing}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Form.Item name="nickname" label="昵称" rules={[{ required: true }]}>
                <Input size="large" prefix={<User size={16} className="text-gray-400" />} />
              </Form.Item>
              <Form.Item name="username" label="用户名" rules={[{ required: true }]}>
                <Input size="large" prefix={<User size={16} className="text-gray-400" />} disabled />
              </Form.Item>
              <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
                <Input size="large" prefix={<Mail size={16} className="text-gray-400" />} />
              </Form.Item>
              <Form.Item name="gender" label="性别" rules={[{ required: true }]}>
                <Radio.Group size="large">
                  <Radio.Button value="male">男</Radio.Button>
                  <Radio.Button value="female">女</Radio.Button>
                </Radio.Group>
              </Form.Item>
              <Form.Item name="age" label="年龄" rules={[{ required: true }]}>
                <InputNumber
                  size="large"
                  min={1}
                  max={120}
                  className="w-full"
                  addonAfter={<Calendar size={16} className="text-gray-400" />}
                />
              </Form.Item>
              <Form.Item name="height" label="身高 (cm)" rules={[{ required: true }]}>
                <InputNumber
                  size="large"
                  min={50}
                  max={250}
                  className="w-full"
                  addonAfter={<Ruler size={16} className="text-gray-400" />}
                />
              </Form.Item>
              <Form.Item name="weight" label="体重 (kg)" rules={[{ required: true }]}>
                <InputNumber
                  size="large"
                  min={20}
                  max={300}
                  className="w-full"
                  addonAfter={<Scale size={16} className="text-gray-400" />}
                />
              </Form.Item>
              <Form.Item name="targetWeight" label="目标体重 (kg)" className="col-span-1">
                <InputNumber
                  size="large"
                  min={20}
                  max={300}
                  className="w-full"
                  addonAfter={<Target size={16} className="text-gray-400" />}
                />
              </Form.Item>
              <Form.Item
                name="activityLevel"
                label="活动水平"
                rules={[{ required: true }]}
                className="col-span-1"
              >
                <Select size="large">
                  {ACTIVITY_LEVELS.map((level) => (
                    <Option key={level.value} value={level.value}>
                      {level.label} - {level.description}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </div>

            {editing && (
              <Form.Item className="mt-4 mb-0">
                <Button type="primary" htmlType="submit" size="large" className="w-full bg-emerald-500 hover:bg-emerald-600">
                  保存修改
                </Button>
              </Form.Item>
            )}
          </Form>
        </Card>
      </div>

      <Card title="每日营养素推荐（基于BMR自动测算）" className="border-0 shadow-md">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-orange-50 rounded-xl">
            <p className="text-gray-500 text-sm">参考热量</p>
            <p className="text-2xl font-bold text-orange-600 mt-1">{bmrInfo.referenceCalories} kcal</p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-xl">
            <p className="text-gray-500 text-sm">蛋白质</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">{nutrientGoals.protein} g</p>
          </div>
          <div className="text-center p-4 bg-amber-50 rounded-xl">
            <p className="text-gray-500 text-sm">脂肪</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{nutrientGoals.fat} g</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-xl">
            <p className="text-gray-500 text-sm">碳水化合物</p>
            <p className="text-2xl font-bold text-purple-600 mt-1">{nutrientGoals.carbs} g</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
