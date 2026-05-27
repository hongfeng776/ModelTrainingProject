import { useState, useEffect, useRef } from 'react';
import {
  User,
  Mail,
  Calendar,
  Ruler,
  Scale,
  Activity,
  Target,
  RefreshCw,
  Zap,
  Heart,
  Camera,
  Cloud,
  CloudUpload,
  CloudDownload,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Avatar,
  message,
  Radio,
  Tag,
  Modal,
  Upload as AntUpload,
} from 'antd';
import { useAppStore } from '@/store';
import {
  calculateBMI,
  getBMIStatus,
  calculateBMR,
  calculateTDEE,
  calculateNutrientGoals,
} from '@/utils/calculator';
import { ACTIVITY_LEVELS } from '@/types';
import { uploadAvatar } from '@/services/cloudSync';
import type { UploadProps } from 'antd';

const { Option } = Select;
const { confirm } = Modal;

export default function ProfilePage() {
  const {
    user,
    updateUser,
    getUserBMRInfo,
    resetUser,
    syncToCloud,
    restoreFromCloud,
    getCloudSyncStatus,
  } = useAppStore();
  const [form] = Form.useForm();
  const [editing, setEditing] = useState(false);
  const [bmrSynced, setBmrSynced] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
  const syncStatus = getCloudSyncStatus();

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

  const handleReset = () => {
    confirm({
      title: '确认重置',
      content: '确定要将个人档案重置为默认值吗？这将重置您的身体数据和营养目标。',
      okText: '确认重置',
      cancelText: '取消',
      okType: 'danger',
      onOk: () => {
        resetUser();
        form.setFieldsValue({
          gender: 'male',
          age: 25,
          height: 170,
          weight: 65,
          activityLevel: 1.2,
          targetWeight: 65,
        });
        message.success('档案已重置');
      },
    });
  };

  const handleSyncToCloud = async () => {
    setSyncing(true);
    const result = await syncToCloud();
    setSyncing(false);
    if (result.success) {
      message.success(result.message);
    } else {
      message.error(result.message);
    }
  };

  const handleRestoreFromCloud = async () => {
    confirm({
      title: '确认恢复',
      content: '确定要从云端恢复数据吗？这将覆盖当前的所有数据。',
      okText: '确认恢复',
      cancelText: '取消',
      onOk: async () => {
        setSyncing(true);
        const result = await restoreFromCloud();
        setSyncing(false);
        if (result.success) {
          message.success(result.message);
        } else {
          message.error(result.message);
        }
      },
    });
  };

  const handleAvatarUpload: UploadProps['customRequest'] = async ({ file }) => {
    setUploadingAvatar(true);
    const result = await uploadAvatar(user.id, file as File);
    setUploadingAvatar(false);
    if (result.success && result.url) {
      updateUser({ avatar: result.url });
      message.success('头像上传成功');
    } else {
      message.error(result.message);
    }
  };

  const lastSyncTime = syncStatus.lastSyncTime
    ? new Date(syncStatus.lastSyncTime).toLocaleString('zh-CN')
    : '从未同步';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-800">个人信息</h1>
          <div className="flex items-center gap-2">
            {syncStatus.hasPendingChanges && (
              <Tag color="orange" icon={<RefreshCw size={12} />}>
                有未同步更改
              </Tag>
            )}
            {syncing && (
              <Tag color="processing" icon={<RefreshCw size={12} className="animate-spin" />}>
                同步中...
              </Tag>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            icon={<RotateCcw size={16} />}
            onClick={handleReset}
            disabled={editing || syncing}
          >
            一键重置
          </Button>
          <Button
            icon={<CloudDownload size={16} />}
            onClick={handleRestoreFromCloud}
            disabled={editing || syncing}
          >
            云端恢复
          </Button>
          <Button
            type="primary"
            icon={<CloudUpload size={16} />}
            onClick={handleSyncToCloud}
            disabled={editing || syncing}
            className="bg-blue-500 hover:bg-blue-600"
          >
            同步云端
          </Button>
          <Button
            type="primary"
            onClick={() => setEditing(!editing)}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            {editing ? '取消编辑' : '编辑信息'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 border-0 shadow-md">
          <div className="text-center">
            <div className="relative inline-block">
              <Avatar
                size={100}
                src={user.avatar}
                icon={<User size={40} />}
                className="bg-emerald-100 mx-auto cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => editing && fileInputRef.current?.click()}
              />
              {editing && (
                <div
                  className="absolute bottom-0 right-0 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-emerald-600 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera size={16} className="text-white" />
                </div>
              )}
              <AntUpload
                customRequest={handleAvatarUpload}
                showUploadList={false}
                accept="image/*"
                disabled={!editing || uploadingAvatar}
              >
                <input ref={fileInputRef} type="file" className="hidden" accept="image/*" />
              </AntUpload>
            </div>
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
            <div className="mt-4 text-xs text-gray-400 flex items-center justify-center gap-1">
              <Cloud size={12} />
              <span>上次同步: {lastSyncTime}</span>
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
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  className="w-full bg-emerald-500 hover:bg-emerald-600"
                >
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
