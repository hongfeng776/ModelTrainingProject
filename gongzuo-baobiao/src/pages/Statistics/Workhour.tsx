import { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Download, Filter, Calendar, Users, TrendingUp } from 'lucide-react';

const WorkhourStatistics = () => {
  const [dateRange, setDateRange] = useState('week');
  const [deptFilter, setDeptFilter] = useState('all');

  const barChartOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    legend: {
      data: ['计划工时', '实际工时'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: ['技术部', '产品部', '运营部', '市场部', '人事部'],
    },
    yAxis: {
      type: 'value',
      name: '小时',
    },
    series: [
      {
        name: '计划工时',
        type: 'bar',
        data: [320, 280, 250, 220, 180],
        itemStyle: { color: '#94A3B8' },
      },
      {
        name: '实际工时',
        type: 'bar',
        data: [305, 275, 240, 210, 175],
        itemStyle: { color: '#3B82F6' },
      },
    ],
  };

  const lineChartOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['工时趋势'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['1月', '2月', '3月', '4月', '5月', '6月'],
    },
    yAxis: {
      type: 'value',
      name: '小时',
    },
    series: [
      {
        name: '工时趋势',
        type: 'line',
        smooth: true,
        data: [1200, 1350, 1280, 1420, 1500, 1650],
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.05)' },
            ],
          },
        },
        itemStyle: { color: '#3B82F6' },
      },
    ],
  };

  const heatmapOption = {
    tooltip: {
      position: 'top',
    },
    grid: {
      height: '50%',
      top: '10%',
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      splitArea: { show: true },
    },
    yAxis: {
      type: 'category',
      data: ['技术部', '产品部', '运营部', '市场部'],
      splitArea: { show: true },
    },
    visualMap: {
      min: 0,
      max: 100,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '5%',
      inRange: {
        color: ['#E0F2FE', '#7DD3FC', '#3B82F6', '#1D4ED8'],
      },
    },
    series: [
      {
        name: '工时热力图',
        type: 'heatmap',
        data: [
          [0, 0, 85], [1, 0, 92], [2, 0, 88], [3, 0, 95], [4, 0, 78], [5, 0, 45], [6, 0, 20],
          [0, 1, 75], [1, 1, 82], [2, 1, 78], [3, 1, 88], [4, 1, 72], [5, 1, 35], [6, 1, 15],
          [0, 2, 65], [1, 2, 72], [2, 2, 68], [3, 2, 75], [4, 2, 62], [5, 2, 25], [6, 2, 10],
          [0, 3, 55], [1, 3, 62], [2, 3, 58], [3, 3, 65], [4, 3, 52], [5, 3, 20], [6, 3, 8],
        ],
        label: {
          show: true,
          color: '#000',
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">工时统计</h1>
          <p className="text-gray-500 mt-1">多维度分析工时数据</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部部门</option>
              <option value="2">技术部</option>
              <option value="3">产品部</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="week">本周</option>
              <option value="month">本月</option>
              <option value="quarter">本季度</option>
              <option value="year">本年</option>
            </select>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">总工时</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">1,256h</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-green-500 text-sm mt-2">↑ 12.5% 较上周</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <p className="text-gray-500 text-sm">人均工时</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">42.5h</p>
          <p className="text-green-500 text-sm mt-2">↑ 8.2% 较上周</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <p className="text-gray-500 text-sm">部门数量</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">5</p>
          <p className="text-gray-400 text-sm mt-2">参与统计</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <p className="text-gray-500 text-sm">员工人数</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">128</p>
          <p className="text-gray-400 text-sm mt-2">填报工时</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">各部门工时对比</h3>
          <ReactECharts option={barChartOption} style={{ height: '350px' }} />
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">月度工时趋势</h3>
          <ReactECharts option={lineChartOption} style={{ height: '350px' }} />
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">部门工时热力图</h3>
        <ReactECharts option={heatmapOption} style={{ height: '400px' }} />
      </div>
    </div>
  );
};

export default WorkhourStatistics;
