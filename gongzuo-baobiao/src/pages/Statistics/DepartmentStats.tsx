import { useState, useEffect, useCallback, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Building2,
  Clock,
  CheckCircle2,
  Users,
  Target,
  TrendingUp,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  BarChart3,
} from 'lucide-react';
import { mockUsers, mockTasks, mockTimesheets, mockDepartments } from '@/mock';
import type { Department } from '@/types';

interface PositionStats {
  position: string;
  employeeCount: number;
  avgHours: number;
  avgEffectiveRatio: number;
  avgCompletionRate: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
}

interface DeptSummary {
  deptId: number;
  deptName: string;
  leader: string;
  totalEmployees: number;
  totalHours: number;
  avgHours: number;
  effectiveRatio: number;
  overtimeHours: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  overdueTasks: number;
  positionBreakdown: PositionStats[];
}

const flattenDepartments = (depts: Department[]): { id: number; name: string; leader: string }[] => {
  const result: { id: number; name: string; leader: string }[] = [];
  const walk = (list: Department[]) => {
    for (const d of list) {
      result.push({ id: d.id, name: d.name, leader: d.leader });
      if (d.children) walk(d.children as Department[]);
    }
  };
  walk(depts);
  return result;
};

const getDepartmentDescendants = (deptId: number, depts: Department[]): number[] => {
  const ids: number[] = [deptId];
  const find = (list: Department[]) => {
    for (const d of list) {
      if (d.id === deptId && d.children) {
        const collectChildIds = (children: Department[]) => {
          for (const c of children) {
            ids.push(c.id);
            if (c.children) collectChildIds(c.children as Department[]);
          }
        };
        collectChildIds(d.children as Department[]);
        return;
      }
      if (d.children) find(d.children as Department[]);
    }
  };
  find(depts);
  return ids;
};

const computeDeptStats = (deptId: number): DeptSummary => {
  const flatDepts = flattenDepartments(mockDepartments);
  const deptInfo = flatDepts.find((d) => d.id === deptId);
  const descendantIds = getDepartmentDescendants(deptId, mockDepartments);
  const deptUsers = mockUsers.filter((u) => descendantIds.includes(u.departmentId) && u.status === 'active');

  const deptUserIds = deptUsers.map((u) => u.id);
  const deptSheets = mockTimesheets.filter((t) => deptUserIds.includes(t.userId));
  const deptTasks = mockTasks.filter(
    (t) => t.assigneeIds?.some((id) => deptUserIds.includes(id)) || deptUserIds.includes(t.assigneeId)
  );

  const totalHours = deptSheets.reduce((sum, t) => sum + t.hours, 0);
  const effectiveHours = deptSheets.reduce((sum, t) => {
    const eff = t.workhourBreakdown?.find((b) => b.type === 'effective');
    return sum + (eff?.hours || 0);
  }, 0);
  const overtimeHours = deptSheets.reduce((sum, t) => {
    const ot = t.workhourBreakdown?.find((b) => b.type === 'overtime');
    return sum + (ot?.hours || 0);
  }, 0);
  const avgHours = deptUsers.length > 0 ? totalHours / deptUsers.length : 0;
  const effectiveRatio = totalHours > 0 ? (effectiveHours / totalHours) * 100 : 0;
  const completedTasks = deptTasks.filter((t) => t.status === 'completed').length;
  const completionRate = deptTasks.length > 0 ? (completedTasks / deptTasks.length) * 100 : 0;
  const overdueTasks = deptTasks.filter((t) => t.status === 'overdue').length;

  const positionMap = new Map<string, { userIds: number[]; position: string }>();
  for (const u of deptUsers) {
    const pos = u.position || '未指定岗位';
    if (!positionMap.has(pos)) {
      positionMap.set(pos, { userIds: [], position: pos });
    }
    positionMap.get(pos)!.userIds.push(u.id);
  }

  const positionBreakdown: PositionStats[] = Array.from(positionMap.values()).map(({ position, userIds }) => {
    const posSheets = deptSheets.filter((t) => userIds.includes(t.userId));
    const posTasks = deptTasks.filter(
      (t) => t.assigneeIds?.some((id) => userIds.includes(id)) || userIds.includes(t.assigneeId)
    );
    const posTotalHours = posSheets.reduce((sum, t) => sum + t.hours, 0);
    const posEffectiveHours = posSheets.reduce((sum, t) => {
      const eff = t.workhourBreakdown?.find((b) => b.type === 'effective');
      return sum + (eff?.hours || 0);
    }, 0);
    const posCompleted = posTasks.filter((t) => t.status === 'completed').length;
    const posOverdue = posTasks.filter((t) => t.status === 'overdue').length;

    return {
      position,
      employeeCount: userIds.length,
      avgHours: userIds.length > 0 ? Number((posTotalHours / userIds.length).toFixed(1)) : 0,
      avgEffectiveRatio: posTotalHours > 0 ? Number(((posEffectiveHours / posTotalHours) * 100).toFixed(1)) : 0,
      avgCompletionRate: posTasks.length > 0 ? Number(((posCompleted / posTasks.length) * 100).toFixed(1)) : 0,
      totalTasks: posTasks.length,
      completedTasks: posCompleted,
      overdueTasks: posOverdue,
    };
  });

  return {
    deptId,
    deptName: deptInfo?.name || '-',
    leader: deptInfo?.leader || '-',
    totalEmployees: deptUsers.length,
    totalHours: Number(totalHours.toFixed(1)),
    avgHours: Number(avgHours.toFixed(1)),
    effectiveRatio: Number(effectiveRatio.toFixed(1)),
    overtimeHours: Number(overtimeHours.toFixed(1)),
    totalTasks: deptTasks.length,
    completedTasks,
    completionRate: Number(completionRate.toFixed(1)),
    overdueTasks,
    positionBreakdown,
  };
};

const useCountUp = (target: number, duration: number = 1200, delay: number = 0) => {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => {
      const startTime = performance.now();
      const animate = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Number((target * eased).toFixed(1)));
        if (progress < 1) requestAnimationFrame(animate);
        else setValue(target);
      };
      requestAnimationFrame(animate);
    }, delay);
    return () => clearTimeout(timer);
  }, [target, duration, delay]);
  return value;
};

const AnimatedValue = ({ value, decimals = 0, suffix = '', delay = 0 }: { value: number; decimals?: number; suffix?: string; delay?: number }) => {
  const animated = useCountUp(value, 1200, delay);
  const display = decimals > 0 ? animated.toFixed(decimals) : Math.round(animated).toString();
  return <span>{display}{suffix}</span>;
};

const SectionUnfold = ({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(30px)',
        transition: 'opacity 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      }}
    >
      {children}
    </div>
  );
};

const RowFloatIn = ({ children, index, className = '' }: { children: React.ReactNode; index: number; className?: string }) => {
  const [visible, setVisible] = useState(false);
  const delay = 200 + index * 120;
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        transition: 'opacity 0.45s ease-out, transform 0.45s ease-out',
      }}
    >
      {children}
    </div>
  );
};

const RingChart = ({ percent, size = 72, strokeWidth = 7, color, delay = 0 }: { percent: number; size?: number; strokeWidth?: number; color: string; delay?: number }) => {
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPercent / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      const startTime = performance.now();
      const animate = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / 1500, 1);
        const eased = 1 - Math.pow(1 - progress, 2);
        setAnimatedPercent(Number((percent * eased).toFixed(1)));
        if (progress < 1) requestAnimationFrame(animate);
        else setAnimatedPercent(percent);
      };
      requestAnimationFrame(animate);
    }, delay);
    return () => clearTimeout(timer);
  }, [percent, delay]);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#E5E7EB" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'none' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold text-gray-700">
          <AnimatedValue value={percent} decimals={1} suffix="%" delay={delay + 300} />
        </span>
      </div>
    </div>
  );
};

const DepartmentStats = () => {
  const leafDepts = useMemo(() => {
    const allFlat = flattenDepartments(mockDepartments);
    return allFlat.filter((d) => d.id !== 1);
  }, []);

  const [selectedDeptId, setSelectedDeptId] = useState(leafDepts[0]?.id || 0);
  const [statsKey, setStatsKey] = useState(0);
  const [expandedPosition, setExpandedPosition] = useState<string | null>(null);

  const stats = useMemo(() => computeDeptStats(selectedDeptId), [selectedDeptId]);

  const handleDeptChange = useCallback((id: number) => {
    setSelectedDeptId(id);
    setStatsKey((k) => k + 1);
    setExpandedPosition(null);
  }, []);

  const togglePosition = useCallback((pos: string) => {
    setExpandedPosition((prev) => (prev === pos ? null : pos));
  }, []);

  const trendChartOption = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: '#e5e7eb',
      textStyle: { color: '#374151' },
    },
    legend: {
      data: ['人均工时', '任务完成率'],
      top: 0,
      textStyle: { fontSize: 12, color: '#6B7280' },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: 40,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['1月', '2月', '3月', '4月', '5月', '6月'],
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisLabel: { color: '#9CA3AF' },
    },
    yAxis: [
      {
        type: 'value',
        name: '工时(h)',
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } },
        axisLabel: { color: '#9CA3AF' },
      },
      {
        type: 'value',
        name: '完成率(%)',
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { color: '#9CA3AF' },
      },
    ],
    series: [
      {
        name: '人均工时',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        data: [38.5, 40.2, 42.1, 39.8, 41.5, stats.avgHours],
        itemStyle: { color: '#3B82F6' },
        lineStyle: { width: 2.5 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.2)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.02)' },
            ],
          },
        },
        animationDuration: 2000,
        animationEasing: 'cubicInOut',
      },
      {
        name: '任务完成率',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        yAxisIndex: 1,
        data: [62, 58, 70, 65, 72, stats.completionRate],
        itemStyle: { color: '#10B981' },
        lineStyle: { width: 2.5 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(16, 185, 129, 0.15)' },
              { offset: 1, color: 'rgba(16, 185, 129, 0.02)' },
            ],
          },
        },
        animationDuration: 2000,
        animationEasing: 'cubicInOut',
      },
    ],
    animationDuration: 2000,
    animationEasing: 'cubicInOut',
  }), [stats.avgHours, stats.completionRate]);

  const positionBarOption = useMemo(() => {
    const positions = stats.positionBreakdown;
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e5e7eb',
        textStyle: { color: '#374151' },
      },
      legend: {
        data: ['平均工时', '完成任务数'],
        top: 0,
        textStyle: { fontSize: 12, color: '#6B7280' },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: 40,
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: positions.map((p) => p.position),
        axisLabel: { color: '#6B7280', fontSize: 11, rotate: positions.length > 4 ? 20 : 0 },
        axisLine: { lineStyle: { color: '#E5E7EB' } },
      },
      yAxis: [
        {
          type: 'value',
          name: '工时(h)',
          axisLabel: { color: '#9CA3AF' },
          splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } },
        },
        {
          type: 'value',
          name: '任务数',
          axisLabel: { color: '#9CA3AF' },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '平均工时',
          type: 'bar',
          data: positions.map((p) => p.avgHours),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: '#60A5FA' },
                { offset: 1, color: '#3B82F6' },
              ],
            },
            borderRadius: [4, 4, 0, 0],
          },
          barWidth: '30%',
          animationDuration: 1500,
          animationEasing: 'cubicOut',
        },
        {
          name: '完成任务数',
          type: 'bar',
          yAxisIndex: 1,
          data: positions.map((p) => p.completedTasks),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: '#34D399' },
                { offset: 1, color: '#10B981' },
              ],
            },
            borderRadius: [4, 4, 0, 0],
          },
          barWidth: '30%',
          animationDuration: 1500,
          animationEasing: 'cubicOut',
        },
      ],
      animationDuration: 1500,
    };
  }, [stats.positionBreakdown]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">部门数据汇总</h1>
          <p className="text-gray-500 mt-1">自动汇总部门全员工时与任务完成数据</p>
        </div>
        <div className="flex items-center gap-3">
          <Building2 className="w-4 h-4 text-gray-400" />
          <select
            value={selectedDeptId}
            onChange={(e) => handleDeptChange(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[180px]"
          >
            {leafDepts.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div key={statsKey}>
        <SectionUnfold delay={100}>
          <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{stats.deptName}</h2>
                <p className="text-indigo-100 text-sm mt-1">
                  负责人：{stats.leader} · 在职员工 {stats.totalEmployees} 人
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2 text-indigo-100">
                <BarChart3 className="w-4 h-4" />
                <span className="text-sm">部门基础统计 · {new Date().toLocaleDateString('zh-CN')}</span>
              </div>
            </div>
          </div>
        </SectionUnfold>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
          <SectionUnfold delay={200}>
            <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">部门总工时</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">
                    <AnimatedValue value={stats.totalHours} decimals={1} suffix="h" delay={300} />
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <p className="text-sm text-gray-400 mt-3">人均 <AnimatedValue value={stats.avgHours} decimals={1} suffix="h" delay={400} /></p>
            </div>
          </SectionUnfold>

          <SectionUnfold delay={300}>
            <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">有效工时占比</p>
                  <div className="mt-2">
                    <RingChart percent={stats.effectiveRatio} color="#10B981" delay={400} />
                  </div>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
          </SectionUnfold>

          <SectionUnfold delay={400}>
            <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">任务完成率</p>
                  <div className="mt-2">
                    <RingChart percent={stats.completionRate} color="#3B82F6" delay={500} />
                  </div>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
          </SectionUnfold>

          <SectionUnfold delay={500}>
            <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">逾期任务</p>
                  <div className="mt-2 flex items-center gap-2">
                    {stats.overdueTasks > 0 ? (
                      <>
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                        </span>
                        <span className="text-3xl font-bold text-red-500">
                          <AnimatedValue value={stats.overdueTasks} delay={600} />
                        </span>
                      </>
                    ) : (
                      <span className="text-3xl font-bold text-green-500">
                        <AnimatedValue value={0} delay={600} />
                      </span>
                    )}
                  </div>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
              </div>
              {stats.overdueTasks > 0 && (
                <div className="mt-3 p-2 bg-red-50 rounded-lg border border-red-100 text-red-600 text-xs flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  存在逾期任务，请关注
                </div>
              )}
            </div>
          </SectionUnfold>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <SectionUnfold delay={600}>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">趋势曲线</h3>
              <ReactECharts option={trendChartOption} style={{ height: '320px' }} opts={{ renderer: 'svg' }} />
            </div>
          </SectionUnfold>

          <SectionUnfold delay={700}>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">岗位平均工时与完成数</h3>
              {stats.positionBreakdown.length > 0 ? (
                <ReactECharts option={positionBarOption} style={{ height: '320px' }} opts={{ renderer: 'svg' }} />
              ) : (
                <div className="h-[320px] flex items-center justify-center text-gray-400 text-sm">暂无岗位数据</div>
              )}
            </div>
          </SectionUnfold>
        </div>

        <SectionUnfold delay={800} className="mt-6">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">岗位统计明细</h3>
              <span className="text-sm text-gray-400">共 {stats.positionBreakdown.length} 个岗位</span>
            </div>

            {stats.positionBreakdown.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-sm">该部门暂无岗位数据</div>
            ) : (
              <div className="space-y-3">
                {stats.positionBreakdown.map((pos, idx) => (
                  <RowFloatIn key={pos.position} index={idx}>
                    <div
                      className="border border-gray-100 rounded-xl hover:border-blue-200 hover:shadow-sm transition-all cursor-pointer"
                      onClick={() => togglePosition(pos.position)}
                    >
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                              <Users className="w-5 h-5 text-indigo-500" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{pos.position}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{pos.employeeCount} 人</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-center">
                              <p className="text-xs text-gray-400">平均工时</p>
                              <p className="text-lg font-bold text-blue-600 mt-0.5">{pos.avgHours}h</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xs text-gray-400">完成率</p>
                              <p className="text-lg font-bold text-green-600 mt-0.5">{pos.avgCompletionRate}%</p>
                            </div>
                            <div className="text-center">
                              <p className="text-xs text-gray-400">任务数</p>
                              <p className="text-lg font-bold text-gray-700 mt-0.5">{pos.totalTasks}</p>
                            </div>
                            {expandedPosition === pos.position ? (
                              <ChevronDown className="w-5 h-5 text-gray-400" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                        </div>
                      </div>

                      {expandedPosition === pos.position && (
                        <div className="border-t border-gray-100 px-4 py-4 bg-gray-50/50 rounded-b-xl">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-white rounded-lg p-3 border border-gray-100">
                              <p className="text-xs text-gray-400">有效工时占比</p>
                              <div className="mt-2">
                                <RingChart percent={pos.avgEffectiveRatio} size={60} strokeWidth={5} color="#10B981" delay={0} />
                              </div>
                            </div>
                            <div className="bg-white rounded-lg p-3 border border-gray-100">
                              <p className="text-xs text-gray-400">已完成任务</p>
                              <p className="text-2xl font-bold text-green-600 mt-2">
                                <CheckCircle2 className="w-5 h-5 inline mr-1" />{pos.completedTasks}
                              </p>
                            </div>
                            <div className="bg-white rounded-lg p-3 border border-gray-100">
                              <p className="text-xs text-gray-400">逾期任务</p>
                              <p className={`text-2xl font-bold mt-2 ${pos.overdueTasks > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                {pos.overdueTasks > 0 ? (
                                  <>
                                    <span className="relative flex h-2 w-2 inline-flex mr-1">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                                    </span>
                                    {pos.overdueTasks}
                                  </>
                                ) : '0'}
                              </p>
                            </div>
                            <div className="bg-white rounded-lg p-3 border border-gray-100">
                              <p className="text-xs text-gray-400">岗位人数</p>
                              <p className="text-2xl font-bold text-indigo-600 mt-2">
                                <Users className="w-5 h-5 inline mr-1" />{pos.employeeCount}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </RowFloatIn>
                ))}
              </div>
            )}
          </div>
        </SectionUnfold>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <SectionUnfold delay={900}>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">加班统计</h3>
              <div className="flex items-center gap-6">
                <div className="flex-1">
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">加班总时长</span>
                        <span className="text-sm font-medium text-orange-600">{stats.overtimeHours}h</span>
                      </div>
                      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-orange-400 rounded-full"
                          style={{
                            width: `${stats.totalHours > 0 ? Math.min((stats.overtimeHours / stats.totalHours) * 100, 100) : 0}%`,
                            transition: 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">有效工时</span>
                        <span className="text-sm font-medium text-green-600">{stats.effectiveRatio}%</span>
                      </div>
                      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-400 rounded-full"
                          style={{
                            width: `${stats.effectiveRatio}%`,
                            transition: 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <RingChart percent={stats.totalHours > 0 ? (stats.overtimeHours / stats.totalHours) * 100 : 0} size={90} strokeWidth={9} color="#F97316" delay={1000} />
                  <p className="text-xs text-center text-gray-400 mt-2">加班占比</p>
                </div>
              </div>
            </div>
          </SectionUnfold>

          <SectionUnfold delay={1000}>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">任务概览</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-xl">
                  <p className="text-xs text-gray-500">总任务</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">
                    <AnimatedValue value={stats.totalTasks} delay={1100} />
                  </p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-xl">
                  <p className="text-xs text-gray-500">已完成</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">
                    <AnimatedValue value={stats.completedTasks} delay={1200} />
                  </p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-xl">
                  <p className="text-xs text-gray-500">逾期</p>
                  <p className="text-2xl font-bold text-red-600 mt-1">
                    <AnimatedValue value={stats.overdueTasks} delay={1300} />
                  </p>
                </div>
              </div>
            </div>
          </SectionUnfold>
        </div>
      </div>
    </div>
  );
};

export default DepartmentStats;
