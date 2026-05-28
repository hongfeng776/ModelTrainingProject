import { useState } from 'react';
import { Settings, Bell, Moon, Globe, Database, Shield, Info, Trash2, Download, RotateCcw, Clock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { useSettingsStore, useIntakeStore, useUserStore } from '@/store';
import { Modal } from '@/components/ui/Modal';
import { ResetConfirmModal } from '@/components/ui/ResetConfirmModal';

export const SettingsPage = () => {
  const { settings, updateSettings, addToast } = useSettingsStore();
  const { records, clearAllData, resetTodayData, getTodayRecords } = useIntakeStore();
  const { user } = useUserStore();
  const [showClearModal, setShowClearModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  const handleClearData = () => {
    clearAllData();
    setShowClearModal(false);
    addToast({ type: 'success', message: '所有数据已清除' });
  };

  const handleResetToday = () => {
    const count = getTodayRecords().length;
    resetTodayData();
    setShowResetModal(false);
    addToast({
      type: 'success',
      message: count > 0 ? `已重置今日数据，删除 ${count} 条记录` : '已重置今日数据',
    });
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify({ records }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `water-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', message: '数据导出成功' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">系统设置</h1>
        <p className="text-gray-500 mt-1">管理应用偏好和系统设置</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Settings className="w-5 h-5 text-primary-500" />
            <h3 className="text-lg font-semibold text-gray-900">通用设置</h3>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Globe className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">语言</p>
                  <p className="text-sm text-gray-500">选择界面语言</p>
                </div>
              </div>
              <Select
                value={settings.language}
                onChange={(e) => updateSettings({ language: e.target.value as any })}
                className="w-32"
              >
                <option value="zh-CN">简体中文</option>
                <option value="en">English</option>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Moon className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">深色模式</p>
                  <p className="text-sm text-gray-500">切换深色/浅色主题</p>
                </div>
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

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">通知提醒</p>
                  <p className="text-sm text-gray-500">接收饮水提醒通知</p>
                </div>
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

            <div className="border-t border-gray-100 pt-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-cyan-100 flex items-center justify-center">
                    <RotateCcw className="w-5 h-5 text-cyan-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">每日自动重置</p>
                    <p className="text-sm text-gray-500">凌晨自动清空当日饮水记录</p>
                  </div>
                </div>
                <button
                  onClick={() => updateSettings({ autoResetDaily: !settings.autoResetDaily })}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    settings.autoResetDaily ? 'bg-primary-500' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      settings.autoResetDaily ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {settings.autoResetDaily && (
                <div className="flex items-center justify-between pl-13">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>重置时间</span>
                  </div>
                  <input
                    type="time"
                    value={settings.autoResetTime}
                    onChange={(e) => updateSettings({ autoResetTime: e.target.value })}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Database className="w-5 h-5 text-primary-500" />
            <h3 className="text-lg font-semibold text-gray-900">数据管理</h3>
          </div>
          <div className="space-y-6">
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">总记录数</span>
                <span className="font-medium text-gray-900">{records.length} 条</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">数据大小</span>
                <span className="font-medium text-gray-900">
                  {(JSON.stringify(records).length / 1024).toFixed(2)} KB
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={handleExportData} className="gap-2">
                <Download className="w-4 h-4" />
                导出数据
              </Button>
              <Button variant="outline" onClick={() => setShowResetModal(true)} className="gap-2">
                <RotateCcw className="w-4 h-4" />
                重置今日
              </Button>
              <Button variant="danger" onClick={() => setShowClearModal(true)} className="gap-2 col-span-2">
                <Trash2 className="w-4 h-4" />
                清除所有数据
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Shield className="w-5 h-5 text-primary-500" />
            <h3 className="text-lg font-semibold text-gray-900">隐私与安全</h3>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-600">
                您的数据仅存储在本地浏览器中，不会上传到任何服务器。
                您可以随时导出或清除您的数据。
              </p>
            </div>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors">
              <p className="font-medium text-gray-900">隐私政策</p>
              <p className="text-sm text-gray-500">查看我们的隐私政策</p>
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors">
              <p className="font-medium text-gray-900">服务条款</p>
              <p className="text-sm text-gray-500">查看使用条款</p>
            </button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Info className="w-5 h-5 text-primary-500" />
            <h3 className="text-lg font-semibold text-gray-900">关于</h3>
          </div>
          <div className="space-y-4">
            <div className="text-center py-4">
              <div className="w-16 h-16 mx-auto rounded-2xl gradient-primary flex items-center justify-center mb-3">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <p className="font-semibold text-gray-900">饮水健康管理系统</p>
              <p className="text-sm text-gray-500">版本 1.0.0</p>
            </div>
            <div className="p-4 bg-primary-50 rounded-xl text-center">
              <p className="text-sm text-primary-700">
                💧 科学饮水，健康生活
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="清除所有数据"
      >
        <div className="space-y-4">
          <div className="p-4 bg-danger-50 rounded-xl">
            <p className="text-sm text-danger-700">
              ⚠️ 此操作将永久删除所有饮水记录、目标配置和提醒设置。此操作不可撤销。
            </p>
          </div>
          <p className="text-sm text-gray-600">
            您确定要清除所有数据吗？建议先导出数据进行备份。
          </p>
          <div className="flex gap-2 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowClearModal(false)}>
              取消
            </Button>
            <Button variant="danger" className="flex-1" onClick={handleClearData}>
              确认清除
            </Button>
          </div>
        </div>
      </Modal>

      <ResetConfirmModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={handleResetToday}
        recordCount={getTodayRecords().length}
      />
    </div>
  );
};
