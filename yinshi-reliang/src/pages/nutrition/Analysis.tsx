import ReactECharts from 'echarts-for-react';
import { Card, Tabs, Progress } from 'antd';
import { useAppStore } from '@/store';
import { calculateDailyProgress } from '@/utils/calculator';

export default function NutritionAnalysis() {
  const { nutritionGoal, getTodayTotal, weeklyStats } = useAppStore();

  const todayTotal = getTodayTotal();

  const caloriesProgress = calculateDailyProgress(todayTotal.calories, nutritionGoal.targetCalories);
  const proteinProgress = calculateDailyProgress(todayTotal.protein, nutritionGoal.targetProtein);
  const fatProgress = calculateDailyProgress(todayTotal.fat, nutritionGoal.targetFat);
  const carbsProgress = calculateDailyProgress(todayTotal.carbs, nutritionGoal.targetCarbs);

  const pieChartOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}kcal ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      data: ['早餐', '午餐', '晚餐', '加餐'],
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        data: [
          { value: 355, name: '早餐', itemStyle: { color: '#F59E0B' } },
          { value: 406, name: '午餐', itemStyle: { color: '#10B981' } },
          { value: 0, name: '晚餐', itemStyle: { color: '#3B82F6' } },
          { value: 78, name: '加餐', itemStyle: { color: '#8B5CF6' } },
        ],
      },
    ],
  };

  const weeklyNutrientOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['蛋白质', '脂肪', '碳水'],
      top: 0,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: weeklyStats.map((s) => s.date.slice(5)),
    },
    yAxis: {
      type: 'value',
      name: 'g',
    },
    series: [
      {
        name: '蛋白质',
        type: 'bar',
        stack: 'total',
        emphasis: { focus: 'series' },
        data: weeklyStats.map((s) => s.protein),
        itemStyle: { color: '#3B82F6' },
      },
      {
        name: '脂肪',
        type: 'bar',
        stack: 'total',
        emphasis: { focus: 'series' },
        data: weeklyStats.map((s) => s.fat),
        itemStyle: { color: '#F59E0B' },
      },
      {
        name: '碳水',
        type: 'bar',
        stack: 'total',
        emphasis: { focus: 'series' },
        data: weeklyStats.map((s) => s.carbs),
        itemStyle: { color: '#8B5CF6' },
      },
    ],
  };

  const proteinSources = [
    { name: '鸡胸肉', value: 37.2, percentage: 45 },
    { name: '鸡蛋', value: 6.4, percentage: 8 },
    { name: '牛奶', value: 7.5, percentage: 9 },
    { name: '全麦面包', value: 7.8, percentage: 9 },
    { name: '其他', value: 23.1, percentage: 29 },
  ];

  const tabItems = [
    {
      key: 'macros',
      label: '宏量营养素',
      children: (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="今日完成进度" className="border-0">
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">热量</span>
                    <span className="font-semibold">
                      {todayTotal.calories} / {nutritionGoal.targetCalories} kcal
                    </span>
                  </div>
                  <Progress
                    percent={caloriesProgress.percentage}
                    strokeColor="#F59E0B"
                    trailColor="#E5E7EB"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">蛋白质</span>
                    <span className="font-semibold">
                      {todayTotal.protein} / {nutritionGoal.targetProtein} g
                    </span>
                  </div>
                  <Progress
                    percent={proteinProgress.percentage}
                    strokeColor="#3B82F6"
                    trailColor="#E5E7EB"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">脂肪</span>
                    <span className="font-semibold">
                      {todayTotal.fat} / {nutritionGoal.targetFat} g
                    </span>
                  </div>
                  <Progress
                    percent={fatProgress.percentage}
                    strokeColor="#F59E0B"
                    trailColor="#E5E7EB"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">碳水化合物</span>
                    <span className="font-semibold">
                      {todayTotal.carbs} / {nutritionGoal.targetCarbs} g
                    </span>
                  </div>
                  <Progress
                    percent={carbsProgress.percentage}
                    strokeColor="#8B5CF6"
                    trailColor="#E5E7EB"
                  />
                </div>
              </div>
            </Card>

            <Card title="热量分布" className="border-0">
              <ReactECharts option={pieChartOption} style={{ height: '280px' }} opts={{ renderer: 'svg' }} />
            </Card>
          </div>

          <Card title="蛋白质来源分析" className="border-0">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {proteinSources.map((source) => (
                <div key={source.name} className="text-center">
                  <div className="w-20 h-20 mx-auto rounded-full bg-blue-50 flex items-center justify-center mb-3">
                    <span className="text-2xl font-bold text-blue-600">{source.value}</span>
                  </div>
                  <p className="font-medium text-gray-800">{source.name}</p>
                  <p className="text-sm text-gray-500">{source.percentage}%</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ),
    },
    {
      key: 'weekly',
      label: '每周对比',
      children: (
        <Card title="近7天营养素摄入" className="border-0">
          <ReactECharts option={weeklyNutrientOption} style={{ height: '350px' }} opts={{ renderer: 'svg' }} />
        </Card>
      ),
    },
    {
      key: 'advice',
      label: '营养建议',
      children: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card
            title="今日建议"
            className="border-0"
            styles={{ header: { backgroundColor: '#ECFDF5', borderBottom: 0 } }}
          >
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                <span className="text-2xl">✅</span>
                <div>
                  <p className="font-medium text-green-800">蛋白质摄入达标</p>
                  <p className="text-sm text-green-600">今日蛋白质摄入量已达到目标的66%，继续保持！</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg">
                <span className="text-2xl">⚠️</span>
                <div>
                  <p className="font-medium text-amber-800">注意碳水摄入</p>
                  <p className="text-sm text-amber-600">目前碳水摄入偏低，晚餐可适当增加主食。</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <span className="text-2xl">💡</span>
                <div>
                  <p className="font-medium text-blue-800">建议增加蔬果</p>
                  <p className="text-sm text-blue-600">今日蔬菜摄入不足，建议晚餐添加一份绿叶蔬菜。</p>
                </div>
              </div>
            </div>
          </Card>

          <Card
            title="膳食结构评分"
            className="border-0"
            styles={{ header: { backgroundColor: '#EFF6FF', borderBottom: 0 } }}
          >
            <div className="space-y-4">
              {[
                { name: '热量摄入', score: 75, color: '#10B981' },
                { name: '蛋白质', score: 85, color: '#3B82F6' },
                { name: '脂肪比例', score: 70, color: '#F59E0B' },
                { name: '碳水化合物', score: 60, color: '#8B5CF6' },
                { name: '膳食纤维', score: 55, color: '#EC4899' },
              ].map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-600">{item.name}</span>
                    <span className="font-semibold" style={{ color: item.color }}>
                      {item.score}分
                    </span>
                  </div>
                  <Progress
                    percent={item.score}
                    strokeColor={item.color}
                    trailColor="#E5E7EB"
                    showInfo={false}
                  />
                </div>
              ))}
              <div className="text-center pt-4 border-t">
                <p className="text-gray-500 text-sm">综合评分</p>
                <p className="text-4xl font-bold text-emerald-600 mt-1">69</p>
                <p className="text-sm text-gray-500 mt-1">良好，还有提升空间</p>
              </div>
            </div>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">营养分析</h1>

      <Card className="border-0 shadow-md">
        <Tabs defaultActiveKey="macros" items={tabItems} />
      </Card>
    </div>
  );
}
