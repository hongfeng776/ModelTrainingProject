import { useState } from 'react';
import { X, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { mockTasks, mockTaskStatusChangeLogs, mockUsers } from '@/mock';
import { Task, TaskStatus, TaskStatusChangeLog } from '@/types';
import useUserStore from '@/store/useUserStore';
import { getStatusText, getStatusColor, formatDateTime } from '@/utils/format';
import { cn } from '@/lib/utils';

interface TaskStatusUpdateProps {
  task: Task;
  onClose: () => void;
  onSuccess?: () => void;
}

const TaskStatusUpdate = ({ task, onClose, onSuccess }: TaskStatusUpdateProps) => {
  const { user, hasPermission } = useUserStore();
  const [newStatus, setNewStatus] = useState<TaskStatus>(task.status);
  const [changeReason, setChangeReason] = useState('');
  const [error, setError] = useState('');

  const canManageTask = hasPermission('task:manage');
  const isTaskAssignee = user && task.assigneeIds.includes(user.id);
  const canUpdateStatus = canManageTask || isTaskAssignee;

  const getAvailableStatuses = (): { value: TaskStatus; label: string; disabled?: boolean }[] => {
    const allStatuses: { value: TaskStatus; label: string; disabled?: boolean }[] = [
      { value: 'pending', label: '待开始' },
      { value: 'in_progress', label: '进行中' },
      { value: 'completed', label: '已完成' },
      { value: 'overdue', label: '逾期未完成' },
      { value: 'terminated', label: '已终止' },
    ];

    if (!canManageTask && isTaskAssignee) {
      return allStatuses.filter((s) => s.value !== 'overdue' && s.value !== 'terminated');
    }

    return allStatuses;
  };

  const taskChangeLogs = mockTaskStatusChangeLogs
    .filter((log) => log.taskId === task.id)
    .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());

  const getUserName = (userId: number) => {
    const u = mockUsers.find((u) => u.id === userId);
    return u?.realName || '未知用户';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newStatus === task.status) {
      setError('状态未发生变化');
      return;
    }

    if (canManageTask && !changeReason.trim()) {
      setError('请填写修改原因');
      return;
    }

    const now = formatDateTime(new Date());

    const taskIndex = mockTasks.findIndex((t) => t.id === task.id);
    if (taskIndex !== -1) {
      mockTasks[taskIndex] = {
        ...mockTasks[taskIndex],
        status: newStatus,
        updatedAt: now,
      };
    }

    const newLog: TaskStatusChangeLog = {
      id: Math.max(...mockTaskStatusChangeLogs.map((l) => l.id), 0) + 1,
      taskId: task.id,
      oldStatus: task.status,
      newStatus,
      changedBy: user?.id || 1,
      changedAt: now,
      changeReason: changeReason.trim() || undefined,
      isForced: canManageTask && !isTaskAssignee,
    };
    mockTaskStatusChangeLogs.push(newLog);

    onSuccess?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">更新任务状态</h2>
            <p className="text-sm text-gray-500 mt-1">{task.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {!canUpdateStatus ? (
          <div className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-800 mb-2">无权限操作</h3>
            <p className="text-gray-500">您没有权限更新此任务的状态</p>
          </div>
        ) : (
          <>
            <div className="p-4 overflow-y-auto flex-1">
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Clock className="w-4 h-4" />
                    <span>当前状态</span>
                  </div>
                  <span
                    className={cn(
                      'inline-block px-3 py-1 rounded-full text-sm font-medium',
                      getStatusColor(task.status)
                    )}
                  >
                    {getStatusText(task.status)}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    新状态 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as TaskStatus)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    {getAvailableStatuses().map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                        disabled={status.disabled}
                      >
                        {status.label}
                      </option>
                    ))}
                  </select>
                  {canManageTask && (
                    <p className="text-xs text-gray-500 mt-2">
                      作为管理员，您可以强制设置任务的任何状态
                    </p>
                  )}
                </div>

                {canManageTask && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      修改原因 <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={changeReason}
                      onChange={(e) => setChangeReason(e.target.value)}
                      placeholder="请填写修改原因"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      required
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    确认更新
                  </button>
                </div>
              </form>

              {taskChangeLogs.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="text-sm font-medium text-gray-700 mb-4">状态变更历史</h3>
                  <div className="space-y-3">
                    {taskChangeLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 bg-gray-50 rounded-lg text-sm"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                'px-2 py-0.5 rounded-full text-xs',
                                getStatusColor(log.oldStatus)
                              )}
                            >
                              {getStatusText(log.oldStatus)}
                            </span>
                            <span className="text-gray-400">→</span>
                            <span
                              className={cn(
                                'px-2 py-0.5 rounded-full text-xs',
                                getStatusColor(log.newStatus)
                              )}
                            >
                              {getStatusText(log.newStatus)}
                            </span>
                          </div>
                          {log.isForced && (
                            <span className="px-2 py-0.5 bg-orange-100 text-orange-600 text-xs rounded-full">
                              强制修改
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-gray-500 text-xs">
                          <span>操作人：{getUserName(log.changedBy)}</span>
                          <span>{formatDateTime(log.changedAt)}</span>
                        </div>
                        {log.changeReason && (
                          <p className="mt-2 text-gray-600 text-xs">
                            原因：{log.changeReason}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TaskStatusUpdate;
