import { useMemo } from 'react';
import { Heart, TrendingUp, AlertTriangle, CheckCircle, Info, Activity } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { HealthGauge } from '@/components/charts/HealthGauge';
import { useIntakeStore } from '@/store';
import { calculateHealthScore, detectAnomalies, analyzeHabitPattern, generateHealthSuggestions } from '@/utils/health';

export const HealthPage = () => {
  const { records, goals } = useIntakeStore();
  const activeGoal = goals.find(g => g.isActive) || goals[0];

  const healthData = useMemo(() => {
    const healthScore = calculateHealthScore(records, 7);
    const anomalies = detectAnomalies(records);
    const habitPattern = analyzeHabitPattern(records);
    const suggestions = generateHealthSuggestions(healthScore, anomalies, habitPattern);
    
    return {
      healthScore,
      anomalies,
      habitPattern,
      suggestions,
    };
  }, [records]);

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-success-600';
    if (score >= 75) return 'text-primary-600';
    if (score >= 60) return 'text-warning-600';
    return 'text-danger-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-success-50 border-success-200';
    if (score >= 75) return 'bg-primary-50 border-primary-200';
    if (score >= 60) return 'bg-warning-50 border-warning-200';
    return 'bg-danger-50 border-danger-200';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">健康分析</h1>
        <p className="text-gray-500 mt-1">AI 智能分析您的饮水健康状况</p>
      </div>

      <Card className="p-6">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="flex-shrink-0">
            <HealthGauge score={healthData.healthScore.score} size={220} />
          </div>
          <div className="flex-1 w-full">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">健康评分详情</h3>
            <div className="space-y-4">
              {healthData.healthScore.factors.map((factor: any, index: number) => (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-700 font-medium">{factor.name}</span>
                    <span className={`font-semibold ${getScoreColor(factor.score)}`}>
                      {factor.score}分
                    </span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        factor.score >= 90 ? 'bg-success-500' :
                        factor.score >= 75 ? 'bg-primary-500' :
                        factor.score >= 60 ? 'bg-warning-500' : 'bg-danger-500'
                      }`}
                      style={{ width: `${factor.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{factor.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-warning-500" />
            <h3 className="text-lg font-semibold text-gray-900">异常检测</h3>
          </div>
          {healthData.anomalies.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 mx-auto mb-3 text-success-500" />
              <p className="text-gray-600">未检测到异常饮水行为</p>
              <p className="text-sm text-gray-400 mt-1">继续保持良好的饮水习惯</p>
            </div>
          ) : (
            <div className="space-y-3">
              {healthData.anomalies.slice(0, 5).map((anomaly: any, index: number) => (
                <div key={index} className={`p-3 rounded-lg border ${getScoreBg(40)}`}>
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-warning-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{anomaly.type}</p>
                      <p className="text-xs text-gray-600 mt-0.5">{anomaly.description}</p>
                      <p className="text-xs text-gray-500 mt-1">{anomaly.suggestion}</p>
                    </div>
                  </div>
                </div>
              ))}
              {healthData.anomalies.length > 5 && (
                <p className="text-sm text-gray-500 text-center pt-2">
                  还有 {healthData.anomalies.length - 5} 条异常记录
                </p>
              )}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-primary-500" />
            <h3 className="text-lg font-semibold text-gray-900">习惯分析</h3>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-gray-900">{healthData.habitPattern.avgDailyAmount}</p>
                <p className="text-xs text-gray-500 mt-1">日均饮水量 (ml)</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-gray-900">{healthData.habitPattern.avgDailyCount}</p>
                <p className="text-xs text-gray-500 mt-1">日均饮水次数</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-gray-900">{healthData.habitPattern.mostActiveHour}</p>
                <p className="text-xs text-gray-500 mt-1">最活跃时段</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl text-center">
                <p className="text-2xl font-bold text-gray-900">{healthData.habitPattern.regularityScore}</p>
                <p className="text-xs text-gray-500 mt-1">规律性评分</p>
              </div>
            </div>
            <div className="p-4 bg-primary-50 rounded-xl">
              <p className="text-sm text-primary-800">
                <strong>饮水模式：</strong>{healthData.habitPattern.pattern}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Heart className="w-5 h-5 text-danger-500" />
          <h3 className="text-lg font-semibold text-gray-900">健康建议</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {healthData.suggestions.map((suggestion: any, index: number) => (
            <div key={index} className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  suggestion.priority === 'high' ? 'bg-danger-100' :
                  suggestion.priority === 'medium' ? 'bg-warning-100' : 'bg-success-100'
                }`}>
                  <Info className={`w-4 h-4 ${
                    suggestion.priority === 'high' ? 'text-danger-600' :
                    suggestion.priority === 'medium' ? 'text-warning-600' : 'text-success-600'
                  }`} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{suggestion.title}</p>
                  <p className="text-sm text-gray-600 mt-1">{suggestion.description}</p>
                  {suggestion.action && (
                    <p className="text-sm text-primary-600 mt-2 font-medium">
                      → {suggestion.action}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">健康知识</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: '为什么要多喝水？',
              content: '水是人体的重要组成部分，约占体重的60%。充足的水分有助于维持正常的生理功能、促进新陈代谢、保持皮肤健康。',
            },
            {
              title: '最佳饮水时间',
              content: '早晨起床后、饭前半小时、饭后1小时、运动前后、睡前1小时都是适宜的饮水时间。避免一次大量饮水。',
            },
            {
              title: '脱水的危害',
              content: '轻度脱水会导致疲劳、注意力不集中；严重脱水可能影响肾脏功能、心血管健康，甚至危及生命。',
            },
          ].map((item, index) => (
            <div key={index} className="p-4 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-100">
              <h4 className="font-semibold text-gray-900 mb-2">{item.title}</h4>
              <p className="text-sm text-gray-600">{item.content}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
