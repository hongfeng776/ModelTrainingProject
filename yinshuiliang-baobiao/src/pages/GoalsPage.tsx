import { useState, useMemo } from 'react';
import { Target, Plus, Edit2, Trash2, Check, Clock, Calendar, Droplets, ChevronDown, ChevronUp, Settings, Sliders, X, Save, Sparkles, Info, ArrowRight, Activity, Thermometer, User, Heart } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useIntakeStore } from '@/store';
import { calculateRecommendedDailyIntake, calculateRecommendedIntakeDetail } from '@/utils/health';
import { useUserStore } from '@/store';
import { DEFAULT_PERIOD_SLOTS, DEFAULT_WEEKLY_DAILY_TARGETS, WEEKDAYS, CUSTOM_PERIOD_CONFIG, DEFAULT_HOURLY_DISTRIBUTION } from '@/constants/config';
import { PeriodSlot, PeriodSlotKey, DailyGoalOverride, WaterGoal } from '@/types';
import { RecommendedIntakeDetail } from '@/types/health';

export const GoalsPage = () => {
  const { goals, setActiveGoal, addGoal, updateGoal, deleteGoal } = useIntakeStore();
  const { user } = useUserStore();
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<WaterGoal | null>(null);
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'weekly' | 'periods'>('basic');
  const [editingPeriodKey, setEditingPeriodKey] = useState<string | null>(null);
  const [showRecommendDetail, setShowRecommendDetail] = useState(false);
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

  const recommendedDetail = useMemo<RecommendedIntakeDetail>(() => {
    return calculateRecommendedIntakeDetail(
      user?.profile?.weight || 65,
      user?.profile?.activityLevel || 'moderate',
      user?.profile?.climate || 'moderate',
      user?.profile?.gender,
      user?.profile?.age,
      user?.profile?.height
    );
  }, [user?.profile?.weight, user?.profile?.activityLevel, user?.profile?.climate, user?.profile?.gender, user?.profile?.age, user?.profile?.height]);

  const handleApplyRecommendation = () => {
    const ratios: Record<PeriodSlotKey, number> = {
      morning: 0.2,
      forenoon: 0.25,
      afternoon: 0.3,
      evening: 0.25,
    };
    const slots = DEFAULT_PERIOD_SLOTS.map(s => ({
      ...s,
      targetMl: Math.round(recommendedDetail.recommendedMl * ratios[s.key] / 50) * 50,
    }));
    
    addGoal({
      name: '系统推荐目标',
      description: `基于个人资料自动推荐 (${user?.profile?.weight || 65}kg, ${recommendedDetail.factors.activity?.value || '中等'}活动)`,
      dailyTargetMl: recommendedDetail.recommendedMl,
      weeklyTargetMl: recommendedDetail.recommendedMl * 7,
      periodSlots: slots,
      hourlyDistribution: DEFAULT_HOURLY_DISTRIBUTION,
      isActive: goals.length === 0,
      startDate: new Date(),
      goalType: 'fixed',
      weeklyDailyTargets: DEFAULT_WEEKLY_DAILY_TARGETS.map(t => ({ ...t, targetMl: recommendedDetail.recommendedMl })),
      allowCustomPeriods: false,
    });
  };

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

  const handleEdit = (goal: WaterGoal) => {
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

  const handlePeriodSlotChange = (key: PeriodSlotKey | string, value: number) => {
    setFormData(prev => ({
      ...prev,
      periodSlots: prev.periodSlots.map(s =>
        s.key === key ? { ...s, targetMl: value } : s
      ),
    }));
  };

  const handleAutoDistribute = () => {
    const total = formData.dailyTargetMl;
    const defaultRatios: Record<PeriodSlotKey, number> = {
      morning: 0.2,
      forenoon: 0.25,
      afternoon: 0.3,
      evening: 0.25,
    };
    setFormData(prev => {
      const hasCustomSlots = prev.periodSlots.some(s => s.isCustom);
      const slotCount = prev.periodSlots.length;
      
      if (slotCount === 0) return prev;
      
      if (hasCustomSlots) {
        const evenRatio = 1 / slotCount;
        return {
          ...prev,
          periodSlots: prev.periodSlots.map(s => ({
            ...s,
            targetMl: Math.round(total * evenRatio / 50) * 50,
          })),
        };
      }
      
      return {
        ...prev,
        periodSlots: prev.periodSlots.map(s => ({
          ...s,
          targetMl: Math.round(total * (defaultRatios[s.key as PeriodSlotKey] || (1 / slotCount)) / 50) * 50,
        })),
      };
    });
  };

  const handleWeeklyAutoCalc = () => {
    setFormData(prev => ({
      ...prev,
      weeklyTargetMl: prev.dailyTargetMl * 7,
    }));
  };

  const handleGoalTypeChange = (type: 'fixed' | 'custom') => {
    setFormData(prev => ({
      ...prev,
      goalType: type,
    }));
  };

  const handleWeeklyDailyTargetChange = (dayOfWeek: number, field: keyof DailyGoalOverride, value: number | boolean) => {
    setFormData(prev => ({
      ...prev,
      weeklyDailyTargets: prev.weeklyDailyTargets.map(t =>
        t.dayOfWeek === dayOfWeek ? { ...t, [field]: value } : t
      ),
    }));
  };

  const handleApplyDailyToAllWeekdays = () => {
    setFormData(prev => ({
      ...prev,
      weeklyDailyTargets: prev.weeklyDailyTargets.map(t => ({
        ...t,
        targetMl: prev.dailyTargetMl,
        enabled: true,
      })),
    }));
  };

  const handleWeeklyTargetFromDaily = () => {
    const total = formData.weeklyDailyTargets
      .filter(t => t.enabled)
      .reduce((sum, t) => sum + t.targetMl, 0);
    setFormData(prev => ({
      ...prev,
      weeklyTargetMl: total,
    }));
  };

  const handleAddCustomPeriod = () => {
    if (formData.periodSlots.length >= CUSTOM_PERIOD_CONFIG.maxPeriods) return;
    
    const newKey = `custom_${Date.now()}`;
    const lastPeriod = formData.periodSlots[formData.periodSlots.length - 1];
    let startTime = 6;
    if (lastPeriod) {
      const timeMatch = lastPeriod.timeRange.match(/(\d+):\d+\s*-\s*(\d+):\d+/);
      if (timeMatch) {
        startTime = parseInt(timeMatch[2]);
      }
    }
    const endTime = Math.min(startTime + CUSTOM_PERIOD_CONFIG.defaultDuration, 24);
    
    const newPeriod: PeriodSlot = {
      key: newKey,
      label: `时段${formData.periodSlots.length + 1}`,
      timeRange: `${startTime}:00 - ${endTime}:00`,
      targetMl: 200,
      isCustom: true,
    };
    
    setFormData(prev => ({
      ...prev,
      periodSlots: [...prev.periodSlots, newPeriod],
    }));
    setEditingPeriodKey(newKey);
  };

  const handleDeletePeriod = (key: string) => {
    const period = formData.periodSlots.find(p => p.key === key);
    if (!period?.isCustom) return;
    
    setFormData(prev => ({
      ...prev,
      periodSlots: prev.periodSlots.filter(p => p.key !== key),
    }));
  };

  const handlePeriodLabelChange = (key: string, label: string) => {
    setFormData(prev => ({
      ...prev,
      periodSlots: prev.periodSlots.map(s =>
        s.key === key ? { ...s, label } : s
      ),
    }));
  };

  const handlePeriodTimeRangeChange = (key: string, startTime: number, endTime: number) => {
    const timeRange = `${startTime}:00 - ${endTime}:00`;
    setFormData(prev => ({
      ...prev,
      periodSlots: prev.periodSlots.map(s =>
        s.key === key ? { ...s, timeRange } : s
      ),
    }));
  };

  const getWeekdayTotal = () => {
    return formData.weeklyDailyTargets
      .filter(t => t.enabled)
      .reduce((sum, t) => sum + t.targetMl, 0);
  };

  const toggleExpand = (id: string) => {
    setExpandedGoalId(prev => prev === id ? null : id);
  };

  const getPeriodIcon = (key: PeriodSlotKey | string) => {
    switch (key) {
      case 'morning': return '🌅';
      case 'forenoon': return '☀️';
      case 'afternoon': return '🌤️';
      case 'evening': return '🌙';
      default: return '💧';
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

      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-primary-500 to-cyan-500 p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold">智能推荐饮水量</h3>
              <p className="text-white/80 mt-1">基于您的身体数据，自动计算最优饮水量</p>
            </div>
          </div>
          <div className="mt-4 flex items-end gap-2">
            <span className="text-5xl font-bold">{recommendedDetail.recommendedMl}</span>
            <span className="text-lg text-white/80 mb-1">ml/日</span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-white/70 text-sm">
            <span>推荐范围：{recommendedDetail.rangeMin}ml - {recommendedDetail.rangeMax}ml</span>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowRecommendDetail(!showRecommendDetail)}
              className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 transition-colors"
            >
              <Info className="w-4 h-4" />
              <span>查看计算详情</span>
              {showRecommendDetail ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <Button
              onClick={handleApplyRecommendation}
              size="sm"
              className="gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              一键应用推荐
            </Button>
          </div>

          {showRecommendDetail && (
            <div className="space-y-3 animate-fade-in">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-blue-50 rounded-xl">
                  <div className="flex items-center gap-1.5 mb-1">
                    <User className="w-3.5 h-3.5 text-blue-500" />
                    <span className="text-xs font-medium text-blue-700">体重</span>
                  </div>
                  <p className="text-lg font-bold text-blue-900">{user?.profile?.weight || 65}<span className="text-xs font-normal text-blue-600 ml-0.5">kg</span></p>
                  <p className="text-xs text-blue-600 mt-0.5">{recommendedDetail.factors.weight.description}</p>
                </div>
                <div className="p-3 bg-orange-50 rounded-xl">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Activity className="w-3.5 h-3.5 text-orange-500" />
                    <span className="text-xs font-medium text-orange-700">活动量</span>
                  </div>
                  <p className="text-lg font-bold text-orange-900">{recommendedDetail.factors.activity?.value || '中等'}</p>
                  <p className="text-xs text-orange-600 mt-0.5">系数 ×{recommendedDetail.factors.activity?.factor}</p>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Thermometer className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-xs font-medium text-amber-700">气候</span>
                  </div>
                  <p className="text-lg font-bold text-amber-900">{recommendedDetail.factors.climate?.value || '温和'}</p>
                  <p className="text-xs text-amber-600 mt-0.5">系数 ×{recommendedDetail.factors.climate?.factor}</p>
                </div>
                {recommendedDetail.factors.gender && (
                  <div className="p-3 bg-purple-50 rounded-xl">
                    <div className="flex items-center gap-1.5 mb-1">
                      <User className="w-3.5 h-3.5 text-purple-500" />
                      <span className="text-xs font-medium text-purple-700">性别</span>
                    </div>
                    <p className="text-lg font-bold text-purple-900">{recommendedDetail.factors.gender.value}</p>
                    <p className="text-xs text-purple-600 mt-0.5">系数 ×{recommendedDetail.factors.gender.factor}</p>
                  </div>
                )}
                {recommendedDetail.factors.age && (
                  <div className="p-3 bg-green-50 rounded-xl">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Heart className="w-3.5 h-3.5 text-green-500" />
                      <span className="text-xs font-medium text-green-700">年龄</span>
                    </div>
                    <p className="text-lg font-bold text-green-900">{recommendedDetail.factors.age.value}<span className="text-xs font-normal text-green-600 ml-0.5">岁</span></p>
                    <p className="text-xs text-green-600 mt-0.5">系数 ×{recommendedDetail.factors.age.factor}</p>
                  </div>
                )}
                {recommendedDetail.factors.bmi && (
                  <div className="p-3 bg-rose-50 rounded-xl">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Target className="w-3.5 h-3.5 text-rose-500" />
                      <span className="text-xs font-medium text-rose-700">BMI</span>
                    </div>
                    <p className="text-lg font-bold text-rose-900">{recommendedDetail.factors.bmi.value}<span className="text-xs font-normal text-rose-600 ml-0.5">({recommendedDetail.factors.bmi.category})</span></p>
                    <p className="text-xs text-rose-600 mt-0.5">系数 ×{recommendedDetail.factors.bmi.factor}</p>
                  </div>
                )}
              </div>

              {recommendedDetail.bmi && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-gray-600">BMI 指数</span>
                    <span className={`text-xs font-medium ${
                      recommendedDetail.bmiCategory === '正常' ? 'text-success-600' :
                      recommendedDetail.bmiCategory === '偏胖' ? 'text-warning-600' : 'text-info-600'
                    }`}>{recommendedDetail.bmi} - {recommendedDetail.bmiCategory}</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        recommendedDetail.bmiCategory === '正常' ? 'bg-success-500' :
                        recommendedDetail.bmiCategory === '偏胖' ? 'bg-warning-500' : 'bg-info-500'
                      }`}
                      style={{ width: `${Math.min(Math.max((recommendedDetail.bmi / 35) * 100, 5), 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1 text-xs text-gray-400">
                    <span>偏瘦 &lt;18.5</span>
                    <span>正常 18.5-25</span>
                    <span>偏胖 &gt;25</span>
                  </div>
                </div>
              )}

              <div className="p-3 bg-primary-50 rounded-xl border border-primary-100">
                <h5 className="text-xs font-semibold text-primary-800 mb-1.5">计算公式</h5>
                <p className="text-xs text-primary-700 font-mono">{recommendedDetail.formula}</p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl">
                <h5 className="text-xs font-semibold text-gray-700 mb-1">参考标准</h5>
                <p className="text-xs text-gray-500 leading-relaxed">{recommendedDetail.standard}</p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleApplyRecommendation}
                  className="gap-1.5"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  应用为每日目标
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingGoal(null);
                    const ratios: Record<PeriodSlotKey, number> = {
                      morning: 0.2,
                      forenoon: 0.25,
                      afternoon: 0.3,
                      evening: 0.25,
                    };
                    setFormData({
                      name: '系统推荐目标',
                      dailyTargetMl: recommendedDetail.recommendedMl,
                      weeklyTargetMl: recommendedDetail.recommendedMl * 7,
                      periodSlots: DEFAULT_PERIOD_SLOTS.map(s => ({
                        ...s,
                        targetMl: Math.round(recommendedDetail.recommendedMl * ratios[s.key] / 50) * 50,
                      })),
                      hourlyDistribution: DEFAULT_HOURLY_DISTRIBUTION,
                      description: `基于个人资料自动推荐`,
                      goalType: 'fixed',
                      weeklyDailyTargets: DEFAULT_WEEKLY_DAILY_TARGETS.map(t => ({ ...t, targetMl: recommendedDetail.recommendedMl })),
                      allowCustomPeriods: false,
                    });
                    setActiveTab('basic');
                    setShowModal(true);
                  }}
                  className="gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  自定义修改后应用
                </Button>
              </div>
            </div>
          )}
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
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{goal.name}</h3>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${goal.goalType === 'custom' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                      {goal.goalType === 'custom' ? '自定义' : '固定'}
                    </span>
                  </div>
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
        size="xl"
      >
        <div className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">目标类型</label>
            <div className="flex gap-3">
              <button
                onClick={() => handleGoalTypeChange('fixed')}
                className={`flex-1 p-4 rounded-xl border-2 transition-all ${formData.goalType === 'fixed' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Target className={`w-5 h-5 ${formData.goalType === 'fixed' ? 'text-primary-600' : 'text-gray-400'}`} />
                  <span className={`font-medium ${formData.goalType === 'fixed' ? 'text-primary-700' : 'text-gray-700'}`}>固定目标</span>
                </div>
                <p className="text-xs text-gray-500 text-left">每天饮用相同的水量</p>
              </button>
              <button
                onClick={() => handleGoalTypeChange('custom')}
                className={`flex-1 p-4 rounded-xl border-2 transition-all ${formData.goalType === 'custom' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Sliders className={`w-5 h-5 ${formData.goalType === 'custom' ? 'text-purple-600' : 'text-gray-400'}`} />
                  <span className={`font-medium ${formData.goalType === 'custom' ? 'text-purple-700' : 'text-gray-700'}`}>自定义目标</span>
                </div>
                <p className="text-xs text-gray-500 text-left">每天可设置不同的饮水量</p>
              </button>
            </div>
          </div>

          <div className="border-b border-gray-200">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab('basic')}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === 'basic' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                <div className="flex items-center gap-1.5">
                  <Target className="w-4 h-4" />
                  基本设置
                </div>
              </button>
              {formData.goalType === 'custom' && (
                <button
                  onClick={() => setActiveTab('weekly')}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === 'weekly' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                >
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    每周每日目标
                  </div>
                </button>
              )}
              <button
                onClick={() => setActiveTab('periods')}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === 'periods' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
              >
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  时段细分目标
                </div>
              </button>
            </div>
          </div>

          {activeTab === 'basic' && (
            <div className="space-y-4 pt-2">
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

              {formData.goalType === 'custom' && (
                <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Settings className="w-5 h-5 text-purple-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-medium text-purple-800">自定义模式已启用</h4>
                      <p className="text-xs text-purple-600 mt-1">
                        您可以在「每周每日目标」标签页为一周中的每一天设置不同的饮水目标。
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setActiveTab('weekly')}
                        className="mt-2 text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-100"
                      >
                        去设置每周目标 →
                      </Button>
                    </div>
                  </div>
                </div>
              )}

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
            </div>
          )}

          {activeTab === 'weekly' && formData.goalType === 'custom' && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-gray-900">设置每周各天的饮水目标</h4>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleApplyDailyToAllWeekdays}
                    className="text-xs"
                  >
                    应用每日目标到全部
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleWeeklyTargetFromDaily}
                    className="text-xs"
                  >
                    计算周目标合计
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                {formData.weeklyDailyTargets.map((day, index) => {
                  const weekdayIndex = index === 6 ? 0 : index + 1;
                  const weekdayName = WEEKDAYS[weekdayIndex - 1 < 0 ? 6 : weekdayIndex - 1];
                  return (
                    <div
                      key={day.dayOfWeek}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${day.enabled ? 'border-primary-200 bg-primary-50' : 'border-gray-100 bg-gray-50'}`}
                    >
                      <label className="flex items-center gap-2 cursor-pointer flex-shrink-0">
                        <input
                          type="checkbox"
                          checked={day.enabled}
                          onChange={(e) => handleWeeklyDailyTargetChange(day.dayOfWeek, 'enabled', e.target.checked)}
                          className="w-4 h-4 text-primary-500 rounded focus:ring-primary-500"
                        />
                        <span className={`text-sm font-medium w-10 ${day.enabled ? 'text-gray-900' : 'text-gray-400'}`}>
                          {weekdayName}
                        </span>
                      </label>
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="number"
                          value={day.targetMl}
                          onChange={(e) => handleWeeklyDailyTargetChange(day.dayOfWeek, 'targetMl', parseInt(e.target.value) || 0)}
                          disabled={!day.enabled}
                          className={`w-24 px-3 py-1.5 text-center text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 ${day.enabled ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-100 text-gray-400'}`}
                        />
                        <span className={`text-sm ${day.enabled ? 'text-gray-500' : 'text-gray-300'}`}>ml</span>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${day.enabled ? 'bg-primary-500' : 'bg-gray-300'}`}
                            style={{ width: `${Math.min((day.targetMl / (recommendedIntake * 1.5)) * 100, 100)}%` }}
                          />
                        </div>
                        <span className={`text-xs font-medium w-16 text-right ${day.enabled ? 'text-gray-600' : 'text-gray-400'}`}>
                          {Math.round((day.targetMl / recommendedIntake) * 100)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">已启用天数合计</span>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-gray-900">{getWeekdayTotal()}ml</span>
                    <span className="text-sm text-gray-500 ml-1">/周</span>
                    {getWeekdayTotal() !== formData.weeklyTargetMl && (
                      <p className="text-xs text-danger-500 mt-1">
                        与每周目标 {formData.weeklyTargetMl}ml 相差 {getWeekdayTotal() - formData.weeklyTargetMl}ml
                      </p>
                    )}
                    {getWeekdayTotal() === formData.weeklyTargetMl && (
                      <p className="text-xs text-success-500 mt-1">✓ 与每周目标一致</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'periods' && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary-500" />
                  <h4 className="text-sm font-semibold text-gray-900">时段细分饮水目标</h4>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-gray-600">
                    <input
                      type="checkbox"
                      checked={formData.allowCustomPeriods}
                      onChange={(e) => setFormData({ ...formData, allowCustomPeriods: e.target.checked })}
                      className="w-3.5 h-3.5 text-primary-500 rounded focus:ring-primary-500"
                    />
                    允许自定义时段
                  </label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleAutoDistribute}
                    className="text-xs text-primary-600"
                  >
                    按比例分配
                  </Button>
                </div>
              </div>

              {formData.allowCustomPeriods && (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
                  <p className="text-xs text-blue-700">
                    💡 自定义时段已启用，您可以添加、删除或修改时段。最多支持 {CUSTOM_PERIOD_CONFIG.maxPeriods} 个时段。
                  </p>
                </div>
              )}

              <div className="space-y-3">
                {formData.periodSlots.map(slot => (
                  <div key={slot.key} className={`p-3 rounded-xl border ${slot.isCustom ? 'border-purple-200 bg-purple-50' : 'border-gray-100 bg-white'}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 text-center text-lg flex-shrink-0">
                        {getPeriodIcon(slot.key)}
                      </div>
                      
                      {formData.allowCustomPeriods && editingPeriodKey === slot.key ? (
                        <>
                          <div className="flex-1 flex items-center gap-2">
                            <input
                              type="text"
                              value={slot.label}
                              onChange={(e) => handlePeriodLabelChange(slot.key, e.target.value)}
                              placeholder="时段名称"
                              className="w-20 px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                            />
                            <span className="text-xs text-gray-500">时间：</span>
                            <select
                              value={parseInt(slot.timeRange.split(':')[0])}
                              onChange={(e) => {
                                const startTime = parseInt(e.target.value);
                                const endMatch = slot.timeRange.match(/-\s*(\d+):/);
                                const endTime = endMatch ? parseInt(endMatch[1]) : startTime + 1;
                                handlePeriodTimeRangeChange(slot.key, startTime, endTime);
                              }}
                              className="px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                            >
                              {Array.from({ length: 24 }, (_, i) => (
                                <option key={i} value={i}>{i}:00</option>
                              ))}
                            </select>
                            <span className="text-xs text-gray-400">-</span>
                            <select
                              value={parseInt(slot.timeRange.split('-')[1]?.split(':')[0] || '0')}
                              onChange={(e) => {
                                const endTime = parseInt(e.target.value);
                                const startMatch = slot.timeRange.match(/(\d+):/);
                                const startTime = startMatch ? parseInt(startMatch[1]) : 0;
                                handlePeriodTimeRangeChange(slot.key, startTime, endTime);
                              }}
                              className="px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                            >
                              {Array.from({ length: 24 }, (_, i) => (
                                <option key={i} value={i}>{i}:00</option>
                              ))}
                            </select>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingPeriodKey(null)}
                            className="p-1 h-auto"
                          >
                            <Save className="w-4 h-4 text-success-500" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <div className="flex-shrink-0 w-24">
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
                          <div className="w-20 flex-shrink-0">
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
                          {formData.allowCustomPeriods && slot.isCustom && (
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditingPeriodKey(slot.key)}
                                className="p-1 h-auto"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-gray-400" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeletePeriod(slot.key)}
                                className="p-1 h-auto"
                              >
                                <X className="w-3.5 h-3.5 text-danger-400" />
                              </Button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {formData.allowCustomPeriods && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAddCustomPeriod}
                  disabled={formData.periodSlots.length >= CUSTOM_PERIOD_CONFIG.maxPeriods}
                  className="w-full border-dashed py-3"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  添加时段 ({formData.periodSlots.length}/{CUSTOM_PERIOD_CONFIG.maxPeriods})
                </Button>
              )}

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
          )}

          <div className="flex gap-2 pt-2 border-t border-gray-100">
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
