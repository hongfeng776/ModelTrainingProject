import { useState, useMemo } from 'react';
import { Droplets, Plus, Minus, Clock, Coffee, GlassWater, Wine, ThermometerSun, MessageSquare, Zap, RotateCcw } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { WaterProgressRing } from '@/components/charts/WaterProgressRing';
import { ResetConfirmModal } from '@/components/ui/ResetConfirmModal';
import { WaterTypeDetailCard } from '@/components/ui/WaterTypeDetailCard';
import { useIntakeStore, useSettingsStore } from '@/store';
import { WATER_TYPES, QUICK_AMOUNTS } from '@/constants/config';
import { formatDateTime } from '@/utils/date';
import { getTodayRecords } from '@/utils/health';
import { WaterType } from '@/types';

export const IntakePage = () => {
  const { addRecord, goals, records, resetTodayData } = useIntakeStore();
  const { addToast } = useSettingsStore();
  const [showResetModal, setShowResetModal] = useState(false);
  
  const [amount, setAmount] = useState(200);
  const [waterType, setWaterType] = useState<string>('water');
  const [intakeTime, setIntakeTime] = useState(new Date().toISOString().slice(0, 16));
  const [note, setNote] = useState('');

  const activeGoal = goals.find(g => g.isActive) || goals[0];
  const todayTotal = records
    .filter(r => new Date(r.intakeTime).toDateString() === new Date().toDateString())
    .reduce((sum, r) => sum + r.amountMl, 0);
  const percentage = activeGoal ? Math.min(100, (todayTotal / activeGoal.dailyTargetMl) * 100) : 0;
  void percentage;

  const handleAmountChange = (delta: number) => {
    setAmount(prev => Math.max(50, Math.min(2000, prev + delta)));
  };

  const handleQuickAmount = (quickAmount: number) => {
    setAmount(quickAmount);
  };

  const handleSubmit = () => {
    if (amount <= 0) {
      addToast({ type: 'error', message: '请输入有效的饮水量' });
      return;
    }

    addRecord({
      amountMl: amount,
      waterType: waterType as WaterType,
      intakeTime: new Date(intakeTime),
      source: 'manual',
      note: note.trim() || undefined,
    });
    
    addToast({ type: 'success', message: `已记录 ${amount}ml ${WATER_TYPES.find(w => w.value === waterType)?.label}` });
    setAmount(200);
    setNote('');
  };

  const handleQuickAdd = (quickAmount: number) => {
    addRecord({
      amountMl: quickAmount,
      waterType: 'water',
      intakeTime: new Date(),
      source: 'manual',
    });
    addToast({ type: 'success', message: `快捷记录 ${quickAmount}ml 白开水` });
  };

  const todayRecordCount = useMemo(() => {
    return getTodayRecords(records).length;
  }, [records]);

  const handleReset = () => {
    const count = todayRecordCount;
    resetTodayData();
    addToast({
      type: 'success',
      message: count > 0 ? `已重置今日数据，删除 ${count} 条记录` : '已重置今日数据',
    });
  };

  const waterTypeIcons: Record<string, React.ElementType> = {
    water: Droplets,
    tea: Coffee,
    coffee: Coffee,
    juice: GlassWater,
    milk: GlassWater,
    soda: Wine,
    soup: ThermometerSun,
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">饮水录入</h1>
          <p className="text-gray-500 mt-1">快速记录您的饮水数据</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setShowResetModal(true)}
          className="gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          重置今日
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">今日进度</h3>
          <div className="flex justify-center mb-6">
            <WaterProgressRing
              current={todayTotal}
              target={activeGoal?.dailyTargetMl || 2000}
              size={200}
            />
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500">
              还需饮水 <span className="font-semibold text-primary-600">
                {Math.max(0, (activeGoal?.dailyTargetMl || 2000) - todayTotal)}ml
              </span> 即可完成今日目标
            </p>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">记录饮水</h3>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">饮品类型</label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {WATER_TYPES.map(type => {
                  const Icon = waterTypeIcons[type.value] || Droplets;
                  return (
                    <button
                      key={type.value}
                      onClick={() => setWaterType(type.value)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                        waterType === type.value
                          ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-200'
                          : 'border-gray-100 hover:border-gray-200 bg-white'
                      }`}
                    >
                      <Icon className={`w-6 h-6 transition-all ${
                        waterType === type.value ? 'text-primary-600 scale-110' : 'text-gray-400'
                      }`} />
                      <span className={`text-xs font-medium ${
                        waterType === type.value ? 'text-primary-700' : 'text-gray-600'
                      }`}>
                        {type.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-5 animate-fade-in">
                <WaterTypeDetailCard waterType={waterType} amount={amount} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">饮水量</label>
              
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => handleAmountChange(-50)}
                  className="w-12 h-12 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <Minus className="w-5 h-5 text-gray-600" />
                </button>
                
                <div className="flex-1 text-center">
                  <span className="text-4xl font-bold text-gray-900">{amount}</span>
                  <span className="text-xl text-gray-500 ml-1">ml</span>
                </div>
                
                <button
                  onClick={() => handleAmountChange(50)}
                  className="w-12 h-12 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                >
                  <Plus className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {QUICK_AMOUNTS.map(quickAmount => (
                  <button
                    key={quickAmount}
                    onClick={() => handleQuickAmount(quickAmount)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                      amount === quickAmount
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {quickAmount}ml
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-1" />
                记录时间
              </label>
              <input
                type="datetime-local"
                value={intakeTime}
                onChange={(e) => setIntakeTime(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white"
              />
              <p className="text-xs text-gray-400 mt-1">
                当前选择：{formatDateTime(new Date(intakeTime))}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MessageSquare className="w-4 h-4 inline mr-1" />
                备注信息
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50 focus:bg-white resize-none"
                placeholder="添加自定义备注（可选）"
                rows={2}
                maxLength={200}
              />
              <p className="text-xs text-gray-400 mt-1 text-right">
                {note.length}/200
              </p>
            </div>

            <Button onClick={handleSubmit} size="lg" className="w-full gap-2">
              <Droplets className="w-5 h-5" />
              记录饮水
            </Button>
          </div>
        </Card>
      </div>

      <Card className="p-6 bg-gradient-to-r from-primary-50 to-cyan-50 border-primary-100">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">快捷录入</h3>
            <p className="text-xs text-gray-500">一键记录常用饮水量，自动填充当前时间</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK_AMOUNTS.map(quickAmount => (
            <button
              key={quickAmount}
              onClick={() => handleQuickAdd(quickAmount)}
              className="group flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-primary-100 bg-white hover:border-primary-400 hover:shadow-md transition-all active:scale-95"
            >
              <div className="w-12 h-12 rounded-full bg-primary-100 group-hover:bg-primary-200 flex items-center justify-center transition-colors">
                <Droplets className="w-6 h-6 text-primary-600" />
              </div>
              <span className="text-2xl font-bold text-gray-900">{quickAmount}</span>
              <span className="text-xs text-gray-500">ml · 白开水</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">今日记录</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">时间</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">类型</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">水量</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">备注</th>
              </tr>
            </thead>
            <tbody>
              {records
                .filter(r => new Date(r.intakeTime).toDateString() === new Date().toDateString())
                .sort((a, b) => new Date(b.intakeTime).getTime() - new Date(a.intakeTime).getTime())
                .map(record => (
                  <tr key={record.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="text-sm text-gray-900">
                        {new Date(record.intakeTime).toLocaleTimeString('zh-CN', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
                        {WATER_TYPES.find(w => w.value === record.waterType)?.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-sm font-semibold text-gray-900">{record.amountMl}ml</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-gray-500 truncate max-w-[120px] inline-block align-bottom">
                        {record.note || '-'}
                      </span>
                    </td>
                  </tr>
                ))}
              {records.filter(r => new Date(r.intakeTime).toDateString() === new Date().toDateString()).length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-400">
                    今天还没有饮水记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ResetConfirmModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={handleReset}
        recordCount={todayRecordCount}
      />
    </div>
  );
};
