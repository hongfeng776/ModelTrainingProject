import { useMemo, useState } from 'react';
import { Droplets, TrendingUp, Target, Calendar, AlertTriangle, RotateCcw } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { WaterProgressRing } from '@/components/charts/WaterProgressRing';
import { StatisticsChart } from '@/components/charts/StatisticsChart';
import { IntakeHeatmap } from '@/components/charts/IntakeHeatmap';
import { HealthGauge } from '@/components/charts/HealthGauge';
import { ResetConfirmModal } from '@/components/ui/ResetConfirmModal';
import { useIntakeStore, useUserStore, useSettingsStore } from '@/store';
import { calculateHealthScore, getTodayRecords, getTodayTotal, getWeeklyStats } from '@/utils/health';
import { formatDate, getCurrentTimePeriod } from '@/utils/date';
import { useNavigate } from 'react-router-dom';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { records, goals, resetTodayData } = useIntakeStore();
  const { user } = useUserStore();
  const { addToast } = useSettingsStore();
  const [showResetModal, setShowResetModal] = useState(false);

  const stats = useMemo(() => {
    const todayRecords = getTodayRecords(records);
    const todayTotal = getTodayTotal(records);
    const weeklyStats = getWeeklyStats(records);
    const activeGoal = goals.find(g => g.isActive) || goals[0];
    const healthScore = calculateHealthScore(records, 7);
    
    const percentage = activeGoal ? Math.min(100, (todayTotal / activeGoal.dailyTargetMl) * 100) : 0;
    
    const anomalies = todayRecords.filter(r => r.amountMl > 500);
    const recentRecords = [...todayRecords].sort((a, b) => 
      new Date(b.intakeTime).getTime() - new Date(a.intakeTime).getTime()
    ).slice(0, 5);

    return {
      todayTotal,
      percentage,
      activeGoal,
      healthScore,
      weeklyStats,
      anomalies,
      recentRecords,
      timePeriod: getCurrentTimePeriod(),
    };
  }, [records, goals]);

  const quickAmounts = [200, 300, 500];
  const { addRecord } = useIntakeStore();

  const handleQuickAdd = (amount: number) => {
    addRecord({
      amountMl: amount,
      waterType: 'water',
      intakeTime: new Date(),
      source: 'manual',
    });
    addToast({ type: 'success', message: `已记录 ${amount}ml 饮水` });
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

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {stats.timePeriod.greeting}，{user?.name || '用户'} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {formatDate(new Date())} · {stats.timePeriod.tip}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setShowResetModal(true)}
            className="gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            重置今日
          </Button>
          <Button onClick={() => navigate('/intake')} className="gap-2">
            <Droplets className="w-4 h-4" />
            快速记录
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500">今日饮水</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {stats.todayTotal} <span className="text-sm font-normal text-gray-500">ml</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">
                目标 {stats.activeGoal?.dailyTargetMl || 2000}ml
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
              <Droplets className="w-6 h-6 text-primary-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full gradient-primary rounded-full transition-all duration-500"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2 text-right">
              完成 {stats.percentage.toFixed(1)}%
            </p>
          </div>
        </Card>

        <Card className="p-5 hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500">本周平均</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {stats.weeklyStats.averageDaily.toFixed(0)} <span className="text-sm font-normal text-gray-500">ml/天</span>
              </p>
              <p className="text-xs text-success-600 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                较上周 +12.5%
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-success-100 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-success-600" />
            </div>
          </div>
        </Card>

        <Card className="p-5 hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500">今日次数</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {stats.weeklyStats.todayCount} <span className="text-sm font-normal text-gray-500">次</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">
                建议 6-8 次
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-warning-100 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-warning-600" />
            </div>
          </div>
        </Card>

        <Card className="p-5 hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500">健康评分</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {stats.healthScore.score} <span className="text-sm font-normal text-gray-500">分</span>
              </p>
              <p className={`text-xs mt-1 ${
                stats.healthScore.level === '优秀' ? 'text-success-600' :
                stats.healthScore.level === '良好' ? 'text-primary-600' :
                stats.healthScore.level === '一般' ? 'text-warning-600' : 'text-danger-600'
              }`}>
                {stats.healthScore.level}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-danger-100 flex items-center justify-center">
              <Target className="w-6 h-6 text-danger-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">今日进度</h3>
          <div className="flex justify-center">
            <WaterProgressRing
              current={stats.todayTotal}
              target={stats.activeGoal?.dailyTargetMl || 2000}
              size={220}
            />
          </div>
          <div className="mt-6">
            <p className="text-sm text-gray-600 mb-3 text-center">快速记录</p>
            <div className="grid grid-cols-3 gap-2">
              {quickAmounts.map(amount => (
                <button
                  key={amount}
                  onClick={() => handleQuickAdd(amount)}
                  className="py-2 px-3 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-lg text-sm font-medium transition-colors"
                >
                  {amount}ml
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">本周趋势</h3>
          <StatisticsChart type="bar" period="week" height={280} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">健康分析</h3>
          <HealthGauge score={stats.healthScore.score} size={200} />
          <div className="mt-4 space-y-2">
            {stats.healthScore.factors.slice(0, 3).map((factor, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{factor.name}</span>
                <span className={`font-medium ${
                  factor.score >= 80 ? 'text-success-600' :
                  factor.score >= 60 ? 'text-warning-600' : 'text-danger-600'
                }`}>{factor.score}分</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">饮水时段热力图</h3>
          <IntakeHeatmap height={280} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">最近记录</h3>
            <button
              onClick={() => navigate('/records')}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              查看全部
            </button>
          </div>
          {stats.recentRecords.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Droplets className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p>今天还没有饮水记录</p>
              <Button onClick={() => navigate('/intake')} variant="ghost" size="sm" className="mt-2">
                立即记录
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentRecords.map(record => (
                <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                      <Droplets className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{record.amountMl}ml</p>
                      <p className="text-xs text-gray-500">
                        {new Date(record.intakeTime).toLocaleTimeString('zh-CN', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 capitalize">{record.waterType}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">温馨提示</h3>
            <AlertTriangle className="w-5 h-5 text-warning-500" />
          </div>
          <div className="space-y-3">
            {stats.anomalies.length > 0 && (
              <div className="p-4 bg-warning-50 border border-warning-200 rounded-lg">
                <p className="text-sm text-warning-800">
                  ⚠️ 检测到 {stats.anomalies.length} 次暴饮记录，建议每次饮水不超过 500ml
                </p>
              </div>
            )}
            {stats.healthScore.suggestions.slice(0, 3).map((suggestion, index) => (
              <div key={index} className="p-4 bg-primary-50 rounded-lg">
                <p className="text-sm text-primary-800">💧 {suggestion}</p>
              </div>
            ))}
            {stats.healthScore.suggestions.length === 0 && stats.anomalies.length === 0 && (
              <div className="p-4 bg-success-50 rounded-lg text-center">
                <p className="text-sm text-success-800">🎉 您的饮水习惯非常好，继续保持！</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <ResetConfirmModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={handleReset}
        recordCount={todayRecordCount}
      />
    </div>
  );
};
