import { useState, useMemo } from 'react';
import { User, Mail, Phone, Calendar, Weight, Activity, Sun, Save, Ruler, Droplets, Crown } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { useUserStore, useSettingsStore } from '@/store';
import { calculateRecommendedDailyIntake } from '@/utils/health';
import { useIntakeStore } from '@/store';

const GENDER_OPTIONS = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'other', label: '其他' },
];

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: '久坐不动' },
  { value: 'light', label: '轻度活动' },
  { value: 'moderate', label: '中度活动' },
  { value: 'active', label: '高强度活动' },
  { value: 'veryActive', label: '极高强度活动' },
];

const CLIMATE_OPTIONS = [
  { value: 'cold', label: '寒冷' },
  { value: 'moderate', label: '温和' },
  { value: 'warm', label: '温暖' },
  { value: 'hot', label: '炎热' },
];

const GENDER_LABELS: Record<string, string> = {
  male: '男',
  female: '女',
  other: '其他',
};

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: '久坐不动',
  light: '轻度活动',
  moderate: '中度活动',
  active: '高强度活动',
  veryActive: '极高强度活动',
};

const CLIMATE_LABELS: Record<string, string> = {
  cold: '寒冷',
  moderate: '温和',
  warm: '温暖',
  hot: '炎热',
};

export const ProfilePage = () => {
  const { user, updateProfile, updateUser } = useUserStore();
  const { addToast } = useSettingsStore();
  const { records } = useIntakeStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<{
    name: string;
    phone: string;
    gender: string;
    age: string;
    height: string;
    weight: string;
    activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
    climate: 'cold' | 'moderate' | 'warm' | 'hot';
  }>({
    name: user?.name || '',
    phone: user?.phone || '',
    gender: user?.profile?.gender || '',
    age: user?.profile?.age?.toString() || '',
    height: user?.profile?.height?.toString() || '',
    weight: user?.profile?.weight?.toString() || '',
    activityLevel: user?.profile?.activityLevel || 'moderate',
    climate: user?.profile?.climate || 'moderate',
  });

  const recommendedIntake = useMemo(() => {
    return calculateRecommendedDailyIntake(
      Number(formData.weight) || 65,
      formData.activityLevel || 'moderate',
      formData.climate || 'moderate',
      formData.gender || undefined,
      formData.age ? Number(formData.age) : undefined,
      formData.height ? Number(formData.height) : undefined
    );
  }, [formData.weight, formData.activityLevel, formData.climate, formData.gender, formData.age, formData.height]);

  const bmi = useMemo(() => {
    const h = Number(formData.height);
    const w = Number(formData.weight);
    if (h > 0 && w > 0) {
      return (w / ((h / 100) ** 2)).toFixed(1);
    }
    return null;
  }, [formData.height, formData.weight]);

  const bmiStatus = useMemo(() => {
    if (!bmi) return null;
    const val = Number(bmi);
    if (val < 18.5) return { label: '偏瘦', color: 'text-blue-500' };
    if (val < 24) return { label: '正常', color: 'text-green-500' };
    if (val < 28) return { label: '偏胖', color: 'text-amber-500' };
    return { label: '肥胖', color: 'text-red-500' };
  }, [bmi]);

  const totalRecords = records.length;
  const totalAmount = records.reduce((sum, r) => sum + r.amountMl, 0);
  const streakDays = useMemo(() => {
    const dates = [...new Set(records.map(r => {
      const d = new Date(r.intakeTime);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }))].sort().reverse();
    if (dates.length === 0) return 0;
    let streak = 1;
    for (let i = 0; i < dates.length - 1; i++) {
      const curr = new Date(dates[i]);
      const prev = new Date(dates[i + 1]);
      const diff = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
      if (Math.abs(diff - 1) < 0.5) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }, [records]);

  const handleSave = () => {
    if (!formData.name.trim()) {
      addToast({ type: 'error', message: '姓名不能为空' });
      return;
    }

    updateUser({ name: formData.name, phone: formData.phone || undefined });
    updateProfile({
      gender: (formData.gender as any) || undefined,
      age: formData.age ? Number(formData.age) : undefined,
      height: formData.height ? Number(formData.height) : undefined,
      weight: formData.weight ? Number(formData.weight) : undefined,
      activityLevel: formData.activityLevel as any,
      climate: formData.climate as any,
    });
    setIsEditing(false);
    addToast({ type: 'success', message: '个人信息已更新' });
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      gender: user?.profile?.gender || '',
      age: user?.profile?.age?.toString() || '',
      height: user?.profile?.height?.toString() || '',
      weight: user?.profile?.weight?.toString() || '',
      activityLevel: user?.profile?.activityLevel || 'moderate',
      climate: user?.profile?.climate || 'moderate',
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">个人中心</h1>
          <p className="text-gray-500 mt-1">管理您的个人信息，系统将根据您的资料推荐每日饮水量</p>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)} className="gap-2">
            <Save className="w-4 h-4" />
            编辑信息
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              取消
            </Button>
            <Button onClick={handleSave} className="gap-2">
              <Save className="w-4 h-4" />
              保存
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">基础信息</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-1" />
                  姓名
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all"
                    placeholder="请输入姓名"
                  />
                ) : (
                  <p className="py-2.5 text-gray-900">{user?.name || '未设置'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  性别
                </label>
                {isEditing ? (
                  <Select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full"
                  >
                    <option value="">请选择</option>
                    {GENDER_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </Select>
                ) : (
                  <p className="py-2.5 text-gray-900">
                    {user?.profile?.gender ? GENDER_LABELS[user.profile.gender] : '未设置'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  年龄
                </label>
                {isEditing ? (
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all pr-10"
                      placeholder="请输入年龄"
                      min="1"
                      max="150"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">岁</span>
                  </div>
                ) : (
                  <p className="py-2.5 text-gray-900">
                    {user?.profile?.age ? `${user.profile.age} 岁` : '未设置'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-1" />
                  手机号
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all"
                    placeholder="请输入手机号"
                  />
                ) : (
                  <p className="py-2.5 text-gray-900">{user?.phone || '未设置'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  邮箱
                </label>
                <p className="py-2.5 text-gray-900">{user?.email || '未设置'}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">健康资料</h3>
            <p className="text-sm text-gray-500 mb-6">以下信息将用于计算您的每日推荐饮水量</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Ruler className="w-4 h-4 inline mr-1" />
                  身高
                </label>
                {isEditing ? (
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.height}
                      onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all pr-10"
                      placeholder="请输入身高"
                      min="50"
                      max="250"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">cm</span>
                  </div>
                ) : (
                  <p className="py-2.5 text-gray-900">
                    {user?.profile?.height ? `${user.profile.height} cm` : '未设置'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Weight className="w-4 h-4 inline mr-1" />
                  体重
                </label>
                {isEditing ? (
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.weight}
                      onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 focus:bg-white transition-all pr-10"
                      placeholder="请输入体重"
                      min="20"
                      max="300"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">kg</span>
                  </div>
                ) : (
                  <p className="py-2.5 text-gray-900">
                    {user?.profile?.weight ? `${user.profile.weight} kg` : '未设置'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Activity className="w-4 h-4 inline mr-1" />
                  日常活动量
                </label>
                {isEditing ? (
                  <Select
                    value={formData.activityLevel}
                    onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value as 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive' })}
                    className="w-full"
                  >
                    {ACTIVITY_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </Select>
                ) : (
                  <p className="py-2.5 text-gray-900">
                    {user?.profile?.activityLevel ? ACTIVITY_LABELS[user.profile.activityLevel] : '未设置'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Sun className="w-4 h-4 inline mr-1" />
                  气候环境
                </label>
                {isEditing ? (
                  <Select
                    value={formData.climate}
                    onChange={(e) => setFormData({ ...formData, climate: e.target.value as 'cold' | 'moderate' | 'warm' | 'hot' })}
                    className="w-full"
                  >
                    {CLIMATE_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </Select>
                ) : (
                  <p className="py-2.5 text-gray-900">
                    {user?.profile?.climate ? CLIMATE_LABELS[user.profile.climate] : '未设置'}
                  </p>
                )}
              </div>
            </div>

            {bmi && (
              <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">BMI 指数</span>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-gray-900">{bmi}</span>
                    {bmiStatus && (
                      <span className={`text-sm font-medium ${bmiStatus.color}`}>
                        {bmiStatus.label}
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-2 h-2 bg-gradient-to-r from-blue-300 via-green-300 via-amber-300 to-red-300 rounded-full relative">
                  <div
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-gray-600 rounded-full"
                    style={{ left: `${Math.min(Math.max((Number(bmi) - 15) / 25 * 100, 0), 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>偏瘦 &lt;18.5</span>
                  <span>正常 18.5-24</span>
                  <span>偏胖 24-28</span>
                  <span>肥胖 &ge;28</span>
                </div>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 text-center">
            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${
              user?.type === 'guest' ? 'bg-gray-400' : 'gradient-primary'
            }`}>
              <User className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">{user?.name || '用户'}</h3>
            <p className="text-gray-500 text-sm">{user?.email || user?.phone || ''}</p>
            {user?.type === 'guest' && (
              <span className="inline-block mt-2 px-2 py-0.5 text-xs bg-gray-200 text-gray-600 rounded">游客</span>
            )}
            {user?.type === 'registered' && (
              <span className="inline-block mt-2 px-2 py-0.5 text-xs bg-primary-100 text-primary-600 rounded">注册用户</span>
            )}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">用户ID</span>
                <span className="text-gray-900 font-mono">{user?.id?.slice(0, 8)}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-primary-50 to-cyan-50 border-primary-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Droplets className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">推荐饮水量</h3>
                <p className="text-xs text-gray-500">基于您的个人资料计算</p>
              </div>
            </div>
            <div className="text-center py-4">
              <span className="text-5xl font-bold text-primary-600">{recommendedIntake}</span>
              <span className="text-lg text-primary-400 ml-2">ml/天</span>
            </div>
            <div className="space-y-2 mt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">基础需水量</span>
                <span className="text-gray-700">{(Number(formData.weight) || 65) * 30} ml</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">活动系数</span>
                <span className="text-gray-700">
                  ×{formData.activityLevel === 'sedentary' ? '1.0' :
                     formData.activityLevel === 'light' ? '1.1' :
                     formData.activityLevel === 'moderate' ? '1.2' :
                     formData.activityLevel === 'active' ? '1.3' : '1.4'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">气候系数</span>
                <span className="text-gray-700">
                  ×{formData.climate === 'cold' ? '0.9' :
                     formData.climate === 'moderate' ? '1.0' :
                     formData.climate === 'warm' ? '1.1' : '1.2'}
                </span>
              </div>
              {formData.gender && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">性别系数</span>
                  <span className="text-gray-700">
                    ×{formData.gender === 'male' ? '1.05' : formData.gender === 'female' ? '0.95' : '1.0'}
                  </span>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">数据统计</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">总记录数</span>
                <span className="text-gray-900 font-medium">{totalRecords} 条</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">总饮水量</span>
                <span className="text-gray-900 font-medium">{(totalAmount / 1000).toFixed(1)} L</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">连续打卡</span>
                <span className="text-gray-900 font-medium">{streakDays} 天</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
