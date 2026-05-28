import { useState } from 'react';
import { Plus, Save, Calendar, Clock, ChevronLeft, ChevronRight, AlertCircle, Info } from 'lucide-react';
import { mockTasks, mockTimesheets, mockTaskAssignments, mockProjects } from '@/mock';
import { formatDate, getStatusText, getStatusColor, getTaskTypeText, getTaskTypeColor, getPriorityText, getPriorityColor } from '@/utils/format';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';
import useUserStore from '@/store/useUserStore';

const Daily = () => {
  const { user } = useUserStore();
  const currentUserId = user?.id || 3;

  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [timesheets, setTimesheets] = useState(mockTimesheets);
  const [showAddModal, setShowAddModal] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [newTimesheet, setNewTimesheet] = useState({
    taskId: '',
    hours: '',
    description: '',
  });

  const assignedTaskIds = mockTaskAssignments
    .filter((ta) => ta.assigneeId === currentUserId && ta.status === 'active')
    .map((ta) => ta.taskId);

  const assignedTasks = mockTasks.filter(
    (task) => assignedTaskIds.includes(task.id) && task.status !== 'completed' && task.status !== 'terminated'
  );

  const todayTimesheets = timesheets.filter((t) => t.workDate === selectedDate);

  const totalHours = todayTimesheets.reduce((sum, t) => sum + t.hours, 0);

  const getProjectName = (projectId: number) => {
    const project = mockProjects.find((p) => p.id === projectId);
    return project?.name || '-';
  };

  const getTaskRemainingHours = (taskId: number) => {
    const task = mockTasks.find((t) => t.id === taskId);
    if (!task) return 0;
    const reportedHours = timesheets
      .filter((t) => t.taskId === taskId && t.status !== 'rejected')
      .reduce((sum, t) => sum + t.hours, 0);
    return Math.max(0, task.estimatedHours - (task.actualHours || reportedHours));
  };

  const changeDate = (days: number) => {
    setSelectedDate(dayjs(selectedDate).add(days, 'day').format('YYYY-MM-DD'));
  };

  const handleAddTimesheet = () => {
    setValidationError('');

    if (!newTimesheet.taskId) {
      setValidationError('请选择关联的任务，工时填报必须绑定对应任务ID');
      return;
    }

    if (!newTimesheet.hours || parseFloat(newTimesheet.hours) <= 0) {
      setValidationError('请填写有效的工作时长');
      return;
    }

    const hours = parseFloat(newTimesheet.hours);
    if (hours > 24) {
      setValidationError('单日工时不能超过24小时');
      return;
    }

    const taskId = parseInt(newTimesheet.taskId);
    const task = mockTasks.find((t) => t.id === taskId);
    if (task) {
      const remainingHours = getTaskRemainingHours(taskId);
      if (hours > remainingHours && remainingHours > 0) {
        setValidationError(`该任务剩余可填报工时为 ${remainingHours.toFixed(1)} 小时，当前填报时长超出预估`);
        return;
      }
    }

    const newEntry = {
      id: timesheets.length + 1,
      userId: currentUserId,
      taskId: taskId,
      workDate: selectedDate,
      hours: hours,
      description: newTimesheet.description,
      status: 'draft' as const,
      createdAt: new Date().toISOString(),
    };
    setTimesheets([...timesheets, newEntry]);
    setShowAddModal(false);
    setNewTimesheet({ taskId: '', hours: '', description: '' });
  };

  const handleSubmitAll = () => {
    setTimesheets(
      timesheets.map((t) =>
        t.workDate === selectedDate && t.status === 'draft'
          ? { ...t, status: 'submitted' as const }
          : t
      )
    );
  };

  const getTaskInfo = (taskId: number) => {
    const task = mockTasks.find((t) => t.id === taskId);
    return task || null;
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
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">今日工时</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{totalHours}h</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <p className="text-gray-500 text-sm">填报条目</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{todayTimesheets.length}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <p className="text-gray-500 text-sm">待提交</p>
          <p className="text-2xl font-bold text-orange-500 mt-1">
            {todayTimesheets.filter((t) => t.status === 'draft').length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <p className="text-gray-500 text-sm">已通过</p>
          <p className="text-2xl font-bold text-green-500 mt-1">
            {todayTimesheets.filter((t) => t.status === 'approved').length}
          </p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <p className="text-gray-500 text-sm">待办任务</p>
          <p className="text-2xl font-bold text-purple-500 mt-1">
            {assignedTasks.length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">工时记录</h3>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setShowAddModal(true);
                setValidationError('');
              }}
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
              className="flex items-center gap-2 px-4 py-2 border border-blue-500 text-blue-500 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Save className="w-4 h-4" />
              提交审核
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
                <th className="px-4 py-3 font-medium">任务类型</th>
                <th className="px-4 py-3 font-medium">工作时长</th>
                <th className="px-4 py-3 font-medium">工作描述</th>
                <th className="px-4 py-3 font-medium">状态</th>
                <th className="px-4 py-3 font-medium">填报时间</th>
              </tr>
            </thead>
            <tbody>
              {todayTimesheets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                    今日暂无工时记录，点击"添加工时"开始填报
                  </td>
                </tr>
              ) : (
                todayTimesheets.map((ts) => {
                  const task = getTaskInfo(ts.taskId);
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
                        {task && (
                          <span className={cn('px-2 py-1 rounded text-xs', getTaskTypeColor(task.taskType))}>
                            {getTaskTypeText(task.taskType)}
                          </span>
                        )}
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
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  选择任务 <span className="text-red-500">*</span>
                </label>
                {assignedTasks.length === 0 ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                    <p className="text-gray-500 text-sm">暂无已分配的任务</p>
                    <p className="text-gray-400 text-xs mt-1">请联系管理员分配任务后再填报工时</p>
                  </div>
                ) : (
                  <select
                    value={newTimesheet.taskId}
                    onChange={(e) => {
                      setNewTimesheet({ ...newTimesheet, taskId: e.target.value });
                      setValidationError('');
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">请选择任务（必须绑定任务ID）</option>
                    {assignedTasks.map((task) => (
                      <option key={task.id} value={task.id}>
                        [#{task.id}] {task.title} - 预估{task.estimatedHours}h
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {newTimesheet.taskId && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <h4 className="font-medium text-gray-800 text-sm">任务详情</h4>
                  {(() => {
                    const task = assignedTasks.find((t) => t.id === parseInt(newTimesheet.taskId));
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  工作时长（小时） <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  value={newTimesheet.hours}
                  onChange={(e) => {
                    setNewTimesheet({ ...newTimesheet, hours: e.target.value });
                    setValidationError('');
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="例如：8"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">工作描述</label>
                <textarea
                  rows={3}
                  value={newTimesheet.description}
                  onChange={(e) => setNewTimesheet({ ...newTimesheet, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="请描述今天的工作内容..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setValidationError('');
                  setNewTimesheet({ taskId: '', hours: '', description: '' });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleAddTimesheet}
                disabled={assignedTasks.length === 0}
                className={cn(
                  'flex-1 px-4 py-2 rounded-lg',
                  assignedTasks.length > 0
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
    </div>
  );
};

export default Daily;
