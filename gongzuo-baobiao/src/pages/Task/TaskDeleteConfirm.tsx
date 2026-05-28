import { useState } from 'react';
import { X, AlertTriangle, Trash2 } from 'lucide-react';
import { mockTasks, mockTaskDeleteRecords, mockTaskAssignments } from '@/mock';
import { Task, TaskDeleteRecord } from '@/types';
import useUserStore from '@/store/useUserStore';
import { formatDateTime, getStatusText, getStatusColor, getPriorityText, getPriorityColor } from '@/utils/format';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';

interface TaskDeleteConfirmProps {
  task: Task;
  onClose: () => void;
  onSuccess: () => void;
}

const TaskDeleteConfirm = ({ task, onClose, onSuccess }: TaskDeleteConfirmProps) => {
  const { user } = useUserStore();
  const [deleteReason, setDeleteReason] = useState('');
  const [error, setError] = useState('');

  if (!user) return null;

  const handleDelete = () => {
    if (!deleteReason.trim()) {
      setError('请填写删除原因');
      return;
    }

    const now = dayjs();
    const recoverBefore = now.add(7, 'day').format('YYYY-MM-DD HH:mm:ss');

    const deleteRecord: TaskDeleteRecord = {
      id: Math.max(...mockTaskDeleteRecords.map((r) => r.id), 0) + 1,
      taskId: task.id,
      taskTitle: task.title,
      taskData: { ...task },
      deletedBy: user.id,
      deletedAt: now.format('YYYY-MM-DD HH:mm:ss'),
      deleteReason: deleteReason.trim(),
      recoverBefore,
      status: 'in_recycle_bin',
    };

    mockTaskDeleteRecords.push(deleteRecord);

    const taskIndex = mockTasks.findIndex((t) => t.id === task.id);
    if (taskIndex !== -1) {
      mockTasks.splice(taskIndex, 1);
    }

    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-full">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800">删除任务</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <h4 className="font-medium text-gray-800">{task.title}</h4>
              <span className={cn('px-2 py-0.5 rounded-full text-xs', getStatusColor(task.status))}>
                {getStatusText(task.status)}
              </span>
              <span className={cn('px-2 py-0.5 rounded-full text-xs', getPriorityColor(task.priority))}>
                {getPriorityText(task.priority)}
              </span>
            </div>
            <p className="text-sm text-gray-500">{task.description}</p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-amber-800 font-medium">删除说明</p>
                <ul className="text-sm text-amber-700 mt-1 list-disc list-inside space-y-1">
                  <li>删除后任务将进入回收站，不会立即永久删除</li>
                  <li>7天内可在回收站中恢复此任务</li>
                  <li>超过7天未恢复，任务将被自动永久销毁</li>
                  <li>删除后任务将从任务列表中移除</li>
                </ul>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              删除原因 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={deleteReason}
              onChange={(e) => {
                setDeleteReason(e.target.value);
                setError('');
              }}
              placeholder="请说明删除此任务的原因..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
            />
            {error && (
              <p className="text-sm text-red-500 mt-1">{error}</p>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            确认删除
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskDeleteConfirm;
