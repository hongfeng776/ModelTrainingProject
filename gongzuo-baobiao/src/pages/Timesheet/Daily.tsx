import { useState, useMemo } from 'react';
import {
  Plus,
  Save,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Info,
  Edit3,
  Trash2,
  Send,
  Search,
  Filter,
  X,
  CheckCircle,
  BarChart3,
  ListChecks,
} from 'lucide-react';
import { mockTasks, mockTimesheets, mockTaskAssignments, mockProjects } from '@/mock';
import {
  formatDate,
  getStatusText,
  getStatusColor,
  getTaskTypeText,
  getTaskTypeColor,
  getPriorityText,
  getPriorityColor,
  getWorkhourTypeText,
  getWorkhourTypeColor,
} from '@/utils/format';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';
import useUserStore from '@/store/useUserStore';
import type { Timesheet, Task, WorkhourType, WorkhourBreakdown } from '@/types';

const Daily = () => {
  const { user } = useUserStore();
  const currentUserId = user?.id || 3;

  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [timesheets, setTimesheets] = useState<Timesheet[]>(mockTimesheets);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [editingTimesheet, setEditingTimesheet] = useState<Timesheet | null>(null);
  const [deletingTimesheet, setDeletingTimesheet] = useState<Timesheet | null>(null);
  const [validationError, setValidationError] = useState('');
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskFilterProject, setTaskFilterProject] = useState<number | ''>('');
  const [taskFilterType, setTaskFilterType] = useState<string>('');
  const [formData, setFormData] = useState<{
    taskId: string;
    hours: string;
    description: string;
    workhourBreakdown: { type: WorkhourType; hours: string; remark: string }[];
  }>({
    taskId: '',
    hours: '',
    description: '',
    workhourBreakdown: [
      { type: 'effective', hours: '', remark: '' },
      { type: 'overtime', hours: '', remark: '' },
      { type: 'idle', hours: '', remark: '' },
      { type: 'ineffective', hours: '', remark: '' },
    ],
  });

  const assignedTaskIds = mockTaskAssignments
    .filter((ta) => ta.assigneeId === currentUserId && ta.status === 'active')
    .map((ta) => ta.taskId);

  const assignedTasks = mockTasks.filter(
    (task) => assignedTaskIds.includes(task.id) && task.status !== 'completed' && task.status !== 'terminated'
  );

  const getProjectName = (projectId: number) => {
    const project = mockProjects.find((p) => p.id === projectId);
    return project?.name || '-';
  };

  const getTaskRemainingHours = (taskId: number, excludeTimesheetId?: number) => {
    const task = mockTasks.find((t) => t.id === taskId);
    if (!task) return 0;
    const reportedHours = timesheets
      .filter((t) => t.taskId === taskId && t.status !== 'rejected' && t.id !== excludeTimesheetId)
      .reduce((sum, t) => sum + t.hours, 0);
    return Math.max(0, task.estimatedHours - (task.actualHours || reportedHours));
  };

  const getTaskInfo = (taskId: number) => {
    const task = mockTasks.find((t) => t.id === taskId);
    return task || null;
  };

  const filteredTasks = useMemo(() => {
    return assignedTasks.filter((task) => {
      if (taskSearchQuery) {
        const query = taskSearchQuery.toLowerCase();
        if (
          !task.title.toLowerCase().includes(query) &&
          !task.id.toString().includes(query) &&
          !getProjectName(task.projectId).toLowerCase().includes(query)
        ) {
          return false;
        }
      }
      if (taskFilterProject !== '' && task.projectId !== taskFilterProject) {
        return false;
      }
      if (taskFilterType && task.taskType !== taskFilterType) {
        return false;
      }
      return true;
    });
  }, [assignedTasks, taskSearchQuery, taskFilterProject, taskFilterType]);

  const todayTimesheets = timesheets.filter((t) => t.workDate === selectedDate);

  const totalHours = todayTimesheets.reduce((sum, t) => sum + t.hours, 0);

  const draftCount = todayTimesheets.filter((t) => t.status === 'draft').length;

  const projectOptions = useMemo(() => {
    const projectIds = [...new Set(assignedTasks.map((t) => t.projectId))];
    return projectIds.map((id) => ({
      id,
      name: getProjectName(id),
    }));
  }, [assignedTasks]);

  const taskTypeOptions = useMemo(() => {
    const types = [...new Set(assignedTasks.map((t) => t.taskType))];
    return types.map((type) => ({
      value: type,
      label: getTaskTypeText(type),
    }));
  }, [assignedTasks]);

  const taskHoursSummary = useMemo(() => {
    const summary: Record<number, { task: Task; reported: number; remaining: number }> = {};
    assignedTasks.forEach((task) => {
      const reported = timesheets
        .filter((t) => t.taskId === task.id && t.status !== 'rejected')
        .reduce((sum, t) => sum + t.hours, 0);
      const remaining = Math.max(0, task.estimatedHours - (task.actualHours || reported));
      summary[task.id] = { task, reported, remaining };
    });
    return summary;
  }, [assignedTasks, timesheets]);

  const todayTaskGrouped = useMemo(() => {
    const grouped: Record<number, Timesheet[]> = {};
    todayTimesheets.forEach((ts) => {
      if (!grouped[ts.taskId]) {
        grouped[ts.taskId] = [];
      }
      grouped[ts.taskId].push(ts);
    });
    return grouped;
  }, [todayTimesheets]);

  const getWorkhourByType = (timesheets: Timesheet[], type: WorkhourType) => {
    return timesheets.reduce((sum, ts) => {
      const breakdown = ts.workhourBreakdown?.find((b) => b.type === type);
      return sum + (breakdown?.hours || 0);
    }, 0);
  };

  const totalByWorkhourType = useMemo(() => {
    return {
      effective: getWorkhourByType(todayTimesheets, 'effective'),
      overtime: getWorkhourByType(todayTimesheets, 'overtime'),
      idle: getWorkhourByType(todayTimesheets, 'idle'),
      ineffective: getWorkhourByType(todayTimesheets, 'ineffective'),
    };
  }, [todayTimesheets]);

  const handleWorkhourChange = (type: WorkhourType, field: 'hours' | 'remark', value: string) => {
    setFormData((prev) => ({
      ...prev,
      workhourBreakdown: prev.workhourBreakdown.map((item) =>
        item.type === type ? { ...item, [field]: value } : item
      ),
    }));
  };

  const getTotalWorkhours = () => {
    return formData.workhourBreakdown.reduce((sum, item) => {
      return sum + (parseFloat(item.hours) || 0);
    }, 0);
  };

  const changeDate = (days: number) => {
    setSelectedDate(dayjs(selectedDate).add(days, 'day').format('YYYY-MM-DD'));
  };

  const resetForm = () => {
    setFormData({
      taskId: '',
      hours: '',
      description: '',
      workhourBreakdown: [
        { type: 'effective', hours: '', remark: '' },
        { type: 'overtime', hours: '', remark: '' },
        { type: 'idle', hours: '', remark: '' },
        { type: 'ineffective', hours: '', remark: '' },
      ],
    });
    setValidationError('');
    setTaskSearchQuery('');
    setTaskFilterProject('');
    setTaskFilterType('');
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const openEditModal = (timesheet: Timesheet) => {
    if (timesheet.status !== 'draft') return;
    setEditingTimesheet(timesheet);

    const defaultBreakdown = [
      { type: 'effective', hours: '', remark: '' },
      { type: 'overtime', hours: '', remark: '' },
      { type: 'idle', hours: '', remark: '' },
      { type: 'ineffective', hours: '', remark: '' },
    ];

    const mergedBreakdown = defaultBreakdown.map((item) => {
      const existing = timesheet.workhourBreakdown?.find((b) => b.type === item.type);
      return existing ? { ...item, hours: existing.hours.toString(), remark: existing.remark } : item;
    });

    setFormData({
      taskId: timesheet.taskId.toString(),
      hours: timesheet.hours.toString(),
      description: timesheet.description,
      workhourBreakdown: mergedBreakdown,
    });
    setValidationError('');
    setShowEditModal(true);
  };

  const openDeleteConfirm = (timesheet: Timesheet) => {
    if (timesheet.status !== 'draft') return;
    setDeletingTimesheet(timesheet);
    setShowDeleteConfirm(true);
  };

  const validateForm = (excludeTimesheetId?: number): boolean => {
    setValidationError('');

    if (!formData.taskId) {
      setValidationError('请选择关联的任务，工时填报必须绑定对应任务ID');
      return false;
    }

    const totalHours = getTotalWorkhours();
    if (totalHours <= 0) {
      setValidationError('请填写有效的工作时长（至少填写一类工时）');
      return false;
    }

    if (totalHours > 24) {
      setValidationError('单日总工时不能超过24小时');
      return false;
    }

    const hasEmptyRemark = formData.workhourBreakdown.some(
      (item) => parseFloat(item.hours) > 0 && !item.remark.trim()
    );
    if (hasEmptyRemark) {
      setValidationError('请为所有已填写的工时类型填写消耗原因');
      return false;
    }

    const taskId = parseInt(formData.taskId);
    const remainingHours = getTaskRemainingHours(taskId, excludeTimesheetId);
    if (totalHours > remainingHours && remainingHours > 0) {
      setValidationError(`该任务剩余可填报工时为 ${remainingHours.toFixed(1)} 小时，当前填报时长超出预估`);
      return false;
    }

    return true;
  };

  const getWorkhourBreakdownData = (): WorkhourBreakdown[] => {
    return formData.workhourBreakdown
      .filter((item) => parseFloat(item.hours) > 0)
      .map((item) => ({
        type: item.type,
        hours: parseFloat(item.hours),
        remark: item.remark,
      }));
  };

  const handleAddTimesheet = () => {
    if (!validateForm()) return;

    const workhourBreakdown = getWorkhourBreakdownData();
    const totalBreakdownHours = workhourBreakdown.reduce((sum, b) => sum + b.hours, 0);
    const totalHours = parseFloat(formData.hours) || totalBreakdownHours;

    const newEntry: Timesheet = {
      id: Math.max(...timesheets.map((t) => t.id), 0) + 1,
      userId: currentUserId,
      taskId: parseInt(formData.taskId),
      workDate: selectedDate,
      hours: totalHours,
      description: formData.description,
      workhourBreakdown,
      status: 'draft',
      createdAt: new Date().toISOString(),
    };
    setTimesheets([...timesheets, newEntry]);
    setShowAddModal(false);
    resetForm();
  };

  const handleEditTimesheet = () => {
    if (!editingTimesheet || !validateForm(editingTimesheet.id)) return;

    const workhourBreakdown = getWorkhourBreakdownData();
    const totalBreakdownHours = workhourBreakdown.reduce((sum, b) => sum + b.hours, 0);
    const totalHours = parseFloat(formData.hours) || totalBreakdownHours;

    setTimesheets(
      timesheets.map((t) =>
        t.id === editingTimesheet.id
          ? {
              ...t,
              taskId: parseInt(formData.taskId),
              hours: totalHours,
              description: formData.description,
              workhourBreakdown,
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
    setShowEditModal(false);
    setEditingTimesheet(null);
    resetForm();
  };

  const handleDeleteTimesheet = () => {
    if (!deletingTimesheet) return;
    setTimesheets(timesheets.filter((t) => t.id !== deletingTimesheet.id));
    setShowDeleteConfirm(false);
    setDeletingTimesheet(null);
  };

  const handleSubmitSingle = (timesheet: Timesheet) => {
    if (timesheet.status !== 'draft') return;
    setTimesheets(timesheets.map((t) => (t.id === timesheet.id ? { ...t, status: 'submitted' as const } : t)));
  };

  const handleSubmitAll = () => {
    if (draftCount === 0) return;
    setShowSubmitConfirm(true);
  };

  const confirmSubmitAll = () => {
    setTimesheets(
      timesheets.map((t) =>
        t.workDate === selectedDate && t.status === 'draft' ? { ...t, status: 'submitted' as const } : t
      )
    );
    setShowSubmitConfirm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">每日工时填报</h1>
          <p className="text-gray-500 mt-1">根据已分配任务填报对应实际耗时</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white rounded-lg p-1 shadow-sm">
            <button
              onClick={() => changeDate(-1)}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-2 px-4 py-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-gray-800">
                {formatDate(selectedDate)}
              </span>
            </div>
            <button
              onClick={() => changeDate(1)}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-blue-700">
          <p className="font-medium">填报须知</p>
          <p className="mt-1">1. 工时填报必须关联已分配的任务，禁止无任务填报</p>
          <p>2. 请选择正确的任务ID，确保工时记录与实际工作对应</p>
          <p>3. 填报时长不能超过任务剩余预估工时</p>
          <p>4. 仅草稿状态的记录可以编辑和删除，提交后需等待审核</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-9 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs">今日总工时</p>
              <p className="text-xl font-bold text-gray-800 mt-1">{totalHours.toFixed(1)}h</p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs">有效工时</p>
              <p className="text-xl font-bold text-green-600 mt-1">{totalByWorkhourType.effective.toFixed(1)}h</p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs">加班工时</p>
              <p className="text-xl font-bold text-orange-600 mt-1">{totalByWorkhourType.overtime.toFixed(1)}h</p>
            </div>
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 text-orange-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs">闲置工时</p>
              <p className="text-xl font-bold text-gray-500 mt-1">{totalByWorkhourType.idle.toFixed(1)}h</p>
            </div>
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 text-gray-500" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs">无效工时</p>
              <p className="text-xl font-bold text-red-600 mt-1">{totalByWorkhourType.ineffective.toFixed(1)}h</p>
            </div>
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-red-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs">填报条目</p>
          <p className="text-xl font-bold text-gray-800 mt-1">{todayTimesheets.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs">待提交</p>
          <p className="text-xl font-bold text-orange-500 mt-1">{draftCount}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs">已通过</p>
          <p className="text-xl font-bold text-green-500 mt-1">
            {todayTimesheets.filter((t) => t.status === 'approved').length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-gray-500 text-xs">待办任务</p>
          <p className="text-xl font-bold text-purple-500 mt-1">
            {assignedTasks.length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <ListChecks className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-800">任务工时汇总</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.values(taskHoursSummary).map(({ task, reported, remaining }) => {
              const todayHours = (todayTaskGrouped[task.id] || []).reduce((sum, t) => sum + t.hours, 0);
              const progress = task.estimatedHours > 0 ? Math.min(100, (reported / task.estimatedHours) * 100) : 0;
              return (
                <div key={task.id} className="border border-gray-100 rounded-lg p-4 hover:border-blue-200 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                          #{task.id}
                        </span>
                        <span className={cn('px-1.5 py-0.5 rounded text-xs', getTaskTypeColor(task.taskType))}>
                          {getTaskTypeText(task.taskType)}
                        </span>
                      </div>
                      <h4 className="font-medium text-gray-800 text-sm line-clamp-2">{task.title}</h4>
                    </div>
                    <span className={cn('px-1.5 py-0.5 rounded text-xs', getPriorityColor(task.priority))}>
                      {getPriorityText(task.priority)}
                    </span>
                  </div>
                  <div className="space-y-2 mt-3">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <p className="text-gray-400">预估</p>
                        <p className="font-medium text-gray-700">{task.estimatedHours}h</p>
                      </div>
                      <div>
                        <p className="text-gray-400">已报</p>
                        <p className="font-medium text-green-600">{reported.toFixed(1)}h</p>
                      </div>
                      <div>
                        <p className="text-gray-400">今日</p>
                        <p className="font-medium text-blue-600">{todayHours.toFixed(1)}h</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between flex-wrap gap-4">
          <h3 className="font-semibold text-gray-800">工时记录</h3>
          <div className="flex items-center gap-3">
            <button
              onClick={openAddModal}
              disabled={assignedTasks.length === 0}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg transition-colors',
                assignedTasks.length > 0
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              )}
            >
              <Plus className="w-4 h-4" />
              添加工时
            </button>
            <button
              onClick={handleSubmitAll}
              disabled={draftCount === 0}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg transition-colors',
                draftCount > 0
                  ? 'border border-blue-500 text-blue-500 hover:bg-blue-50'
                  : 'border border-gray-300 text-gray-400 cursor-not-allowed'
              )}
            >
              <Save className="w-4 h-4" />
              提交审核 ({draftCount})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-500 text-sm">
                <th className="px-4 py-3 font-medium">任务ID</th>
                <th className="px-4 py-3 font-medium">任务名称</th>
                <th className="px-4 py-3 font-medium">所属项目</th>
                <th className="px-4 py-3 font-medium">工时拆分</th>
                <th className="px-4 py-3 font-medium">总时长</th>
                <th className="px-4 py-3 font-medium">工作描述</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">填报时间</th>
                <th className="px-4 py-3 font-medium text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {todayTimesheets.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-gray-500">
                    今日暂无工时记录，点击"添加工时"开始填报
                  </td>
                </tr>
              ) : (
                todayTimesheets.map((ts) => {
                  const task = getTaskInfo(ts.taskId);
                  const isDraft = ts.status === 'draft';
                  const breakdowns = ts.workhourBreakdown || [];
                  return (
                    <tr key={ts.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <span className="font-mono text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          #{ts.taskId}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        {task?.title || '-'}
                      </td>
                      <td className="px-4 py-3 text-gray-600 text-sm">
                        {task ? getProjectName(task.projectId) : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {breakdowns.length > 0 ? (
                            breakdowns.map((b) => (
                              <span
                                key={b.type}
                                className={cn('px-2 py-0.5 rounded text-xs font-medium', getWorkhourTypeColor(b.type))}
                                title={b.remark}
                              >
                                {getWorkhourTypeText(b.type)}: {b.hours}h
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-400 text-xs">未拆分</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 font-medium">{ts.hours} 小时</td>
                      <td className="px-4 py-3 text-gray-600 max-w-xs truncate text-sm">
                        {ts.description}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'px-2 py-1 rounded-full text-xs',
                            getStatusColor(ts.status)
                          )}
                        >
                          {getStatusText(ts.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-sm">
                        {formatDate(ts.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openEditModal(ts)}
                            disabled={!isDraft}
                            className={cn(
                              'p-2 rounded-lg transition-colors',
                              isDraft
                                ? 'text-blue-600 hover:bg-blue-50'
                                : 'text-gray-300 cursor-not-allowed'
                            )}
                            title={isDraft ? '编辑' : '已提交，不可编辑'}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleSubmitSingle(ts)}
                            disabled={!isDraft}
                            className={cn(
                              'p-2 rounded-lg transition-colors',
                              isDraft
                                ? 'text-green-600 hover:bg-green-50'
                                : 'text-gray-300 cursor-not-allowed'
                            )}
                            title={isDraft ? '提交' : '已提交'}
                          >
                            <Send className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(ts)}
                            disabled={!isDraft}
                            className={cn(
                              'p-2 rounded-lg transition-colors',
                              isDraft
                                ? 'text-red-600 hover:bg-red-50'
                                : 'text-gray-300 cursor-not-allowed'
                            )}
                            title={isDraft ? '删除' : '已提交，不可删除'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">添加工时记录</h3>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-amber-700">
                <p className="font-medium">重要提示</p>
                <p>工时填报必须关联已分配的任务ID，禁止无任务填报</p>
              </div>
            </div>

            {validationError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700">{validationError}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择任务 <span className="text-red-500">*</span>
                </label>
                {assignedTasks.length === 0 ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                    <p className="text-gray-500 text-sm">暂无已分配的任务</p>
                    <p className="text-gray-400 text-xs mt-1">请联系管理员分配任务后再填报工时</p>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2 mb-2 flex-wrap">
                      <div className="relative flex-1 min-w-[150px]">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="搜索任务..."
                          value={taskSearchQuery}
                          onChange={(e) => setTaskSearchQuery(e.target.value)}
                          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <select
                        value={taskFilterProject}
                        onChange={(e) => setTaskFilterProject(e.target.value === '' ? '' : parseInt(e.target.value))}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">全部项目</option>
                        {projectOptions.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={taskFilterType}
                        onChange={(e) => setTaskFilterType(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">全部类型</option>
                        {taskTypeOptions.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {filteredTasks.length === 0 ? (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                        <p className="text-gray-500 text-sm">没有匹配的任务</p>
                        <button
                          onClick={() => {
                            setTaskSearchQuery('');
                            setTaskFilterProject('');
                            setTaskFilterType('');
                          }}
                          className="text-blue-600 text-sm hover:underline mt-1"
                        >
                          清除筛选条件
                        </button>
                      </div>
                    ) : (
                      <select
                        value={formData.taskId}
                        onChange={(e) => {
                          setFormData({ ...formData, taskId: e.target.value });
                          setValidationError('');
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        size={Math.min(5, filteredTasks.length)}
                      >
                        <option value="">请选择任务（必须绑定任务ID）</option>
                        {filteredTasks.map((task) => (
                          <option key={task.id} value={task.id}>
                            [#{task.id}] {task.title} - 预估{task.estimatedHours}h
                          </option>
                        ))}
                      </select>
                    )}
                  </>
                )}
              </div>

              {formData.taskId && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <h4 className="font-medium text-gray-800 text-sm">任务详情</h4>
                  {(() => {
                    const task = assignedTasks.find((t) => t.id === parseInt(formData.taskId));
                    if (!task) return null;
                    const remainingHours = getTaskRemainingHours(task.id);
                    return (
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500">任务ID：</span>
                          <span className="font-mono font-medium">#{task.id}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">所属项目：</span>
                          <span className="font-medium">{getProjectName(task.projectId)}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">任务类型：</span>
                          <span className={cn('px-2 py-0.5 rounded text-xs', getTaskTypeColor(task.taskType))}>
                            {getTaskTypeText(task.taskType)}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">优先级：</span>
                          <span className={cn('px-2 py-0.5 rounded text-xs', getPriorityColor(task.priority))}>
                            {getPriorityText(task.priority)}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">预估工时：</span>
                          <span className="font-medium">{task.estimatedHours}h</span>
                        </div>
                        <div>
                          <span className="text-gray-500">剩余可报：</span>
                          <span className={cn(
                            'font-medium',
                            remainingHours > 0 ? 'text-green-600' : 'text-orange-600'
                          )}>
                            {remainingHours.toFixed(1)}h
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700 font-medium">工时类型拆分</span>
                  <span className="text-sm font-bold text-blue-700">
                    已填写：{getTotalWorkhours().toFixed(1)} 小时
                  </span>
                </div>
              </div>

              {(['effective', 'overtime', 'idle', 'ineffective'] as WorkhourType[]).map((type) => (
                <div key={type} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn('px-2 py-1 rounded text-xs font-medium', getWorkhourTypeColor(type))}>
                      {getWorkhourTypeText(type)}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500">时长</label>
                      <input
                        type="number"
                        min="0"
                        max="24"
                        step="0.5"
                        value={formData.workhourBreakdown.find((b) => b.type === type)?.hours || ''}
                        onChange={(e) => handleWorkhourChange(type, 'hours', e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0"
                      />
                      <span className="text-xs text-gray-500">小时</span>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={formData.workhourBreakdown.find((b) => b.type === type)?.remark || ''}
                    onChange={(e) => handleWorkhourChange(type, 'remark', e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={`请填写${getWorkhourTypeText(type)}的消耗原因...`}
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">工作描述</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="请描述今天的工作内容..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleAddTimesheet}
                disabled={filteredTasks.length === 0 || getTotalWorkhours() <= 0}
                className={cn(
                  'flex-1 px-4 py-2 rounded-lg',
                  filteredTasks.length > 0 && getTotalWorkhours() > 0
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                )}
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && editingTimesheet && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">编辑工时记录</h3>

            {validationError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700">{validationError}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择任务 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.taskId}
                  onChange={(e) => {
                    setFormData({ ...formData, taskId: e.target.value });
                    setValidationError('');
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择任务</option>
                  {assignedTasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      [#{task.id}] {task.title} - 预估{task.estimatedHours}h
                    </option>
                  ))}
                </select>
              </div>

              {formData.taskId && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <h4 className="font-medium text-gray-800 text-sm">任务详情</h4>
                  {(() => {
                    const task = assignedTasks.find((t) => t.id === parseInt(formData.taskId));
                    if (!task) return null;
                    const remainingHours = getTaskRemainingHours(task.id, editingTimesheet.id);
                    return (
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500">任务ID：</span>
                          <span className="font-mono font-medium">#{task.id}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">所属项目：</span>
                          <span className="font-medium">{getProjectName(task.projectId)}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">预估工时：</span>
                          <span className="font-medium">{task.estimatedHours}h</span>
                        </div>
                        <div>
                          <span className="text-gray-500">剩余可报：</span>
                          <span className={cn(
                            'font-medium',
                            remainingHours > 0 ? 'text-green-600' : 'text-orange-600'
                          )}>
                            {remainingHours.toFixed(1)}h
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700 font-medium">工时类型拆分</span>
                  <span className="text-sm font-bold text-blue-700">
                    已填写：{getTotalWorkhours().toFixed(1)} 小时
                  </span>
                </div>
              </div>

              {(['effective', 'overtime', 'idle', 'ineffective'] as WorkhourType[]).map((type) => (
                <div key={type} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn('px-2 py-1 rounded text-xs font-medium', getWorkhourTypeColor(type))}>
                      {getWorkhourTypeText(type)}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500">时长</label>
                      <input
                        type="number"
                        min="0"
                        max="24"
                        step="0.5"
                        value={formData.workhourBreakdown.find((b) => b.type === type)?.hours || ''}
                        onChange={(e) => handleWorkhourChange(type, 'hours', e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0"
                      />
                      <span className="text-xs text-gray-500">小时</span>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={formData.workhourBreakdown.find((b) => b.type === type)?.remark || ''}
                    onChange={(e) => handleWorkhourChange(type, 'remark', e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={`请填写${getWorkhourTypeText(type)}的消耗原因...`}
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">工作描述</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="请描述今天的工作内容..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingTimesheet(null);
                  resetForm();
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleEditTimesheet}
                disabled={getTotalWorkhours() <= 0}
                className={cn(
                  'flex-1 px-4 py-2 rounded-lg',
                  getTotalWorkhours() > 0
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                )}
              >
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && deletingTimesheet && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">确认删除</h3>
                <p className="text-sm text-gray-500">此操作不可撤销</p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600 mb-2">
                确定要删除以下工时记录吗？
              </p>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-gray-500">任务：</span>
                  <span className="font-medium">{getTaskInfo(deletingTimesheet.taskId)?.title || '-'}</span>
                </p>
                <p>
                  <span className="text-gray-500">时长：</span>
                  <span className="font-medium">{deletingTimesheet.hours} 小时</span>
                </p>
                <p>
                  <span className="text-gray-500">日期：</span>
                  <span className="font-medium">{formatDate(deletingTimesheet.workDate)}</span>
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeletingTimesheet(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleDeleteTimesheet}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}

      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">确认提交审核</h3>
                <p className="text-sm text-gray-500">提交后将不可修改</p>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-700">
                您确定要将 <span className="font-bold">{draftCount}</span> 条草稿状态的工时记录提交审核吗？
              </p>
              <p className="text-xs text-blue-600 mt-2">
                提交后记录状态将变为"已提交"，需等待审核人员审核，审核通过前不可再修改。
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={confirmSubmitAll}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Daily;
