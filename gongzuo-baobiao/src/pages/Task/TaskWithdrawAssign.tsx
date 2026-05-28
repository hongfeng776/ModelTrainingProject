import { useState, useMemo } from 'react';
import { X, AlertTriangle, UserMinus, CheckCircle2 } from 'lucide-react';
import { mockTasks, mockUsers, mockTaskAssignments } from '@/mock';
import { Task, TaskAssignment } from '@/types';
import useUserStore from '@/store/useUserStore';
import { formatDateTime } from '@/utils/format';
import { cn } from '@/lib/utils';

interface TaskWithdrawAssignProps {
  task: Task;
  onClose: () => void;
  onSuccess?: () => void;
}

const TaskWithdrawAssign = ({ task, onClose, onSuccess }: TaskWithdrawAssignProps) => {
  const { user, hasPermission } = useUserStore();
  const [selectedAssignmentIds, setSelectedAssignmentIds] = useState<number[]>([]);
  const [withdrawReason, setWithdrawReason] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const canWithdraw = hasPermission('task:manage');
  const canWithdrawTask = task.status === 'pending';

  const activeAssignments = useMemo(() => {
    return mockTaskAssignments.filter(
      (a) => a.taskId === task.id && a.status === 'active'
    );
  }, [task.id]);

  const getAssigneeInfo = (userId: number) => {
    return mockUsers.find((u) => u.id === userId);
  };

  const toggleAssignmentSelection = (assignmentId: number) => {
    setSelectedAssignmentIds((prev) =>
      prev.includes(assignmentId)
        ? prev.filter((id) => id !== assignmentId)
        : [...prev, assignmentId]
    );
  };

  const selectAll = () => {
    setSelectedAssignmentIds(activeAssignments.map((a) => a.id));
  };

  const clearSelection = () => {
    setSelectedAssignmentIds([]);
  };

  const handleWithdraw = () => {
    setError('');
    setSuccess('');

    if (!canWithdraw) {
      setError('您没有权限撤回任务分配');
      return;
    }

    if (!canWithdrawTask) {
      setError('仅待开始的任务可以撤回分配');
      return;
    }

    if (selectedAssignmentIds.length === 0) {
      setError('请选择要撤回的分配');
      return;
    }

    if (!withdrawReason.trim()) {
      setError('请填写撤回原因');
      return;
    }

    const now = formatDateTime(new Date());
    let withdrawCount = 0;

    selectedAssignmentIds.forEach((assignmentId) => {
      const assignmentIndex = mockTaskAssignments.findIndex((a) => a.id === assignmentId);
      if (assignmentIndex !== -1 && mockTaskAssignments[assignmentIndex].status === 'active') {
        mockTaskAssignments[assignmentIndex] = {
          ...mockTaskAssignments[assignmentIndex],
          status: 'withdrawn',
          withdrawnAt: now,
          withdrawnBy: user?.id,
          withdrawReason: withdrawReason.trim(),
        };
        withdrawCount++;

        const assignment = mockTaskAssignments[assignmentIndex];
        const taskIndex = mockTasks.findIndex((t) => t.id === task.id);
        if (taskIndex !== -1) {
          const newAssigneeIds = mockTasks[taskIndex].assigneeIds.filter(
            (id) => id !== assignment.assigneeId
          );
          mockTasks[taskIndex] = {
            ...mockTasks[taskIndex],
            assigneeIds: newAssigneeIds,
            assigneeId: newAssigneeIds[0] || 0,
            updatedAt: now,
          };
        }
      }
    });

    setSuccess(`成功撤回 ${withdrawCount} 条任务分配`);
    setTimeout(() => {
      onSuccess?.();
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">撤回任务分配</h2>
            <p className="text-sm text-gray-500 mt-1">{task.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          {!canWithdraw ? (
            <div className="p-8 text-center">
              <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-800 mb-2">无权限操作</h3>
              <p className="text-gray-500">您没有权限撤回任务分配</p>
            </div>
          ) : !canWithdrawTask ? (
            <div className="p-8 text-center">
              <AlertTriangle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-800 mb-2">无法撤回</h3>
              <p className="text-gray-500">仅待开始的任务可以撤回分配</p>
            </div>
          ) : (
            <div className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-3 bg-green-50 border border-green-200 text-green-600 rounded-lg text-sm">
                  {success}
                </div>
              )}

              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-yellow-700">
                    撤回分配后，被撤回人员将不再负责此任务。此操作仅影响"待开始"状态的任务。
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    选择要撤回的分配
                  </label>
                  <div className="flex gap-2">
                    <button
                      onClick={selectAll}
                      className="text-xs text-blue-600 hover:text-blue-700"
                    >
                      全选
                    </button>
                    <button
                      onClick={clearSelection}
                      className="text-xs text-gray-500 hover:text-gray-600"
                    >
                      清空
                    </button>
                  </div>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {activeAssignments.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 text-sm">
                      暂无活动的任务分配
                    </div>
                  ) : (
                    activeAssignments.map((assignment) => {
                      const assignee = getAssigneeInfo(assignment.assigneeId);
                      const assigner = getAssigneeInfo(assignment.assignedBy);
                      return (
                        <div
                          key={assignment.id}
                          onClick={() => toggleAssignmentSelection(assignment.id)}
                          className={cn(
                            'p-3 rounded-lg cursor-pointer border-2 transition-all',
                            selectedAssignmentIds.includes(assignment.id)
                              ? 'bg-red-50 border-red-500'
                              : 'bg-gray-50 border-transparent hover:border-gray-200'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center font-medium">
                              {assignee?.realName.charAt(0) || '?'}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-gray-800">
                                {assignee?.realName || '未知用户'}
                              </div>
                              <div className="text-xs text-gray-500">
                                {assignee?.position || '-'}
                              </div>
                              <div className="text-xs text-gray-400 mt-1">
                                由 {assigner?.realName || '系统'} 于{' '}
                                {formatDateTime(assignment.assignedAt)} 分配
                              </div>
                            </div>
                            <div
                              className={cn(
                                'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                                selectedAssignmentIds.includes(assignment.id)
                                  ? 'border-red-500 bg-red-500'
                                  : 'border-gray-300'
                              )}
                            >
                              {selectedAssignmentIds.includes(assignment.id) && (
                                <CheckCircle2 className="w-3 h-3 text-white" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  已选择 {selectedAssignmentIds.length} / {activeAssignments.length}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  撤回原因 <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={withdrawReason}
                  onChange={(e) => setWithdrawReason(e.target.value)}
                  placeholder="请填写撤回任务分配的原因"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleWithdraw}
                  disabled={selectedAssignmentIds.length === 0}
                  className={cn(
                    'flex-1 px-4 py-2 rounded-lg text-white transition-colors flex items-center justify-center gap-2',
                    selectedAssignmentIds.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-red-500 hover:bg-red-600'
                  )}
                >
                  <UserMinus className="w-4 h-4" />
                  确认撤回
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskWithdrawAssign;
