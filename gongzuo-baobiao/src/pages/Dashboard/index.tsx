import { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Users,
  Clock,
  ClipboardList,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  ChevronRight,
} from 'lucide-react';
import { mockTasks, mockTimesheets, mockUsers } from '@/mock';
import { formatDate } from '@/utils/format';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTasks: 0,
    todayHours: 0,
    completedTasks: 0,
  });

  useEffect(() => {
    const today = formatDate(new Date());
    const todayTimesheets = mockTimesheets.filter(
      (t) => t.workDate === today || t.status === 'approved'
    );
    const todayHours = todayTimesheets.reduce((sum, t) => sum + t.hours, 0);

    setStats({
      totalUsers: mockUsers.length,
      totalTasks: mockTasks.length,
      todayHours,
      completedTasks: mockTasks.filter((t) => t.status === 'completed').length,
    });
  }, []);

  const statCards = [
    {
      title: '总用户数',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      trend: '+12%',
      trendUp: true,
    },
    {
      title: '任务总数',
      value: stats.totalTasks,
      icon: ClipboardList,
      color: 'bg-green-500',
      trend: '+8%',
      trendUp: true,
    },
    {
      title: '今日工时',
      value: `${stats.todayHours}h`,
      icon: Clock,
      color: 'bg-orange-500',
      trend: '-3%',
      trendUp: false,
    },
    {
      title: '已完成任务',
      value: stats.completedTasks,
      icon: CheckCircle2,
      color: 'bg-purple-500',
      trend: '+15%',
      trendUp: true,
    },
  ];

  const workhourChartOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['计划工时', '实际工时'],
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    },
    yAxis: {
      type: 'value',
      name: '小时',
    },
    series: [
      {
        name: '计划工时',
        type: 'bar',
        data: [40, 35, 42, 38, 45, 20, 10],
        itemStyle: { color: '#94A3B8' },
      },
      {
        name: '实际工时',
        type: 'bar',
        data: [38, 36, 40, 35, 42, 18, 8],
        itemStyle: { color: '#3B82F6' },
      },
    ],
  };

  const taskPieChartOption = {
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
          { value: 2, name: '待开始', itemStyle: { color: '#FBBF24' } },
          { value: 2, name: '进行中', itemStyle: { color: '#3B82F6' } },
          { value: 1, name: '已完成', itemStyle: { color: '#10B981' } },
        ],
      },
    ],
  };

  const recentTasks = mockTasks.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">首页仪表盘</h1>
          <p className="text-gray-500 mt-1">欢迎回来，查看您的工作概览</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
              <div
                className={`flex items-center gap-1 text-sm ${
                  card.trendUp ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {card.trendUp ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {card.trend}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-gray-500 text-sm">{card.title}</p>
              <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">本周工时统计</h3>
          <ReactECharts option={workhourChartOption} style={{ height: '300px' }} />
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">任务状态分布</h3>
          <ReactECharts option={taskPieChartOption} style={{ height: '300px' }} />
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">最近任务</h3>
          <button className="flex items-center gap-1 text-blue-600 text-sm hover:text-blue-700">
            查看全部 <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-500 text-sm border-b">
                <th className="pb-3 font-medium">任务名称</th>
                <th className="pb-3 font-medium">负责人</th>
                <th className="pb-3 font-medium">优先级</th>
                <th className="pb-3 font-medium">状态</th>
                <th className="pb-3 font-medium">截止日期</th>
              </tr>
            </thead>
            <tbody>
              {recentTasks.map((task) => {
                const assignee = mockUsers.find((u) => u.id === task.assigneeId);
                return (
                  <tr key={task.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-4">
                      <p className="font-medium text-gray-800">{task.title}</p>
                    </td>
                    <td className="py-4 text-gray-600">{assignee?.realName || '-'}</td>
                    <td className="py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          task.priority === 'urgent'
                            ? 'bg-red-100 text-red-600'
                            : task.priority === 'high'
                            ? 'bg-orange-100 text-orange-600'
                            : task.priority === 'medium'
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {task.priority === 'urgent'
                          ? '紧急'
                          : task.priority === 'high'
                          ? '高'
                          : task.priority === 'medium'
                          ? '中'
                          : '低'}
                      </span>
                    </td>
                    <td className="py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          task.status === 'completed'
                            ? 'bg-green-100 text-green-600'
                            : task.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-yellow-100 text-yellow-600'
                        }`}
                      >
                        {task.status === 'completed'
                          ? '已完成'
                          : task.status === 'in_progress'
                          ? '进行中'
                          : '待开始'}
                      </span>
                    </td>
                    <td className="py-4 text-gray-600">{task.endDate}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
