import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  mockUsers,
  mockProjects,
  taskTypeOptions,
  mockTasks,
  mockTaskVersions,
  mockTaskAssignments,
} from '@/mock';
import useUserStore from '@/store/useUserStore';
import { Task, TaskVersion, TaskType, TaskAssignment, TaskStatus } from '@/types';
import { formatDateTime } from '@/utils/format';
import { cn } from '@/lib/utils';

const TaskCreate = () => {
  const navigate = useNavigate();
  const { user, hasPermission } = useUserStore();
  const [error, setError] = useState('');

  const canCreateTask = hasPermission('task:create') || hasPermission('task:manage');

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!canCreateTask) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-800 mb-2">无权限访问</h2>
          <p className="text-gray-500">您没有创建任务的权限，请联系管理员</p>
          <button
            onClick={() => navigate('/task/list')}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            返回任务列表
          </button>
        </div>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    projectId: '',
    taskType: 'development' as TaskType,
    assigneeIds: [] as number[],
    priority: 'medium' as Task['priority'],
    startDate: '',
    endDate: '',
    estimatedHours: '',
  });

  const toggleAssignee = (userId: number) => {
    setFormData((prev) => ({
      ...prev,
      assigneeIds: prev.assigneeIds.includes(userId)
        ? prev.assigneeIds.filter((id) => id !== userId)
        : [...prev.assigneeIds, userId],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
      setError('开始日期不能晚于截止日期');
      return;
    }

    if (formData.assigneeIds.length === 0) {
      setError('请至少选择一位负责人');
      return;
    }

    const newTaskId = Math.max(...mockTasks.map((t) => t.id)) + 1;
    const now = formatDateTime(new Date());

    const newTask: Task = {
      id: newTaskId,
      title: formData.title,
      description: formData.description,
      projectId: Number(formData.projectId),
      taskType: formData.taskType,
      assigneeId: formData.assigneeIds[0],
      assigneeIds: formData.assigneeIds,
      creatorId: user.id,
      priority: formData.priority,
      status: 'pending' as TaskStatus,
      startDate: formData.startDate,
      endDate: formData.endDate,
      estimatedHours: Number(formData.estimatedHours) || 0,
      version: 1,
      createdAt: now,
      updatedAt: now,
    };

    mockTasks.push(newTask);

    const newVersionId = Math.max(...mockTaskVersions.map((v) => v.id), 0) + 1;
    const newVersion: TaskVersion = {
      id: newVersionId,
      taskId: newTaskId,
      version: 1,
      title: newTask.title,
      description: newTask.description,
      projectId: newTask.projectId,
      taskType: newTask.taskType,
      assigneeId: newTask.assigneeId,
      priority: newTask.priority,
      startDate: newTask.startDate,
      endDate: newTask.endDate,
      estimatedHours: newTask.estimatedHours,
      changedBy: user.id,
      changedAt: now,
      changeDescription: '创建任务',
      changes: {},
    };
    mockTaskVersions.push(newVersion);

    formData.assigneeIds.forEach((userId) => {
      const newAssignment: TaskAssignment = {
        id: Math.max(...mockTaskAssignments.map((a) => a.id), 0) + 1,
        taskId: newTaskId,
        assigneeId: userId,
        assignedBy: user.id,
        assignedAt: now,
        status: 'active',
      };
      mockTaskAssignments.push(newAssignment);
    });

    navigate('/task/list');
  };

  const activeProjects = mockProjects.filter((p) => p.status === 'active');
  const activeUsers = mockUsers.filter((u) => u.status === 'active');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/task/list')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">新建任务</h1>
          <p className="text-gray-500 mt-1">创建新的工作任务</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              任务名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="请输入任务名称"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">任务描述</label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="请输入任务描述"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                所属项目 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.projectId}
                onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">请选择所属项目</option>
                {activeProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                任务类型 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.taskType}
                onChange={(e) =>
                  setFormData({ ...formData, taskType: e.target.value as TaskType })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {taskTypeOptions.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              负责人 <span className="text-red-500">*</span>
              <span className="text-gray-400 font-normal ml-2">
                （已选择 {formData.assigneeIds.length} 人）
              </span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border border-gray-200 rounded-lg">
              {activeUsers.map((u) => (
                <div
                  key={u.id}
                  onClick={() => toggleAssignee(u.id)}
                  className={cn(
                    'p-2 rounded-lg cursor-pointer flex items-center gap-2 transition-colors',
                    formData.assigneeIds.includes(u.id)
                      ? 'bg-blue-50 border-2 border-blue-500'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  )}
                >
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-sm font-medium">
                    {u.realName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">
                      {u.realName}
                    </div>
                    <div className="text-xs text-gray-500 truncate">{u.position}</div>
                  </div>
                  {formData.assigneeIds.includes(u.id) && (
                    <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                优先级 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    priority: e.target.value as Task['priority'],
                  })
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
                <option value="urgent">紧急</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                预计工时（小时）
              </label>
              <input
                type="number"
                value={formData.estimatedHours}
                onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
                placeholder="请输入预计工时"
                min="0"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                开始日期 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                截止日期 <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate('/task/list')}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              保存任务
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskCreate;
