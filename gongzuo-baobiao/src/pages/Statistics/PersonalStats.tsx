import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Timer,
  Target,
  BarChart3,
  Calendar,
} from 'lucide-react';
import { mockUsers, mockTasks, mockTimesheets } from '@/mock';

type TimePeriod = 'daily' | 'weekly' | 'monthly';

interface PersonalStatsData {
  totalHours: number;
  effectiveHours: number;
  effectiveRatio: number;
  overtimeHours: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  overdueTasks: number;
}

const useCountUp = (target: number, duration: number = 1200, delay: number = 0) => {
  const [value, setValue] = useState(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      startTimeRef.current = null;
      const start = performance.now();
      const animate = (now: number) => {
        if (!startTimeRef.current) startTimeRef.current = now;
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Number((target * eased).toFixed(1)));
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setValue(target);
        }
      };
      requestAnimationFrame(animate);
    }, delay);
    return () => clearTimeout(timer);
  }, [target, duration, delay]);

  return value;
};

const AnimatedDigit = ({ digit, delay }: { digit: string; delay: number }) => {
  const [visible, setVisible] = useState(false);
  const [bounce, setBounce] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setVisible(true);
      setBounce(true);
    }, delay);
    const t2 = setTimeout(() => setBounce(false), delay + 400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [delay]);

  return (
    <span
      className="inline-block transition-transform duration-300"
      style={{
        opacity: visible ? 1 : 0,
        transform: bounce ? 'translateY(-6px)' : 'translateY(0)',
      }}
    >
      {digit}
    </span>
  );
};

const AnimatedNumber = ({ value, decimals = 0, suffix = '', delay = 0 }: { value: number; decimals?: number; suffix?: string; delay?: number }) => {
  const animatedValue = useCountUp(value, 1200, delay);
  const formatted = decimals > 0 ? animatedValue.toFixed(decimals) : Math.round(animatedValue).toString();
  const digits = formatted.split('');

  return (
    <span className="inline-flex items-baseline">
      {digits.map((d, i) => (
        <AnimatedDigit key={`${d}-${i}`} digit={d} delay={delay + i * 60} />
      ))}
      {suffix && <span className="ml-0.5 text-lg">{suffix}</span>}
    </span>
  );
};

const RingChart = ({ percent, size = 80, strokeWidth = 8, color, trailColor = '#E5E7EB', delay = 0 }: { percent: number; size?: number; strokeWidth?: number; color: string; trailColor?: string; delay?: number }) => {
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPercent / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      const duration = 1500;
      const startTime = performance.now();
      const animate = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 2);
        setAnimatedPercent(Number((percent * eased).toFixed(1)));
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setAnimatedPercent(percent);
        }
      };
      requestAnimationFrame(animate);
    }, delay);
    return () => clearTimeout(timer);
  }, [percent, delay]);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trailColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-none"
          style={{ transition: 'none' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-bold text-gray-700">
          <AnimatedNumber value={percent} decimals={1} suffix="%" delay={delay + 300} />
        </span>
      </div>
    </div>
  );
};

const PulseIndicator = ({ count, delay = 0 }: { count: number; delay?: number }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  if (!visible) return <span>-</span>;

  return (
    <div className="flex items-center gap-2">
      <span className="relative flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
      </span>
      <span className="text-3xl font-bold text-red-500">
        <AnimatedNumber value={count} delay={delay} />
      </span>
      <span className="text-sm text-red-400 font-medium">逾期</span>
    </div>
  );
};

const ExpandCard = ({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) => {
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
        transform: visible ? 'scale(1)' : 'scale(0.7)',
        transition: 'opacity 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      {children}
    </div>
  );
};

const computeStats = (userId: number, period: TimePeriod): PersonalStatsData => {
  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'daily':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'weekly': {
      const day = now.getDay() || 7;
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + 1);
      break;
    }
    case 'monthly':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
  }

  const dateStr = (d: Date) => d.toISOString().slice(0, 10);
  const startStr = dateStr(startDate);
  const endStr = dateStr(now);

  const userSheets = mockTimesheets.filter(
    (t) => t.userId === userId && t.workDate >= startStr && t.workDate <= endStr
  );

  const totalHours = userSheets.reduce((sum, t) => sum + t.hours, 0);
  const effectiveHours = userSheets.reduce((sum, t) => {
    const effective = t.workhourBreakdown?.find((b) => b.type === 'effective');
    return sum + (effective?.hours || 0);
  }, 0);
  const overtimeHours = userSheets.reduce((sum, t) => {
    const overtime = t.workhourBreakdown?.find((b) => b.type === 'overtime');
    return sum + (overtime?.hours || 0);
  }, 0);
  const effectiveRatio = totalHours > 0 ? (effectiveHours / totalHours) * 100 : 0;

  const userAssignments = mockTasks.filter(
    (t) => t.assigneeId === userId || t.assigneeIds?.includes(userId)
  );
  const totalTasks = userAssignments.length;
  const completedTasks = userAssignments.filter((t) => t.status === 'completed').length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const overdueTasks = userAssignments.filter((t) => t.status === 'overdue').length;

  return {
    totalHours: Number(totalHours.toFixed(1)),
    effectiveHours: Number(effectiveHours.toFixed(1)),
    effectiveRatio: Number(effectiveRatio.toFixed(1)),
    overtimeHours: Number(overtimeHours.toFixed(1)),
    totalTasks,
    completedTasks,
    completionRate: Number(completionRate.toFixed(1)),
    overdueTasks,
  };
};

const PersonalStats = () => {
  const [selectedUserId, setSelectedUserId] = useState(mockUsers[0]?.id || 0);
  const [period, setPeriod] = useState<TimePeriod>('weekly');
  const [statsKey, setStatsKey] = useState(0);

  const activeUsers = mockUsers.filter((u) => u.status === 'active');
  const selectedUser = mockUsers.find((u) => u.id === selectedUserId);

  const stats = computeStats(selectedUserId, period);

  const handleUserChange = useCallback((userId: number) => {
    setSelectedUserId(userId);
    setStatsKey((k) => k + 1);
  }, []);

  const handlePeriodChange = useCallback((p: TimePeriod) => {
    setPeriod(p);
    setStatsKey((k) => k + 1);
  }, []);

  const periodLabel: Record<TimePeriod, string> = {
    daily: '每日',
    weekly: '每周',
    monthly: '每月',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">个人数据统计</h1>
          <p className="text-gray-500 mt-1">自动计算个人工时与任务完成情况</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedUserId}
            onChange={(e) => handleUserChange(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[160px]"
          >
            {activeUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.realName} ({u.employeeId})
              </option>
            ))}
          </select>
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            {(['daily', 'weekly', 'monthly'] as TimePeriod[]).map((p) => (
              <button
                key={p}
                onClick={() => handlePeriodChange(p)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  period === p
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {periodLabel[p]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {selectedUser && (
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold backdrop-blur-sm">
              {selectedUser.realName.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold">{selectedUser.realName}</h2>
              <p className="text-blue-100 text-sm mt-1">
                {selectedUser.position} · {selectedUser.employeeId}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2 text-blue-100">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">
                {periodLabel[period]}统计 · {new Date().toLocaleDateString('zh-CN')}
              </span>
            </div>
          </div>
        </div>
      )}

      <div key={statsKey}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ExpandCard delay={100} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{periodLabel[period]}总工时</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  <AnimatedNumber value={stats.totalHours} decimals={1} suffix="h" delay={200} />
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <p className="text-sm text-gray-400 mt-3">有效工时 {stats.effectiveHours}h</p>
          </ExpandCard>

          <ExpandCard delay={200} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">有效工时占比</p>
                <div className="mt-2">
                  <RingChart percent={stats.effectiveRatio} color="#10B981" delay={300} />
                </div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </ExpandCard>

          <ExpandCard delay={300} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">加班总时长</p>
                <p className="text-3xl font-bold text-orange-500 mt-2">
                  <AnimatedNumber value={stats.overtimeHours} decimals={1} suffix="h" delay={400} />
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <Timer className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </ExpandCard>

          <ExpandCard delay={400} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">总任务数</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  <AnimatedNumber value={stats.totalTasks} delay={500} />
                </p>
              </div>
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </ExpandCard>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
          <ExpandCard delay={500} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">已完成任务</p>
                <p className="text-3xl font-bold text-green-500 mt-2">
                  <AnimatedNumber value={stats.completedTasks} delay={600} />
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </ExpandCard>

          <ExpandCard delay={600} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">任务完成率</p>
                <div className="mt-2">
                  <RingChart percent={stats.completionRate} color="#3B82F6" delay={700} />
                </div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </ExpandCard>

          <ExpandCard delay={700} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-2">逾期任务</p>
                <PulseIndicator count={stats.overdueTasks} delay={800} />
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            {stats.overdueTasks > 0 && (
              <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-100">
                <div className="flex items-center gap-2 text-red-600 text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  <span>存在 {stats.overdueTasks} 项逾期任务，请及时处理</span>
                </div>
              </div>
            )}
          </ExpandCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <ExpandCard delay={800} className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">工时构成分析</h3>
            <div className="space-y-4">
              <WorkhourBar label="有效工时" value={stats.effectiveHours} maxValue={stats.totalHours || 1} color="bg-green-500" delay={900} />
              <WorkhourBar label="加班工时" value={stats.overtimeHours} maxValue={stats.totalHours || 1} color="bg-orange-500" delay={1000} />
              <WorkhourBar label="闲置/无效工时" value={stats.totalHours - stats.effectiveHours - stats.overtimeHours > 0 ? Number((stats.totalHours - stats.effectiveHours - stats.overtimeHours).toFixed(1)) : 0} maxValue={stats.totalHours || 1} color="bg-gray-400" delay={1100} />
            </div>
          </ExpandCard>

          <ExpandCard delay={900} className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">任务状态分布</h3>
            <div className="space-y-4">
              <TaskStatusBar label="已完成" count={stats.completedTasks} total={stats.totalTasks || 1} color="bg-green-500" delay={1000} />
              <TaskStatusBar label="进行中" count={stats.totalTasks - stats.completedTasks - stats.overdueTasks > 0 ? stats.totalTasks - stats.completedTasks - stats.overdueTasks : 0} total={stats.totalTasks || 1} color="bg-blue-500" delay={1100} />
              <TaskStatusBar label="逾期" count={stats.overdueTasks} total={stats.totalTasks || 1} color="bg-red-500" delay={1200} />
            </div>
          </ExpandCard>
        </div>
      </div>
    </div>
  );
};

const WorkhourBar = ({ label, value, maxValue, color, delay }: { label: string; value: number; maxValue: number; color: string; delay: number }) => {
  const [width, setWidth] = useState(0);
  const percent = maxValue > 0 ? (value / maxValue) * 100 : 0;

  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(percent);
    }, delay);
    return () => clearTimeout(timer);
  }, [percent, delay]);

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-gray-600">{label}</span>
        <span className="text-sm font-medium text-gray-800">{value}h</span>
      </div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full`}
          style={{
            width: `${width}%`,
            transition: 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </div>
    </div>
  );
};

const TaskStatusBar = ({ label, count, total, color, delay }: { label: string; count: number; total: number; color: string; delay: number }) => {
  const [width, setWidth] = useState(0);
  const percent = total > 0 ? (count / total) * 100 : 0;

  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(percent);
    }, delay);
    return () => clearTimeout(timer);
  }, [percent, delay]);

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-gray-600">{label}</span>
        <span className="text-sm font-medium text-gray-800">{count} 项</span>
      </div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full`}
          style={{
            width: `${width}%`,
            transition: 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </div>
    </div>
  );
};

export default PersonalStats;
