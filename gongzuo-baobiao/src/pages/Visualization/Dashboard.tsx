import ReactECharts from 'echarts-for-react';
import { RefreshCw, Maximize2 } from 'lucide-react';

const DashboardVisual = () => {
  const realtimeChartOption = {
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
    },
    yAxis: {
      type: 'value',
      name: '任务数',
    },
    series: [
      {
        name: '新增任务',
        type: 'line',
        smooth: true,
        data: [12, 18, 25, 15, 8, 22, 30, 28, 20, 10],
        itemStyle: { color: '#3B82F6' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.05)' },
            ],
          },
        },
      },
      {
        name: '完成任务',
        type: 'line',
        smooth: true,
        data: [10, 15, 20, 12, 6, 18, 25, 22, 15, 8],
        itemStyle: { color: '#10B981' },
      },
    ],
  };

  const deptWorkloadOption = {
    tooltip: {
      trigger: 'item',
    },
    series: [
      {
        type: 'treemap',
        data: [
          { name: '技术部', value: 450, itemStyle: { color: '#3B82F6' } },
          { name: '产品部', value: 280, itemStyle: { color: '#10B981' } },
          { name: '运营部', value: 220, itemStyle: { color: '#F59E0B' } },
          { name: '市场部', value: 180, itemStyle: { color: '#EF4444' } },
          { name: '人事部', value: 120, itemStyle: { color: '#8B5CF6' } },
        ],
        label: {
          show: true,
          formatter: '{b}\n{c}h',
        },
        breadcrumb: { show: false },
      },
    ],
  };

  const progressBarOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'value',
      max: 100,
    },
    yAxis: {
      type: 'category',
      data: ['张三', '李四', '王五', '赵六', '钱七'],
    },
    series: [
      {
        type: 'bar',
        data: [85, 72, 90, 68, 78],
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 1, y2: 0,
            colorStops: [
              { offset: 0, color: '#3B82F6' },
              { offset: 1, color: '#60A5FA' },
            ],
          },
          borderRadius: [0, 4, 4, 0],
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}%',
        },
        barWidth: 20,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">综合看板</h1>
          <p className="text-gray-500 mt-1">实时数据监控大屏</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50">
            <Maximize2 className="w-4 h-4" />
            全屏
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50">
            <RefreshCw className="w-4 h-4" />
            刷新
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: '今日工时', value: '1,256h', trend: '+12.5%', color: 'blue' },
          { label: '任务完成率', value: '78.5%', trend: '+5.2%', color: 'green' },
          { label: '活跃用户', value: '128人', trend: '+8人', color: 'purple' },
          { label: '待审核工时', value: '23条', trend: '-5条', color: 'orange' },
        ].map((item, index) => (
          <div key={index} className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
            <p className="text-blue-100 text-sm">{item.label}</p>
            <p className="text-3xl font-bold mt-2">{item.value}</p>
            <p className="text-blue-200 text-sm mt-2">{item.trend} 较昨日</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">实时任务动态</h3>
          <ReactECharts option={realtimeChartOption} style={{ height: '300px' }} />
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">部门工作量分布</h3>
          <ReactECharts option={deptWorkloadOption} style={{ height: '300px' }} />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">员工完成进度TOP5</h3>
        <ReactECharts option={progressBarOption} style={{ height: '350px' }} />
      </div>
    </div>
  );
};

export default DashboardVisual;
