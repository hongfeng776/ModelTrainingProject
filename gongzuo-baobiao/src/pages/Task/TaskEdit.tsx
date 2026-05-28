import { useState, useMemo } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle, History, User as UserIcon } from 'lucide-react';
import { mockUsers, mockProjects, taskTypeOptions, mockTasks, mockTaskVersions } from '@/mock';
import useUserStore from '@/store/useUserStore';
import { Task, TaskVersion, TaskType } from '@/types';
import { formatDateTime, getTaskTypeText, getPriorityText, getStatusText } from '@/utils/format';

const TaskEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user, hasPermission } = useUserStore();
  const [error, setError] = useState('');

  const canEditTask = hasPermission('task:manage');

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const task = useMemo(() => {
    if (!id) return null;
    return mockTasks.find((t) => t.id === Number(id));
  }, [id]);

  if (!task) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-800 mb-2">任务不存在</h2>
          <p className="text-gray-500">您访问的任务不存在或已被删除</p>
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

  if (!canEditTask) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-800 mb-2">无权限访问</h2>
          <p className="text-gray-500">您没有编辑任务的权限，请联系管理员</p>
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
    title: task.title,
    description: task.description,
    projectId: String(task.projectId),
    taskType: task.taskType,
    assigneeId: String(task.assigneeId),
    priority: task.priority,
    startDate: task.startDate,
    endDate: task.endDate,
    estimatedHours: String(task.estimatedHours),
    changeDescription: '',
  });

  const getFieldLabel = (field: string): string => {
    const labels: Record<string, string> = {
      title: '任务名称',
      description: '任务描述',
      projectId: '所属项目',
      taskType: '任务类型',
      assigneeId: '负责人',
      priority: '优先级',
      startDate: '开始日期',
      endDate: '截止日期',
      estimatedHours: '预计工时',
    };
    return labels[field] || field;
  };

  const getDisplayValue = (field: string, value: unknown): string => {
    if (value === null || value === undefined) return '-';
    switch (field) {
      case 'projectId': {
        const project = mockProjects.find((p) => p.id === Number(value));
        return project?.name || String(value);
      }
      case 'assigneeId': {
        const u = mockUsers.find((u) => u.id === Number(value));
        return u?.realName || String(value);
      }
      case 'priority':
        return getPriorityText(String(value));
      case 'taskType':
        return getTaskTypeText(String(value));
      case 'estimatedHours':
        return `${value} 小时`;
      default:
        return String(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
      setError('开始日期不能晚于截止日期');
      return;
    }

    const newFormData = {
      ...formData,
      projectId: Number(formData.projectId),
      assigneeId: Number(formData.assigneeId),
      estimatedHours: Number(formData.estimatedHours) || 0,
    };

    const originalData = {
      title: task.title,
      description: task.description,
      projectId: task.projectId,
      taskType: task.taskType,
      assigneeId: task.assigneeId,
      priority: task.priority,
      startDate: task.startDate,
      endDate: task.endDate,
      estimatedHours: task.estimatedHours,
    };

    const changes: Record<string, { old: unknown; new: unknown }> = {};
    const fieldsToCompare: (keyof typeof originalData)[] = [
      'title',
      'description',
      'projectId',
      'taskType',
      'assigneeId',
      'priority',
      'startDate',
      'endDate',
      'estimatedHours',
    ];

    fieldsToCompare.forEach((field) => {
      const oldVal = originalData[field];
      const newVal = newFormData[field];
      if (oldVal !== newVal) {
        changes[field] = { old: oldVal, new: newVal };
      }
    });

    if (Object.keys(changes).length === 0) {
      setError('没有检测到任何变更');
      return;
    }

    const newVersion = task.version + 1;
    const now = formatDateTime(new Date());

    const updatedTask: Task = {
      ...task,
      title: formData.title,
      description: formData.description,
      projectId: Number(formData.projectId),
      taskType: formData.taskType,
      assigneeId: Number(formData.assigneeId),
      priority: formData.priority,
      startDate: formData.startDate,
      endDate: formData.endDate,
      estimatedHours: Number(formData.estimatedHours) || 0,
      version: newVersion,
      updatedAt: now,
    };

    const taskIndex = mockTasks.findIndex((t) => t.id === task.id);
    if (taskIndex !== -1) {
      mockTasks[taskIndex] = updatedTask;
    }

    const newVersionId = Math.max(...mockTaskVersions.map((v) => v.id), 0) + 1;
    const newVersionRecord: TaskVersion = {
      id: newVersionId,
      taskId: task.id,
      version: newVersion,
      title: updatedTask.title,
      description: updatedTask.description,
      projectId: updatedTask.projectId,
      taskType: updatedTask.taskType,
      assigneeId: updatedTask.assigneeId,
      priority: updatedTask.priority,
      startDate: updatedTask.startDate,
      endDate: updatedTask.endDate,
      estimatedHours: updatedTask.estimatedHours,
      changedBy: user.id,
      changedAt: now,
      changeDescription: formData.changeDescription || '编辑任务',
      changes,
    };
    mockTaskVersions.push(newVersionRecord);

    navigate('/task/list');
  };

  const activeProjects = mockProjects.filter((p) => p.status === 'active');
  const activeUsers = mockUsers.filter((u) => u.status === 'active');
  const creator = mockUsers.find((u) => u.id === task.creatorId);

  const previewFields: string[] = [
    'title',
    'description',
    'projectId',
    'taskType',
    'assigneeId',
    'priority',
    'startDate',
    'endDate',
    'estimatedHours',
  ];

  const getPreviewChanges = () => {
    const c: Record<string, { old: unknown; new: unknown }> = {};
    previewFields.forEach((field) => {
      const key = field as keyof typeof task;
      const oldVal = task[key];
      const newVal =
        field === 'projectId' || field === 'assigneeId' || field === 'estimatedHours'
          ? Number(formData[field as keyof typeof formData])
          : formData[field as keyof typeof formData];
      if (oldVal !== newVal) {
        c[field] = { old: oldVal, new: newVal };
      }
    });
    return c;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/task/list')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">编辑任务</h1>
            <p className="text-gray-500 mt-1">
              当前版本：V{task.version} | 状态：{getStatusText(task.status)}
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate(`/task/${task.id}/versions`)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <History className="w-4 h-4" />
          版本历史
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-500">任务编号：</span>
              <span className="text-gray-800 font-medium">#{task.id}</span>
            </div>
            <div>
              <span className="text-gray-500">创建人：</span>
              <span className="text-gray-800 font-medium">{creator?.realName || '-'}</span>
            </div>
            <div>
              <span className="text-gray-500">创建时间：</span>
              <span className="text-gray-800 font-medium">{task.createdAt}</span>
            </div>
            <div>
              <span className="text-gray-500">更新时间：</span>
              <span className="text-gray-800 font-medium">{task.updatedAt}</span>
            </div>
          </div>
        </div>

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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                负责人 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.assigneeId}
                onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">请选择负责人</option>
                {activeUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.realName}
                  </option>
                ))}
              </select>
            </div>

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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              变更说明
            </label>
            <textarea
              rows={2}
              value={formData.changeDescription}
              onChange={(e) =>
                setFormData({ ...formData, changeDescription: e.target.value })
              }
              placeholder="请描述本次变更的原因和内容（选填）"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="pt-4 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-3">变更预览</h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              {(() => {
                const changes = getPreviewChanges();
                if (Object.keys(changes).length === 0) {
                  return <p className="text-sm text-gray-500">暂无变更</p>;
                }
                return Object.entries(changes).map(([field, { old, new: newVal }]) => (
                  <div key={field} className="flex items-start gap-2 text-sm">
                    <span className="text-gray-600 font-medium">
                      {getFieldLabel(field)}：
                    </span>
                    <span className="text-red-500 line-through">
                      {getDisplayValue(field, old)}
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className="text-green-600">
                      {getDisplayValue(field, newVal)}
                    </span>
                  </div>
                ));
              })()}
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
              保存变更
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskEdit;
