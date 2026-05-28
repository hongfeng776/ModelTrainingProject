import { useState, useMemo } from 'react';
import { Target, Plus, Edit2, Trash2, Check, Clock, Calendar, Droplets, ChevronDown, ChevronUp, Settings, Sliders, X, Save } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useIntakeStore } from '@/store';
import { calculateRecommendedDailyIntake } from '@/utils/health';
import { useUserStore } from '@/store';
import { DEFAULT_PERIOD_SLOTS, DEFAULT_WEEKLY_DAILY_TARGETS, WEEKDAYS, CUSTOM_PERIOD_CONFIG } from '@/constants/config';
import { PeriodSlot, PeriodSlotKey, DailyGoalOverride } from '@/types';

export const GoalsPage = () => {
  const { goals, setActiveGoal, addGoal, updateGoal, deleteGoal } = useIntakeStore();
  const { user } = useUserStore();
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'weekly' | 'periods'>('basic');
  const [editingPeriodKey, setEditingPeriodKey] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    dailyTargetMl: 2000,
    weeklyTargetMl: 14000,
    periodSlots: DEFAULT_PERIOD_SLOTS.map(s => ({ ...s })),
    hourlyDistribution: {} as Record<number, number>,
    description: '',
    goalType: 'fixed' as 'fixed' | 'custom',
    weeklyDailyTargets: DEFAULT_WEEKLY_DAILY_TARGETS.map(t => ({ ...t })),
    allowCustomPeriods: false,
  });

  const recommendedIntake = calculateRecommendedDailyIntake(
    user?.profile?.weight || 65,
    user?.profile?.activityLevel || 'moderate',
    user?.profile?.climate || 'moderate',
    user?.profile?.gender,
    user?.profile?.age,
    user?.profile?.height
  );

  const periodTotalMl = useMemo(() => {
    return formData.periodSlots.reduce((sum, s) => sum + s.targetMl, 0);
  }, [formData.periodSlots]);

  const handleAddNew = () => {
    setEditingGoal(null);
    const slots = DEFAULT_PERIOD_SLOTS.map(s => ({ ...s }));
    setFormData({
      name: '',
      dailyTargetMl: recommendedIntake || 2000,
      weeklyTargetMl: (recommendedIntake || 2000) * 7,
      periodSlots: slots,
      hourlyDistribution: {},
      description: '',
      goalType: 'fixed',
      weeklyDailyTargets: DEFAULT_WEEKLY_DAILY_TARGETS.map(t => ({ ...t, targetMl: recommendedIntake || 2000 })),
      allowCustomPeriods: false,
    });
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleEdit = (goal: any) => {
    setEditingGoal(goal);
    setFormData({
      name: goal.name,
      dailyTargetMl: goal.dailyTargetMl,
      weeklyTargetMl: goal.weeklyTargetMl || goal.dailyTargetMl * 7,
      periodSlots: goal.periodSlots && goal.periodSlots.length > 0
        ? goal.periodSlots.map((s: PeriodSlot) => ({ ...s }))
        : DEFAULT_PERIOD_SLOTS.map(s => ({ ...s })),
      hourlyDistribution: goal.hourlyDistribution || {},
      description: goal.description || '',
      goalType: goal.goalType || 'fixed',
      weeklyDailyTargets: goal.weeklyDailyTargets || DEFAULT_WEEKLY_DAILY_TARGETS.map(t => ({ ...t, targetMl: goal.dailyTargetMl })),
      allowCustomPeriods: goal.allowCustomPeriods || false,
    });
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingGoal) {
      updateGoal(editingGoal.id, formData);
    } else {
      addGoal({
        ...formData,
        isActive: goals.length === 0,
        startDate: new Date(),
      });
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个目标吗？')) {
      deleteGoal(id);
    }
  };

  const handlePeriodSlotChange = (key: PeriodSlotKey, value: number) => {
    setFormData(prev => ({
      ...prev,
      periodSlots: prev.periodSlots.map(s =>
        s.key === key ? { ...s, targetMl: value } : s
      ),
    }));
  };

  const handleAutoDistribute = () => {
    const total = formData.dailyTargetMl;
    const ratios: Record<PeriodSlotKey, number> = {
      morning: 0.2,
      forenoon: 0.25,
      afternoon: 0.3,
      evening: 0.25,
    };
    setFormData(prev => ({
      ...prev,
      periodSlots: prev.periodSlots.map(s => ({
        ...s,
        targetMl: Math.round(total * ratios[s.key] / 50) * 50,
      })),
    }));
  };

  const handleWeeklyAutoCalc = () => {
    setFormData(prev => ({
      ...prev,
      weeklyTargetMl: prev.dailyTargetMl * 7,
    }));
  };

  const toggleExpand = (id: string) => {
    setExpandedGoalId(prev => prev === id ? null : id);
  };

  const getPeriodIcon = (key: PeriodSlotKey) => {
    switch (key) {
      case 'morning': return '🌅';
      case 'forenoon': return '☀️';
      case 'afternoon': return '🌤️';
      case 'evening': return '🌙';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">目标配置</h1>
          <p className="text-gray-500 mt-1">设置您的个性化饮水目标</p>
        </div>
        <Button onClick={handleAddNew} className="gap-2">
          <Plus className="w-4 h-4" />
          新建目标
        </Button>
      </div>

      <Card className="p-6 bg-gradient-to-r from-primary-50 to-cyan-50 border-primary-100">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
            <Target className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">推荐饮水量</h3>
            <p className="text-gray-600 mt-1">
              根据您的个人资料，系统推荐您每日饮水 <span className="font-bold text-primary-600">{recommendedIntake}ml</span>
            </p>
            <p className="text-sm text-gray-500 mt-2">
              计算依据：体重 {user?.profile?.weight || 65}kg · 活动水平 {user?.profile?.activityLevel || '中等'} · 气候 {user?.profile?.climate || '温和'}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {goals.map(goal => {
          const slots = goal.periodSlots && goal.periodSlots.length > 0
            ? goal.periodSlots
            : DEFAULT_PERIOD_SLOTS;
          const isExpanded = expandedGoalId === goal.id;
          const slotTotal = slots.reduce((sum: number, s: PeriodSlot) => sum + s.targetMl, 0);

          return (
            <Card
              key={goal.id}
              className={`p-5 relative overflow-hidden ${goal.isActive ? 'ring-2 ring-primary-500' : ''}`}
            >
              {goal.isActive && (
                <div className="absolute top-3 right-3">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-700">
                    <Check className="w-3 h-3" />
                    当前使用
                  </span>
                </div>
              )}
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${goal.isActive ? 'bg-primary-100' : 'bg-gray-100'}`}>
                  <Target className={`w-6 h-6 ${goal.isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{goal.name}</h3>
                  <p className="text-sm text-gray-500">{goal.description || '自定义目标'}</p>
                </div>
              </div>

              <div className="mb-3">
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-bold text-gray-900">{goal.dailyTargetMl}ml</p>
                  <span className="text-sm text-gray-500">/日</span>
                </div>
                {goal.weeklyTargetMl && (
                  <div className="flex items-center gap-1 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-sm text-gray-500">每周目标 {goal.weeklyTargetMl}ml</span>
                  </div>
                )}
              </div>

              <div className="mb-3">
                <button
                  onClick={() => toggleExpand(goal.id)}
                  className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 transition-colors"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>时段细分目标</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {isExpanded && (
                  <div className="mt-2 space-y-2">
                    {slots.map((slot: PeriodSlot) => (
                      <div key={slot.key} className="flex items-center justify-between py-1.5 px-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{getPeriodIcon(slot.key)}</span>
                          <div>
                            <span className="text-xs font-medium text-gray-700">{slot.label}</span>
                            <span className="text-xs text-gray-400 ml-1">{slot.timeRange}</span>
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{slot.targetMl}ml</span>
                      </div>
                    ))}
                    <div className="flex items-center justify-between py-1.5 px-3 bg-primary-50 rounded-lg border border-primary-100">
                      <span className="text-xs font-medium text-primary-700">合计</span>
                      <span className={`text-sm font-bold ${slotTotal === goal.dailyTargetMl ? 'text-primary-600' : 'text-danger-500'}`}>
                        {slotTotal}ml
                        {slotTotal !== goal.dailyTargetMl && (
                          <span className="text-xs font-normal text-danger-400 ml-1">≠ 每日目标</span>
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                {!goal.isActive && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setActiveGoal(goal.id)}
                  >
                    设为当前
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEdit(goal)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                {!goal.isActive && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(goal.id)}
                  >
                    <Trash2 className="w-4 h-4 text-danger-500" />
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingGoal ? '编辑目标' : '新建目标'}
        size="lg"
      >
        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">目标名称</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="例如：日常饮水、运动模式"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">每日目标 (ml)</label>
              <input
                type="number"
                value={formData.dailyTargetMl}
                onChange={(e) => setFormData({ ...formData, dailyTargetMl: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">推荐值：{recommendedIntake}ml</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">每周目标 (ml)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={formData.weeklyTargetMl}
                  onChange={(e) => setFormData({ ...formData, weeklyTargetMl: parseInt(e.target.value) || 0 })}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleWeeklyAutoCalc}
                  className="whitespace-nowrap text-xs"
                >
                  自动计算
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">默认 = 每日目标 × 7</p>
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary-500" />
                <h4 className="text-sm font-semibold text-gray-900">时段细分饮水目标</h4>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleAutoDistribute}
                className="text-xs text-primary-600"
              >
                按比例分配
              </Button>
            </div>

            <div className="space-y-3">
              {formData.periodSlots.map(slot => (
                <div key={slot.key} className="flex items-center gap-3">
                  <div className="w-8 text-center text-lg flex-shrink-0">
                    {getPeriodIcon(slot.key)}
                  </div>
                  <div className="flex-shrink-0 w-16">
                    <p className="text-sm font-medium text-gray-700">{slot.label}</p>
                    <p className="text-xs text-gray-400">{slot.timeRange}</p>
                  </div>
                  <div className="flex-1">
                    <input
                      type="range"
                      min={0}
                      max={1500}
                      step={50}
                      value={slot.targetMl}
                      onChange={(e) => handlePeriodSlotChange(slot.key, parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
                    />
                  </div>
                  <div className="w-24 flex-shrink-0">
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={slot.targetMl}
                      onChange={(e) => handlePeriodSlotChange(slot.key, parseInt(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 text-center text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">ml</span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">时段合计</span>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${periodTotalMl === formData.dailyTargetMl ? 'text-primary-600' : 'text-danger-500'}`}>
                  {periodTotalMl}ml
                </span>
                {periodTotalMl !== formData.dailyTargetMl && (
                  <span className="text-xs text-danger-500">
                    (与每日目标 {formData.dailyTargetMl}ml 不一致)
                  </span>
                )}
                {periodTotalMl === formData.dailyTargetMl && (
                  <span className="text-xs text-success-500">✓ 与每日目标一致</span>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">描述</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="可选：描述这个目标的用途"
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setShowModal(false)}>
              取消
            </Button>
            <Button className="flex-1" onClick={handleSave}>
              保存
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
