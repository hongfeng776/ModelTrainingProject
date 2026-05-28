import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Search,
  Calendar,
  User,
  Building2,
  Hash,
  Clock,
  ClipboardList,
  Filter,
  X,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
  FileText,
} from 'lucide-react';
import { mockUsers, mockTimesheets, mockTasks, mockDepartments } from '@/mock';
import { getStatusColor, getStatusText, getTaskTypeText, getWorkhourTypeText } from '@/utils/format';
import type { Department, Timesheet, Task } from '@/types';

type FilterType = 'date' | 'name' | 'employeeId' | 'department';
type QueryTab = 'workhour' | 'task';

interface FilterValue {
  type: FilterType;
  label: string;
  value: string;
}

interface QueryResult {
  workhours: Timesheet[];
  tasks: Task[];
}

const flattenDepartments = (depts: Department[]): { id: number; name: string }[] => {
  const result: { id: number; name: string }[] = [];
  const walk = (list: Department[]) => {
    for (const d of list) {
      result.push({ id: d.id, name: d.name });
      if (d.children) walk(d.children as Department[]);
    }
  };
  walk(depts);
  return result;
};

const getDeptDescendantIds = (deptId: number, depts: Department[]): number[] => {
  const ids: number[] = [deptId];
  const find = (list: Department[]) => {
    for (const d of list) {
      if (d.id === deptId && d.children) {
        const collect = (children: Department[]) => {
          for (const c of children) {
            ids.push(c.id);
            if (c.children) collect(c.children as Department[]);
          }
        };
        collect(d.children as Department[]);
        return;
      }
      if (d.children) find(d.children as Department[]);
    }
  };
  find(depts);
  return ids;
};

const filterConfig: { type: FilterType; label: string; icon: typeof Calendar; color: string }[] = [
  { type: 'date', label: '日期', icon: Calendar, color: 'text-blue-500' },
  { type: 'name', label: '姓名', icon: User, color: 'text-green-500' },
  { type: 'employeeId', label: '工号', icon: Hash, color: 'text-purple-500' },
  { type: 'department', label: '部门', icon: Building2, color: 'text-orange-500' },
];

const StackedTag = ({ filter, index, onRemove }: { filter: FilterValue; index: number; onRemove: () => void }) => {
  const [visible, setVisible] = useState(false);
  const config = filterConfig.find((c) => c.type === filter.type);
  const Icon = config?.icon || Filter;

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 100);
    return () => clearTimeout(t);
  }, [index]);

  const offsets = useMemo(() => {
    const rotations = [-3, 2, -2, 3, -1];
    const translateX = [0, 4, -3, 2, -2];
    return {
      rotate: rotations[index % rotations.length],
      x: translateX[index % translateX.length],
      y: (index % 3) * -1,
    };
  }, [index]);

  return (
    <div
      className="relative inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-full shadow-sm hover:shadow-md transition-all cursor-pointer"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? `translate(${offsets.x}px, ${offsets.y}px) rotate(${offsets.rotate}deg)`
          : 'translateY(20px) rotate(0)',
        transition: `opacity 0.4s ease-out, transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)`,
        zIndex: 10 - index,
      }}
    >
      <Icon className={`w-4 h-4 ${config?.color || 'text-gray-500'}`} />
      <span className="text-sm text-gray-700 font-medium">{filter.label}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="ml-1 p-0.5 hover:bg-gray-100 rounded-full transition-colors"
      >
        <X className="w-3 h-3 text-gray-400" />
      </button>
    </div>
  );
};

const PageFlipContainer = ({ children, flipKey }: { children: React.ReactNode; flipKey: number }) => {
  return (
    <div
      key={flipKey}
      className="relative animate-pageFlip"
      style={{
        perspective: '1500px',
        transformStyle: 'preserve-3d',
      }}
    >
      {children}
    </div>
  );
};

const RowStaggerIn = ({ children, index, animationKey }: { children: React.ReactNode; index: number; animationKey: number }) => {
  const [visible, setVisible] = useState(false);
  const delay = index * 80;

  useEffect(() => {
    setVisible(false);
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay, animationKey]);

  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.35s ease-out, transform 0.35s ease-out',
      }}
    >
      {children}
    </div>
  );
};

const IconConverge = ({
  activeFilters,
  onComplete,
  convergeKey,
}: {
  activeFilters: FilterValue[];
  onComplete: () => void;
  convergeKey: number;
}) => {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    setPhase(0);
    if (activeFilters.length <= 1) {
      return;
    }
    const t1 = setTimeout(() => setPhase(1), 200);
    const t2 = setTimeout(() => setPhase(2), 700);
    const t3 = setTimeout(() => {
      setPhase(3);
      onComplete();
    }, 1200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [convergeKey, activeFilters.length, onComplete]);

  if (phase >= 3 || activeFilters.length <= 1) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white/90 backdrop-blur-sm z-20 rounded-xl">
      <div className="relative w-32 h-32">
        {activeFilters.map((f, idx) => {
          const config = filterConfig.find((c) => c.type === f.type);
          const Icon = config?.icon || Filter;
          const color = config?.color || 'text-gray-500';

          const startAngle = (idx * (360 / activeFilters.length)) * (Math.PI / 180);
          const startX = Math.cos(startAngle) * 50;
          const startY = Math.sin(startAngle) * 50;

          const x = phase >= 1 ? 0 : startX;
          const y = phase >= 1 ? 0 : startY;
          const scale = phase >= 2 ? 1.2 : 1;
          const opacity = phase >= 2 ? 0 : 1;

          return (
            <div
              key={f.type}
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${color}`}
              style={{
                transform: `translate(${x}px, ${y}px) scale(${scale})`,
                opacity,
                transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease-out',
              }}
            >
              <Icon className="w-8 h-8" />
            </div>
          );
        })}

        {phase >= 2 && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse">
            <Search className="w-10 h-10 text-blue-500" />
          </div>
        )}
      </div>
    </div>
  );
};

const QueryDetail = () => {
  const [activeTab, setActiveTab] = useState<QueryTab>('workhour');
  const [filters, setFilters] = useState<FilterValue[]>([]);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [isQuerying, setIsQuerying] = useState(false);
  const [showConverge, setShowConverge] = useState(false);
  const [pageFlipKey, setPageFlipKey] = useState(0);
  const [convergeKey, setConvergeKey] = useState(0);
  const [rowAnimationKey, setRowAnimationKey] = useState(0);
  const [results, setResults] = useState<QueryResult>({ workhours: [], tasks: [] });
  const [hasQueried, setHasQueried] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [nameValue, setNameValue] = useState('');
  const [employeeIdValue, setEmployeeIdValue] = useState('');
  const [departmentValue, setDepartmentValue] = useState('');

  const pageSize = 8;
  const isQueryingRef = useRef(false);

  const deptOptions = useMemo(() => flattenDepartments(mockDepartments), []);

  const activeUserIds = useMemo(() => {
    const nameFilter = filters.find((f) => f.type === 'name');
    const idFilter = filters.find((f) => f.type === 'employeeId');
    const deptFilter = filters.find((f) => f.type === 'department');

    let candidateUsers = mockUsers.filter((u) => u.status === 'active');

    if (nameFilter) {
      candidateUsers = candidateUsers.filter((u) => u.realName.includes(nameFilter.value));
    }
    if (idFilter) {
      candidateUsers = candidateUsers.filter((u) => u.employeeId.includes(idFilter.value));
    }
    if (deptFilter) {
      const deptIds = getDeptDescendantIds(Number(deptFilter.value), mockDepartments);
      candidateUsers = candidateUsers.filter((u) => deptIds.includes(u.departmentId));
    }

    return candidateUsers.map((u) => u.id);
  }, [filters]);

  const doQuery = useCallback(() => {
    const dateFilter = filters.find((f) => f.type === 'date');
    const dateRange = dateFilter?.value ? dateFilter.value.split('~') : [];

    const workhours = mockTimesheets.filter((t) => {
      const matchUser = activeUserIds.includes(t.userId);
      let matchDate = true;
      if (dateRange.length === 2) {
        matchDate = t.workDate >= dateRange[0] && t.workDate <= dateRange[1];
      }
      return matchUser && matchDate;
    });

    const tasks = mockTasks.filter((t) => {
      const matchAssignee =
        activeUserIds.includes(t.assigneeId) ||
        t.assigneeIds?.some((id) => activeUserIds.includes(id));
      return matchAssignee;
    });

    setTimeout(() => {
      setResults({ workhours, tasks });
      setHasQueried(true);
      setShowConverge(false);
      setIsQuerying(false);
      isQueryingRef.current = false;
      setPageFlipKey((k) => k + 1);
      setRowAnimationKey((k) => k + 1);
    }, 300);
  }, [filters, activeUserIds]);

  const handleConvergeComplete = useCallback(() => {
    doQuery();
  }, [doQuery]);

  const executeQuery = useCallback(() => {
    if (filters.length === 0) return;
    if (isQueryingRef.current) return;

    isQueryingRef.current = true;
    setIsQuerying(true);
    setCurrentPage(1);

    if (filters.length > 1) {
      setShowConverge(true);
      setConvergeKey((k) => k + 1);
    } else {
      doQuery();
    }
  }, [filters, doQuery]);

  const addFilter = useCallback((type: FilterType, value: string, label: string) => {
    if (value.trim() === '') return;
    setFilters((prev) => {
      const existing = prev.find((f) => f.type === type);
      if (existing) {
        return prev.map((f) => (f.type === type ? { ...f, value, label } : f));
      }
      if (prev.length >= 2) {
        return [...prev.slice(1), { type, value, label }];
      }
      return [...prev, { type, value, label }];
    });

    if (type === 'date') {
      setDateStart('');
      setDateEnd('');
    } else if (type === 'name') {
      setNameValue('');
    } else if (type === 'employeeId') {
      setEmployeeIdValue('');
    } else if (type === 'department') {
      setDepartmentValue('');
    }
  }, []);

  const removeFilter = useCallback((type: FilterType) => {
    setFilters((prev) => prev.filter((f) => f.type !== type));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters([]);
    setHasQueried(false);
    setResults({ workhours: [], tasks: [] });
  }, []);

  const paginatedWorkhours = useMemo(
    () => results.workhours.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [results.workhours, currentPage]
  );

  const paginatedTasks = useMemo(
    () => results.tasks.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [results.tasks, currentPage]
  );

  const totalPages = useMemo(() => {
    const total = activeTab === 'workhour' ? results.workhours.length : results.tasks.length;
    return Math.ceil(total / pageSize);
  }, [activeTab, results.workhours.length, results.tasks.length]);

  const getUserById = (id: number) => mockUsers.find((u) => u.id === id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">基础数据查询</h1>
          <p className="text-gray-500 mt-1">多维度查询工时与任务执行明细</p>
        </div>
        <button
          onClick={() => setShowFilterPanel(!showFilterPanel)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
            showFilterPanel
              ? 'bg-blue-500 text-white'
              : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Filter className="w-4 h-4" />
          筛选条件
          {filters.length > 0 && (
            <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs font-medium">
              {filters.length}
            </span>
          )}
        </button>
      </div>

      {showFilterPanel && (
        <div className="bg-white rounded-xl p-6 shadow-sm animate-fadeIn">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">设置查询条件</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1 text-blue-500" />
                日期范围
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={dateStart}
                  onChange={(e) => setDateStart(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-400">~</span>
                <input
                  type="date"
                  value={dateEnd}
                  onChange={(e) => setDateEnd(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {dateStart && dateEnd && (
                <button
                  onClick={() => addFilter('date', `${dateStart}~${dateEnd}`, `${dateStart} 至 ${dateEnd}`)}
                  className="mt-2 text-sm text-blue-500 hover:text-blue-600 flex items-center gap-1"
                >
                  <ChevronRight className="w-4 h-4" />
                  应用日期筛选
                </button>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-1 text-green-500" />
                员工姓名
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={nameValue}
                  onChange={(e) => setNameValue(e.target.value)}
                  placeholder="输入姓名"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addFilter('name', nameValue, nameValue);
                    }
                  }}
                />
                <button
                  onClick={() => addFilter('name', nameValue, nameValue)}
                  disabled={!nameValue.trim()}
                  className="px-3 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  添加
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Hash className="w-4 h-4 inline mr-1 text-purple-500" />
                工号
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={employeeIdValue}
                  onChange={(e) => setEmployeeIdValue(e.target.value)}
                  placeholder="输入工号"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addFilter('employeeId', employeeIdValue, employeeIdValue);
                    }
                  }}
                />
                <button
                  onClick={() => addFilter('employeeId', employeeIdValue, `工号:${employeeIdValue}`)}
                  disabled={!employeeIdValue.trim()}
                  className="px-3 py-2 bg-purple-500 text-white rounded-lg text-sm hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  添加
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Building2 className="w-4 h-4 inline mr-1 text-orange-500" />
                部门
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={departmentValue}
                  onChange={(e) => setDepartmentValue(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">选择部门</option>
                  {deptOptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    const dept = deptOptions.find((d) => d.id === Number(departmentValue));
                    if (dept) addFilter('department', departmentValue, dept.name);
                  }}
                  disabled={!departmentValue}
                  className="px-3 py-2 bg-orange-500 text-white rounded-lg text-sm hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  添加
                </button>
              </div>
            </div>
          </div>

          {filters.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500">已选条件（支持双条件组合）</span>
                <button
                  onClick={resetFilters}
                  className="text-sm text-gray-400 hover:text-gray-600 flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  重置
                </button>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                {filters.map((f, idx) => (
                  <StackedTag key={f.type} filter={f} index={idx} onRemove={() => removeFilter(f.type)} />
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              onClick={() => setShowFilterPanel(false)}
              className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              onClick={executeQuery}
              disabled={filters.length === 0 || isQuerying}
              className="flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              <Search className="w-4 h-4" />
              {isQuerying ? '查询中...' : '执行查询'}
            </button>
          </div>
        </div>
      )}

      {filters.length > 0 && !showFilterPanel && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">查询条件:</span>
          {filters.map((f, idx) => (
            <StackedTag key={f.type} filter={f} index={idx} onRemove={() => removeFilter(f.type)} />
          ))}
          <button
            onClick={executeQuery}
            disabled={isQuerying}
            className="ml-2 flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm hover:bg-blue-100 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isQuerying ? 'animate-spin' : ''}`} />
            刷新
          </button>
        </div>
      )}

      {!hasQueried && filters.length === 0 && (
        <div className="bg-white rounded-xl p-16 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">请设置查询条件</h3>
          <p className="text-gray-400 text-sm">支持日期、姓名、工号、部门单条件或双条件组合查询</p>
        </div>
      )}

      {hasQueried && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden relative">
          {showConverge && (
            <IconConverge
              activeFilters={filters}
              onComplete={handleConvergeComplete}
              convergeKey={convergeKey}
            />
          )}

          <PageFlipContainer flipKey={pageFlipKey}>
            <div className="border-b border-gray-200">
              <div className="flex">
                <button
                  onClick={() => {
                    setActiveTab('workhour');
                    setCurrentPage(1);
                  }}
                  className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'workhour'
                      ? 'border-blue-500 text-blue-600 bg-blue-50/50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Clock className="w-4 h-4 inline mr-2" />
                  工时明细
                  <span className="ml-2 px-2 py-0.5 bg-gray-100 rounded-full text-xs">
                    {results.workhours.length}
                  </span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('task');
                    setCurrentPage(1);
                  }}
                  className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'task'
                      ? 'border-blue-500 text-blue-600 bg-blue-50/50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <ClipboardList className="w-4 h-4 inline mr-2" />
                  任务执行明细
                  <span className="ml-2 px-2 py-0.5 bg-gray-100 rounded-full text-xs">
                    {results.tasks.length}
                  </span>
                </button>
              </div>
            </div>

            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <FileText className="w-4 h-4" />
                  {activeTab === 'workhour'
                    ? `共 ${results.workhours.length} 条工时记录`
                    : `共 ${results.tasks.length} 条任务记录`}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-3 py-1 text-sm text-gray-600">
                    第 {currentPage} / {totalPages || 1} 页
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                    className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {activeTab === 'workhour' ? (
                <div className="overflow-x-auto">
                  {paginatedWorkhours.length === 0 ? (
                    <div className="py-12 text-center text-gray-400">暂无工时数据</div>
                  ) : (
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-gray-500 text-sm border-b border-gray-200">
                          <th className="pb-3 font-medium">日期</th>
                          <th className="pb-3 font-medium">员工</th>
                          <th className="pb-3 font-medium">任务</th>
                          <th className="pb-3 font-medium">工时</th>
                          <th className="pb-3 font-medium">工时构成</th>
                          <th className="pb-3 font-medium">状态</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedWorkhours.map((sheet, idx) => {
                          const user = getUserById(sheet.userId);
                          const task = mockTasks.find((t) => t.id === sheet.taskId);
                          return (
                            <RowStaggerIn key={sheet.id} index={idx} animationKey={rowAnimationKey}>
                              <tr className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                <td className="py-4 text-gray-600 text-sm">{sheet.workDate}</td>
                                <td className="py-4">
                                  <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                                      {user?.realName.charAt(0)}
                                    </div>
                                    <div>
                                      <p className="font-medium text-gray-800 text-sm">{user?.realName}</p>
                                      <p className="text-xs text-gray-400">{user?.employeeId}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4">
                                  <p className="text-gray-800 text-sm truncate max-w-[200px]" title={task?.title}>
                                    {task?.title || '-'}
                                  </p>
                                </td>
                                <td className="py-4">
                                  <span className="font-bold text-blue-600">{sheet.hours}h</span>
                                </td>
                                <td className="py-4">
                                  <div className="flex flex-wrap gap-1">
                                    {sheet.workhourBreakdown?.map((b, i) => (
                                      <span
                                        key={i}
                                        className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600"
                                        title={b.remark}
                                      >
                                        {getWorkhourTypeText(b.type)} {b.hours}h
                                      </span>
                                    ))}
                                  </div>
                                </td>
                                <td className="py-4">
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs ${getStatusColor(sheet.status)}`}
                                  >
                                    {getStatusText(sheet.status)}
                                  </span>
                                </td>
                              </tr>
                            </RowStaggerIn>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {paginatedTasks.length === 0 ? (
                    <div className="py-12 text-center text-gray-400">暂无任务数据</div>
                  ) : (
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-gray-500 text-sm border-b border-gray-200">
                          <th className="pb-3 font-medium">任务名称</th>
                          <th className="pb-3 font-medium">类型</th>
                          <th className="pb-3 font-medium">负责人</th>
                          <th className="pb-3 font-medium">优先级</th>
                          <th className="pb-3 font-medium">进度</th>
                          <th className="pb-3 font-medium">状态</th>
                          <th className="pb-3 font-medium">截止日期</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedTasks.map((task, idx) => {
                          const assignee = getUserById(task.assigneeId);
                          const progress = task.actualHours
                            ? Math.min(100, Math.round((task.actualHours / task.estimatedHours) * 100))
                            : 0;
                          return (
                            <RowStaggerIn key={task.id} index={idx} animationKey={rowAnimationKey}>
                              <tr className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                                <td className="py-4">
                                  <p className="font-medium text-gray-800 text-sm">{task.title}</p>
                                </td>
                                <td className="py-4">
                                  <span className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs">
                                    {getTaskTypeText(task.taskType)}
                                  </span>
                                </td>
                                <td className="py-4">
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
                                      {assignee?.realName.charAt(0)}
                                    </div>
                                    <span className="text-sm text-gray-700">{assignee?.realName}</span>
                                  </div>
                                </td>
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
                                  <div className="flex items-center gap-2">
                                    <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-gradient-to-r from-blue-400 to-blue-500 rounded-full"
                                        style={{ width: `${progress}%` }}
                                      />
                                    </div>
                                    <span className="text-xs text-gray-500">{progress}%</span>
                                  </div>
                                </td>
                                <td className="py-4">
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs ${getStatusColor(task.status)}`}
                                  >
                                    {getStatusText(task.status)}
                                  </span>
                                </td>
                                <td className="py-4 text-sm text-gray-600">{task.endDate}</td>
                              </tr>
                            </RowStaggerIn>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          </PageFlipContainer>
        </div>
      )}
    </div>
  );
};

export default QueryDetail;
