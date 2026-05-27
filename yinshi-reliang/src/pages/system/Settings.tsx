import { Bell, Moon, Globe, Database, Shield, User, Save } from 'lucide-react';
import { Card, Switch, Button, Select, Input, message, Tabs, Slider, Radio } from 'antd';
import { useAppStore } from '@/store';

const { Option } = Select;

export default function SystemSettings() {
  const { user, updateUser, settings, updateSettings } = useAppStore();

  const handleSave = () => {
    message.success('设置已保存');
  };

  const tabItems = [
    {
      key: 'general',
      label: '通用设置',
      children: (
        <div className="space-y-6">
          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Globe size={18} className="text-emerald-500" />
              语言与地区
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">界面语言</label>
                <Select
                  value={settings.language}
                  onChange={(val) => updateSettings({ language: val })}
                  size="large"
                  className="w-full"
                >
                  <Option value="zh-CN">简体中文</Option>
                  <Option value="zh-TW">繁體中文</Option>
                  <Option value="en-US">English</Option>
                </Select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">日期格式</label>
                <Select
                  value={settings.dateFormat}
                  onChange={(val) => updateSettings({ dateFormat: val })}
                  size="large"
                  className="w-full"
                >
                  <Option value="YYYY-MM-DD">YYYY-MM-DD</Option>
                  <Option value="MM/DD/YYYY">MM/DD/YYYY</Option>
                  <Option value="DD/MM/YYYY">DD/MM/YYYY</Option>
                </Select>
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Moon size={18} className="text-emerald-500" />
              主题设置
            </h3>
            <Radio.Group
              value={settings.theme}
              onChange={(e) => updateSettings({ theme: e.target.value })}
            >
              <Radio.Button value="light">☀️ 浅色模式</Radio.Button>
              <Radio.Button value="dark">🌙 深色模式</Radio.Button>
              <Radio.Button value="auto">🔄 跟随系统</Radio.Button>
            </Radio.Group>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Database size={18} className="text-emerald-500" />
              数据管理
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">自动备份</label>
                <Select
                  value={settings.autoBackup}
                  onChange={(val) => updateSettings({ autoBackup: val })}
                  size="large"
                  className="w-full md:w-64"
                >
                  <Option value="daily">每天</Option>
                  <Option value="weekly">每周</Option>
                  <Option value="monthly">每月</Option>
                  <Option value="off">关闭</Option>
                </Select>
              </div>
              <div className="flex gap-3">
                <Button>导出所有数据</Button>
                <Button danger>清除历史记录</Button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'notifications',
      label: '通知设置',
      children: (
        <div className="space-y-6">
          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Bell size={18} className="text-emerald-500" />
              通知方式
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">邮件通知</p>
                  <p className="text-sm text-gray-500">接收重要更新和报告</p>
                </div>
                <Switch
                  checked={settings.notifications.email}
                  onChange={(checked) =>
                    updateSettings({
                      notifications: { ...settings.notifications, email: checked },
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">推送通知</p>
                  <p className="text-sm text-gray-500">接收实时提醒</p>
                </div>
                <Switch
                  checked={settings.notifications.push}
                  onChange={(checked) =>
                    updateSettings({
                      notifications: { ...settings.notifications, push: checked },
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Bell size={18} className="text-emerald-500" />
              用餐提醒
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">早餐提醒</p>
                  <p className="text-sm text-gray-500">提醒记录早餐</p>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    size="large"
                    value={settings.reminderTime.breakfast}
                    onChange={(e) =>
                      updateSettings({
                        reminderTime: { ...settings.reminderTime, breakfast: e.target.value },
                      })
                    }
                    className="w-24"
                  />
                  <Switch
                    checked={settings.notifications.mealReminder}
                    onChange={(checked) =>
                      updateSettings({
                        notifications: { ...settings.notifications, mealReminder: checked },
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">午餐提醒</p>
                  <p className="text-sm text-gray-500">提醒记录午餐</p>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    size="large"
                    value={settings.reminderTime.lunch}
                    onChange={(e) =>
                      updateSettings({
                        reminderTime: { ...settings.reminderTime, lunch: e.target.value },
                      })
                    }
                    className="w-24"
                  />
                  <Switch
                    checked={settings.notifications.mealReminder}
                    onChange={(checked) =>
                      updateSettings({
                        notifications: { ...settings.notifications, mealReminder: checked },
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">晚餐提醒</p>
                  <p className="text-sm text-gray-500">提醒记录晚餐</p>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    size="large"
                    value={settings.reminderTime.dinner}
                    onChange={(e) =>
                      updateSettings({
                        reminderTime: { ...settings.reminderTime, dinner: e.target.value },
                      })
                    }
                    className="w-24"
                  />
                  <Switch
                    checked={settings.notifications.mealReminder}
                    onChange={(checked) =>
                      updateSettings({
                        notifications: { ...settings.notifications, mealReminder: checked },
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Shield size={18} className="text-emerald-500" />
              目标提醒
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">热量超标提醒</p>
                  <p className="text-sm text-gray-500">当日热量摄入超过阈值时提醒</p>
                </div>
                <Switch
                  checked={settings.notifications.goalAlert}
                  onChange={(checked) =>
                    updateSettings({
                      notifications: { ...settings.notifications, goalAlert: checked },
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">提醒阈值</label>
                <Slider
                  value={settings.alertThreshold}
                  onChange={(val) => updateSettings({ alertThreshold: val as number })}
                  min={50}
                  max={100}
                  marks={{ 50: '50%', 80: '80%', 100: '100%' }}
                />
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'account',
      label: '账户设置',
      children: (
        <div className="space-y-6">
          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <User size={18} className="text-emerald-500" />
              基本信息
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">用户名</label>
                <Input size="large" value={user.username} />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">邮箱</label>
                <Input size="large" value={user.email} />
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Shield size={18} className="text-emerald-500" />
              安全设置
            </h3>
            <div className="space-y-4">
              <Button>修改密码</Button>
              <Button>绑定手机</Button>
              <Button>第三方登录</Button>
            </div>
          </div>

          <div className="p-4 bg-red-50 rounded-xl border border-red-200">
            <h3 className="font-semibold text-red-700 mb-4">危险区域</h3>
            <div className="space-y-3">
              <p className="text-sm text-red-600">以下操作不可逆，请谨慎操作</p>
              <Button danger>注销账户</Button>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'permissions',
      label: '权限配置',
      children: (
        <div className="space-y-6">
          <Card title="用户角色" className="border-0">
            <div className="space-y-4">
              {[
                { role: '普通用户', desc: '基础功能使用权限', color: 'bg-blue-100 text-blue-700' },
                { role: '高级用户', desc: '所有功能 + 高级分析', color: 'bg-purple-100 text-purple-700' },
                { role: '管理员', desc: '系统管理权限', color: 'bg-emerald-100 text-emerald-700' },
              ].map((item) => (
                <div key={item.role} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-800">{item.role}</p>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${item.color}`}>
                    当前角色
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="功能权限" className="border-0">
            <div className="space-y-3">
              {[
                { feature: '饮食记录', enabled: true },
                { feature: '营养分析', enabled: true },
                { feature: '数据报表', enabled: true },
                { feature: '食谱推荐', enabled: true },
                { feature: '高级分析', enabled: false },
                { feature: '团队协作', enabled: false },
              ].map((item) => (
                <div key={item.feature} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">{item.feature}</span>
                  <Switch checked={item.enabled} disabled={!item.enabled} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">系统设置</h1>
        <Button
          type="primary"
          icon={<Save size={16} />}
          onClick={handleSave}
          className="bg-emerald-500 hover:bg-emerald-600"
        >
          保存设置
        </Button>
      </div>

      <Card className="border-0 shadow-md">
        <Tabs defaultActiveKey="general" items={tabItems} />
      </Card>
    </div>
  );
}
