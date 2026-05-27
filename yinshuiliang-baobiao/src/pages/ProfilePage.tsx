import { useState } from 'react';
import { User, Mail, Phone, Calendar, Weight, Activity, Sun, Save, Bell, Moon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { useUserStore, useSettingsStore } from '@/store';

export const ProfilePage = () => {
  const { user, updateProfile } = useUserStore();
  const { settings, updateSettings, addToast } = useSettingsStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    birthday: user?.profile?.birthday || '',
    weight: user?.profile?.weight || 65,
    activityLevel: user?.profile?.activityLevel || 'moderate',
    climate: user?.profile?.climate || 'moderate',
  });

  const handleSave = () => {
    updateProfile({
      ...user?.profile,
      ...formData,
    });
    setIsEditing(false);
    addToast({ type: 'success', message: '个人信息已更新' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">个人中心</h1>
          <p className="text-gray-500 mt-1">管理您的个人信息和偏好设置</p>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)} className="gap-2">
            <Save className="w-4 h-4" />
            编辑信息
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditing(false)}>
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
            <h3 className="text-lg font-semibold text-gray-900 mb-6">基本信息</h3>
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
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                ) : (
                  <p className="py-2.5 text-gray-900">{user?.name || '未设置'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  邮箱
                </label>
                <p className="py-2.5 text-gray-900">{user?.email || '未设置'}</p>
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
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="请输入手机号"
                  />
                ) : (
                  <p className="py-2.5 text-gray-900">{user?.phone || '未设置'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  生日
                </label>
                {isEditing ? (
                  <input
                    type="date"
                    value={formData.birthday}
                    onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                ) : (
                  <p className="py-2.5 text-gray-900">{user?.profile?.birthday || '未设置'}</p>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">健康资料</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Weight className="w-4 h-4 inline mr-1" />
                  体重 (kg)
                </label>
                {isEditing ? (
                  <input
                    type="number"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                ) : (
                  <p className="py-2.5 text-gray-900">{user?.profile?.weight || '未设置'} kg</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Activity className="w-4 h-4 inline mr-1" />
                  活动水平
                </label>
                {isEditing ? (
                  <Select
                    value={formData.activityLevel}
                    onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value as any })}
                    className="w-full"
                  >
                    <option value="sedentary">久坐不动</option>
                    <option value="light">轻度活动</option>
                    <option value="moderate">中等活动</option>
                    <option value="active">高度活动</option>
                    <option value="veryActive">极高活动</option>
                  </Select>
                ) : (
                  <p className="py-2.5 text-gray-900">
                    {user?.profile?.activityLevel === 'sedentary' ? '久坐不动' :
                     user?.profile?.activityLevel === 'light' ? '轻度活动' :
                     user?.profile?.activityLevel === 'moderate' ? '中等活动' :
                     user?.profile?.activityLevel === 'active' ? '高度活动' :
                     user?.profile?.activityLevel === 'veryActive' ? '极高活动' : '未设置'}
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
                    onChange={(e) => setFormData({ ...formData, climate: e.target.value as any })}
                    className="w-full"
                  >
                    <option value="cold">寒冷</option>
                    <option value="moderate">温和</option>
                    <option value="warm">温暖</option>
                    <option value="hot">炎热</option>
                  </Select>
                ) : (
                  <p className="py-2.5 text-gray-900">
                    {user?.profile?.climate === 'cold' ? '寒冷' :
                     user?.profile?.climate === 'moderate' ? '温和' :
                     user?.profile?.climate === 'warm' ? '温暖' :
                     user?.profile?.climate === 'hot' ? '炎热' : '未设置'}
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 text-center">
            <div className="w-24 h-24 mx-auto rounded-full gradient-primary flex items-center justify-center mb-4">
              <User className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">{user?.name || '用户'}</h3>
            <p className="text-gray-500">{user?.email}</p>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">用户ID</span>
                <span className="text-gray-900 font-mono">{user?.id?.slice(0, 8)}</span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-gray-500">角色</span>
                <span className="text-gray-900 capitalize">{user?.role || 'user'}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">偏好设置</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">接收提醒</span>
                </div>
                <button
                  onClick={() => updateSettings({ notifications: !settings.notifications })}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    settings.notifications ? 'bg-primary-500' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      settings.notifications ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Moon className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">深色模式</span>
                </div>
                <button
                  onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    settings.darkMode ? 'bg-primary-500' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      settings.darkMode ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">数据统计</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">总记录数</span>
                <span className="text-gray-900 font-medium">-- 条</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">总饮水量</span>
                <span className="text-gray-900 font-medium">-- ml</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">连续打卡</span>
                <span className="text-gray-900 font-medium">-- 天</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
