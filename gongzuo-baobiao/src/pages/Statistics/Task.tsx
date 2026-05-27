import { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Download, Filter, Calendar, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

const TaskStatistics = () => {
  const [dateRange, setDateRange] = useState('month');
  const [statusFilter, setStatusFilter] = useState('all');

  const pieChartOption = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
    },
    series: [
      {
        name: '任务状态',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold',
          },
        },
        data: [
          { value: 45, name: '已完成', itemStyle: { color: '#10B981' } },
          { value: 32, name: '进行中', itemStyle: { color: '#3B82F6' } },
          { value: 18, name: '待开始', itemStyle: { color: '#FBBF24' } },
          { value: 8, name: '已延期', itemStyle: { color: '#EF4444' } },
          { value: 5, name: '已取消', itemStyle: { color: '#9CA3AF' } },
        ],
      },
    ],
  };

  const barChartOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    legend: {
      data: ['新增任务', '完成任务'],
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: ['第1周', '第2周', '第3周', '第4周'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '新增任务',
        type: 'bar',
        data: [28, 32, 25, 30],
        itemStyle: { color: '#94A3B8' },
      },
      {
        name: '完成任务',
        type: 'bar',
        data: [22, 28, 26, 24],
        itemStyle: { color: '#10B981' },
      },
    ],
  };

  const stackChartOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    legend: {
      data: ['高优先级', '中优先级', '低优先级'],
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
    },
    series: [
      {
        name: '高优先级',
        type: 'bar',
        stack: 'total',
        data: [12, 8, 5, 6, 3],
        itemStyle: { color: '#EF4444' },
      },
      {
        name: '中优先级',
        type: 'bar',
        stack: 'total',
        data: [25, 18, 15, 12, 8],
        itemStyle: { color: '#FBBF24' },
      },
      {
        name: '低优先级',
        type: 'bar',
        stack: 'total',
        data: [8, 6, 10, 8, 5],
        itemStyle: { color: '#10B981' },
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">任务统计</h1>
          <p className="text-gray-500 mt-1">多维度分析任务执行情况</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部状态</option>
              <option value="completed">已完成</option>
              <option value="in_progress">进行中</option>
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
              <p className="text-gray-500 text-sm">总任务数</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">108</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">已完成</p>
              <p className="text-3xl font-bold text-green-500 mt-1">45</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">完成率 41.7%</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">进行中</p>
              <p className="text-3xl font-bold text-blue-500 mt-1">32</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">已延期</p>
              <p className="text-3xl font-bold text-red-500 mt-1">8</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">任务状态分布</h3>
          <ReactECharts option={pieChartOption} style={{ height: '350px' }} />
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">每周任务趋势</h3>
          <ReactECharts option={barChartOption} style={{ height: '350px' }} />
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">各部门优先级任务分布</h3>
        <ReactECharts option={stackChartOption} style={{ height: '350px' }} />
      </div>
    </div>
  );
};

export default TaskStatistics;
