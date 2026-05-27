import { useState } from 'react';
import { BarChart3, TrendingUp, Calendar, Clock, PieChart } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatisticsChart } from '@/components/charts/StatisticsChart';
import { IntakeHeatmap } from '@/components/charts/IntakeHeatmap';
import { useIntakeStore } from '@/store';
import { getWeeklyStats, getMonthlyStats } from '@/utils/health';

export const StatisticsPage = () => {
  const { records, goals } = useIntakeStore();
  const [chartType, setChartType] = useState<'line' | 'bar' | 'pie'>('bar');
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter'>('week');

  const weeklyStats = getWeeklyStats(records);
  const monthlyStats = getMonthlyStats(records);
  const activeGoal = goals.find(g => g.isActive) || goals[0];

  const periodOptions = [
    { value: 'week', label: '本周' },
    { value: 'month', label: '本月' },
    { value: 'quarter', label: '本季度' },
  ];

  const chartTypeOptions = [
    { value: 'bar', label: '柱状图', icon: BarChart3 },
    { value: 'line', label: '折线图', icon: TrendingUp },
    { value: 'pie', label: '饼图', icon: PieChart },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">统计分析</h1>
          <p className="text-gray-500 mt-1">多维度查看您的饮水数据</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {periodOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setPeriod(opt.value as any)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  period === opt.value
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">周期总饮水</p>
              <p className="text-2xl font-bold text-gray-900">
                {period === 'week' ? weeklyStats.total : monthlyStats.total} <span className="text-sm font-normal text-gray-500">ml</span>
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-success-100 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-success-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">日均饮水</p>
              <p className="text-2xl font-bold text-gray-900">
                {period === 'week' ? weeklyStats.averageDaily.toFixed(0) : monthlyStats.averageDaily.toFixed(0)} <span className="text-sm font-normal text-gray-500">ml</span>
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-warning-100 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-warning-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">饮水天数</p>
              <p className="text-2xl font-bold text-gray-900">
                {period === 'week' ? weeklyStats.daysWithData : monthlyStats.daysWithData} <span className="text-sm font-normal text-gray-500">天</span>
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-danger-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-danger-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">目标完成率</p>
              <p className="text-2xl font-bold text-gray-900">
                {period === 'week' 
                  ? ((weeklyStats.averageDaily / (activeGoal?.dailyTargetMl || 2000)) * 100).toFixed(1)
                  : ((monthlyStats.averageDaily / (activeGoal?.dailyTargetMl || 2000)) * 100).toFixed(1)
                } <span className="text-sm font-normal text-gray-500">%</span>
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-900">饮水趋势</h3>
          <div className="flex bg-gray-100 rounded-lg p-1">
            {chartTypeOptions.map(opt => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  onClick={() => setChartType(opt.value as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    chartType === opt.value
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
        <StatisticsChart type={chartType} period={period} height={400} />
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">饮水时段热力图</h3>
        <p className="text-sm text-gray-500 mb-4">展示最近7天每小时的饮水频次分布</p>
        <IntakeHeatmap height={300} />
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">时段分布分析</h3>
          <div className="space-y-4">
            {[
              { period: '早晨 (6:00-9:00)', percentage: 25, color: 'bg-yellow-400' },
              { period: '上午 (9:00-12:00)', percentage: 20, color: 'bg-blue-400' },
              { period: '下午 (12:00-18:00)', percentage: 30, color: 'bg-green-400' },
              { period: '晚间 (18:00-22:00)', percentage: 20, color: 'bg-purple-400' },
              { period: '夜间 (22:00-6:00)', percentage: 5, color: 'bg-gray-400' },
            ].map((item, index) => (
              <div key={index}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{item.period}</span>
                  <span className="font-medium text-gray-900">{item.percentage}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full transition-all duration-500`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">饮品类型分布</h3>
          <StatisticsChart type="pie" period="week" height={280} />
        </Card>
      </div>
    </div>
  );
};
