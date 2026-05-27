import { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { RefreshCw } from 'lucide-react';

const ChartsVisualization = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const gaugeOption = {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 5,
        itemStyle: {
          color: '#3B82F6',
          shadowColor: 'rgba(59, 130, 246, 0.5)',
          shadowBlur: 10,
        },
        progress: {
          show: true,
          roundCap: true,
          width: 18,
        },
        pointer: {
          show: false,
        },
        axisLine: {
          roundCap: true,
          lineStyle: {
            width: 18,
            color: [[1, '#E5E7EB']],
          },
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          show: false,
        },
        axisLabel: {
          show: false,
        },
        anchor: {
          show: false,
        },
        title: {
          show: false,
        },
        detail: {
          valueAnimation: true,
          width: '60%',
          lineHeight: 40,
          borderRadius: 8,
          offsetCenter: [0, '-15%'],
          fontSize: 32,
          fontWeight: 'bolder',
          formatter: '{value}%',
          color: 'inherit',
        },
        data: [{ value: 78 }],
      },
    ],
  };

  const radarOption = {
    radar: {
      indicator: [
        { name: '工作效率', max: 100 },
        { name: '任务完成率', max: 100 },
        { name: '工时利用率', max: 100 },
        { name: '团队协作', max: 100 },
        { name: '质量评分', max: 100 },
      ],
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: [85, 78, 92, 88, 76],
            name: '技术部',
            areaStyle: { color: 'rgba(59, 130, 246, 0.3)' },
            lineStyle: { color: '#3B82F6' },
            itemStyle: { color: '#3B82F6' },
          },
          {
            value: [75, 82, 78, 90, 85],
            name: '产品部',
            areaStyle: { color: 'rgba(16, 185, 129, 0.3)' },
            lineStyle: { color: '#10B981' },
            itemStyle: { color: '#10B981' },
          },
        ],
      },
    ],
    legend: {
      data: ['技术部', '产品部'],
      bottom: 0,
    },
  };

  const scatterOption = {
    tooltip: {
      trigger: 'axis',
      showDelay: 0,
      axisPointer: {
        type: 'cross',
      },
    },
    xAxis: {
      type: 'value',
      name: '工时投入',
      nameLocation: 'middle',
      nameGap: 30,
    },
    yAxis: {
      type: 'value',
      name: '任务产出',
      nameLocation: 'middle',
      nameGap: 30,
    },
    series: [
      {
        type: 'scatter',
        symbolSize: (data: number[]) => Math.sqrt(data[2]) * 5,
        data: [
          [10.0, 8.04, 20],
          [8.0, 6.95, 15],
          [13.0, 7.58, 25],
          [9.0, 8.81, 18],
          [11.0, 8.33, 22],
          [14.0, 9.96, 28],
          [6.0, 7.24, 12],
          [4.0, 4.26, 8],
          [12.0, 10.84, 30],
          [7.0, 4.82, 14],
          [5.0, 5.68, 10],
        ],
        itemStyle: {
          color: '#3B82F6',
        },
      },
    ],
  };

  const areaChartOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['技术部', '产品部', '运营部'],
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
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '技术部',
        type: 'line',
        smooth: true,
        areaStyle: { color: 'rgba(59, 130, 246, 0.3)' },
        data: [120, 132, 101, 134, 90, 230, 210, 182, 191, 234, 290, 330],
        itemStyle: { color: '#3B82F6' },
      },
      {
        name: '产品部',
        type: 'line',
        smooth: true,
        areaStyle: { color: 'rgba(16, 185, 129, 0.3)' },
        data: [82, 93, 90, 120, 110, 150, 140, 130, 150, 180, 210, 250],
        itemStyle: { color: '#10B981' },
      },
      {
        name: '运营部',
        type: 'line',
        smooth: true,
        areaStyle: { color: 'rgba(245, 158, 11, 0.3)' },
        data: [60, 72, 71, 82, 93, 100, 110, 105, 120, 140, 160, 180],
        itemStyle: { color: '#F59E0B' },
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">图表展示</h1>
          <p className="text-gray-500 mt-1">多维度数据可视化</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50">
          <RefreshCw className="w-4 h-4" />
          刷新数据
        </button>
      </div>

      <div className="flex gap-2">
        {['overview', 'comparison', 'trend'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {tab === 'overview' ? '概览图表' : tab === 'comparison' ? '对比分析' : '趋势分析'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">整体完成率</h3>
          <ReactECharts option={gaugeOption} style={{ height: '200px' }} />
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">部门绩效</h3>
          <ReactECharts option={radarOption} style={{ height: '250px' }} />
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">投入产出散点</h3>
          <ReactECharts option={scatterOption} style={{ height: '250px' }} />
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">年度工时趋势</h3>
        <ReactECharts option={areaChartOption} style={{ height: '400px' }} />
      </div>
    </div>
  );
};

export default ChartsVisualization;
