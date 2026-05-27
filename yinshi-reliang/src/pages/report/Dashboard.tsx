import { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Card, Tabs, DatePicker, Select } from 'antd';
import { useAppStore } from '@/store';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;

export default function ReportDashboard() {
  const { weeklyStats } = useAppStore();
  const [period, setPeriod] = useState('week');

  const weightTrendOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['体重', '目标体重'],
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
      data: weeklyStats.map((s) => dayjs(s.date).format('MM-DD')),
    },
    yAxis: {
      type: 'value',
      name: 'kg',
      min: 65,
      max: 75,
    },
    series: [
      {
        name: '体重',
        type: 'line',
        smooth: true,
        data: [70.5, 70.3, 70.2, 70.0, 69.8, 69.7, 69.5],
        lineStyle: { color: '#10B981', width: 3 },
        itemStyle: { color: '#10B981' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0.05)' },
            ],
          },
        },
      },
      {
        name: '目标体重',
        type: 'line',
        lineStyle: { color: '#EF4444', type: 'dashed', width: 2 },
        data: Array(7).fill(68),
        itemStyle: { color: '#EF4444' },
      },
    ],
  };

  const caloriesTrendOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['摄入热量', '目标热量'],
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
      data: weeklyStats.map((s) => dayjs(s.date).format('MM-DD')),
    },
    yAxis: {
      type: 'value',
      name: 'kcal',
    },
    series: [
      {
        name: '摄入热量',
        type: 'bar',
        data: weeklyStats.map((s) => s.calories),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#F59E0B' },
              { offset: 1, color: '#EF4444' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
        barWidth: 20,
      },
      {
        name: '目标热量',
        type: 'line',
        lineStyle: { color: '#10B981', type: 'dashed', width: 2 },
        data: Array(7).fill(2000),
        itemStyle: { color: '#10B981' },
      },
    ],
  };

  const nutrientCompareOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['蛋白质', '脂肪', '碳水'],
      top: 0,
    },
    radar: {
      indicator: [
        { name: '周一', max: 150 },
        { name: '周二', max: 150 },
        { name: '周三', max: 150 },
        { name: '周四', max: 150 },
        { name: '周五', max: 150 },
        { name: '周六', max: 150 },
        { name: '周日', max: 150 },
      ],
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: weeklyStats.map((s) => s.protein),
            name: '蛋白质',
            itemStyle: { color: '#3B82F6' },
            areaStyle: { color: 'rgba(59, 130, 246, 0.3)' },
          },
          {
            value: weeklyStats.map((s) => s.fat),
            name: '脂肪',
            itemStyle: { color: '#F59E0B' },
            areaStyle: { color: 'rgba(245, 158, 11, 0.3)' },
          },
          {
            value: weeklyStats.map((s) => Math.min(s.carbs / 2, 150)),
            name: '碳水',
            itemStyle: { color: '#8B5CF6' },
            areaStyle: { color: 'rgba(139, 92, 246, 0.3)' },
          },
        ],
      },
    ],
  };

  const summaryData = [
    { label: '平均热量摄入', value: '1,890', unit: 'kcal', color: 'text-orange-600' },
    { label: '平均蛋白质', value: '92', unit: 'g', color: 'text-blue-600' },
    { label: '达标天数', value: '5', unit: '天', color: 'text-emerald-600' },
    { label: '体重变化', value: '-1.0', unit: 'kg', color: 'text-emerald-600' },
  ];

  const tabItems = [
    {
      key: 'overview',
      label: '总览',
      children: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {summaryData.map((item) => (
              <Card key={item.label} className="border-0">
                <p className="text-gray-500 text-sm">{item.label}</p>
                <p className={`text-2xl font-bold ${item.color} mt-1`}>
                  {item.value}
                  <span className="text-sm font-normal text-gray-400 ml-1">{item.unit}</span>
                </p>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="体重趋势" className="border-0">
              <ReactECharts option={weightTrendOption} style={{ height: '300px' }} opts={{ renderer: 'svg' }} />
            </Card>
            <Card title="热量摄入趋势" className="border-0">
              <ReactECharts option={caloriesTrendOption} style={{ height: '300px' }} opts={{ renderer: 'svg' }} />
            </Card>
          </div>
        </div>
      ),
    },
    {
      key: 'nutrients',
      label: '营养素分析',
      children: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="营养素雷达图" className="border-0">
            <ReactECharts option={nutrientCompareOption} style={{ height: '350px' }} opts={{ renderer: 'svg' }} />
          </Card>
          <Card title="每日营养素详情" className="border-0">
            <div className="space-y-4">
              {weeklyStats.map((stat, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-800 mb-2">{dayjs(stat.date).format('MM月DD日')}</p>
                  <div className="grid grid-cols-4 gap-2 text-sm">
                    <div className="text-center">
                      <p className="text-orange-600 font-semibold">{stat.calories}</p>
                      <p className="text-gray-500">kcal</p>
                    </div>
                    <div className="text-center">
                      <p className="text-blue-600 font-semibold">{stat.protein}</p>
                      <p className="text-gray-500">蛋白质g</p>
                    </div>
                    <div className="text-center">
                      <p className="text-amber-600 font-semibold">{stat.fat}</p>
                      <p className="text-gray-500">脂肪g</p>
                    </div>
                    <div className="text-center">
                      <p className="text-purple-600 font-semibold">{stat.carbs}</p>
                      <p className="text-gray-500">碳水g</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ),
    },
    {
      key: 'comparison',
      label: '对比分析',
      children: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card title="本周 vs 上周" className="border-0">
            <div className="space-y-6">
              {[
                { name: '热量摄入', current: 1890, last: 1950, unit: 'kcal' },
                { name: '蛋白质', current: 92, last: 85, unit: 'g' },
                { name: '脂肪', current: 52, last: 58, unit: 'g' },
                { name: '碳水化合物', current: 245, last: 260, unit: 'g' },
              ].map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">{item.name}</span>
                    <span className="font-semibold">
                      {item.current} {item.unit}
                      <span
                        className={`text-sm ml-2 ${
                          item.current < item.last ? 'text-emerald-600' : 'text-orange-600'
                        }`}
                      >
                        {item.current < item.last ? '↓' : '↑'}
                        {Math.abs(((item.current - item.last) / item.last) * 100).toFixed(1)}%
                      </span>
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${Math.min((item.current / item.last) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">上周: {item.last} {item.unit}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card title="达标情况" className="border-0">
            <div className="space-y-4">
              {[
                { name: '热量达标', days: 5, total: 7, color: '#F59E0B' },
                { name: '蛋白质达标', days: 6, total: 7, color: '#3B82F6' },
                { name: '脂肪达标', days: 4, total: 7, color: '#F59E0B' },
                { name: '碳水达标', days: 3, total: 7, color: '#8B5CF6' },
              ].map((item) => (
                <div key={item.name} className="flex items-center gap-4">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${item.color}20` }}
                  >
                    <span className="text-xl font-bold" style={{ color: item.color }}>
                      {item.days}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-sm text-gray-500">{item.days}/{item.total} 天</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-800">
                      {Math.round((item.days / item.total) * 100)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-800">数据报表</h1>
        <div className="flex items-center gap-4">
          <Select value={period} onChange={setPeriod} className="w-32">
            <Option value="week">本周</Option>
            <Option value="month">本月</Option>
            <Option value="quarter">本季度</Option>
          </Select>
          <RangePicker
            defaultValue={[dayjs().subtract(7, 'day'), dayjs()]}
            format="YYYY-MM-DD"
          />
        </div>
      </div>

      <Card className="border-0 shadow-md">
        <Tabs defaultActiveKey="overview" items={tabItems} />
      </Card>
    </div>
  );
}
