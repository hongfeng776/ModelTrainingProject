import { useState, useMemo } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  Building2,
  FolderKanban,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  X,
  UserMinus,
  CopyPlus,
} from 'lucide-react';
import {
  mockTasks,
  mockUsers,
  mockProjects,
  mockDepartments,
  taskTypeOptions,
  mockTaskAssignments,
} from '@/mock';
import { Task, TaskAssignment, TaskType, TaskStatus } from '@/types';
import useUserStore from '@/store/useUserStore';
import { formatDateTime, getTaskTypeText, getPriorityText } from '@/utils/format';
import { cn } from '@/lib/utils';

type AssignMode = 'single' | 'batch';
type TargetType = 'user' | 'department';

const BatchTaskAssign = () => {
  const navigate = useNavigate();
  const { user, hasPermission } = useUserStore();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const canAssignTask = hasPermission('task:manage') || hasPermission('task:create');

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!canAssignTask) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-800 mb-2">无权限访问</h2>
          <p className="text-gray-500">您没有任务分配的权限，请联系管理员</p>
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

  const [assignMode, setAssignMode] = useState<AssignMode>('single');
  const [targetType, setTargetType] = useState<TargetType>('user');

  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');

  const [batchTasks, setBatchTasks] = useState<
    Array<{ title: string; description: string }>
  >([{ title: '', description: '' }]);

  const [batchConfig, setBatchConfig] = useState({
    projectId: '',
    taskType: 'development' as TaskType,
    priority: 'medium' as Task['priority'],
    startDate: '',
    endDate: '',
    estimatedHours: '8',
  });

  const pendingTasks = useMemo(() => {
    return mockTasks.filter((t) => t.status === 'pending');
  }, []);

  const activeUsers = useMemo(() => {
    return mockUsers.filter((u) => u.status === 'active');
  }, []);

  const activeProjects = useMemo(() => {
    return mockProjects.filter((p) => p.status === 'active');
  }, []);

  const flattenedDepartments = useMemo(() => {
    const flattenDepartments = (
      depts: typeof mockDepartments,
      level: number = 0
    ): Array<{ id: number; name: string; level: number }> => {
      const result: Array<{ id: number; name: string; level: number }> = [];
      depts.forEach((dept) => {
        result.push({ id: dept.id, name: dept.name, level });
        if (dept.children && dept.children.length > 0) {
          result.push(...flattenDepartments(dept.children, level + 1));
        }
      });
      return result;
    };
    return flattenDepartments(mockDepartments);
  }, []);

  const getAllDepartmentIds = (deptId: number): number[] => {
    const findDept = (
      depts: typeof mockDepartments
    ): typeof mockDepartments[0] | null => {
      for (const dept of depts) {
        if (dept.id === deptId) return dept;
        if (dept.children) {
          const found = findDept(dept.children);
          if (found) return found;
        }
      }
      return null;
    };

    const collectIds = (dept: typeof mockDepartments[0]): number[] => {
      const ids = [dept.id];
      if (dept.children) {
        dept.children.forEach((child) => {
          ids.push(...collectIds(child));
        });
      }
      return ids;
    };

    const dept = findDept(mockDepartments);
    if (!dept) return [deptId];
    return collectIds(dept);
  };

  const getDepartmentUsers = (deptId: number) => {
    const deptIds = getAllDepartmentIds(deptId);
    return activeUsers.filter((u) => deptIds.includes(u.departmentId));
  };

  const getTargetUserIds = () => {
    if (targetType === 'user') {
      return selectedUserIds;
    } else {
      if (!selectedDepartmentId) return [];
      const deptIds = getAllDepartmentIds(Number(selectedDepartmentId));
      return activeUsers
        .filter((u) => deptIds.includes(u.departmentId))
        .map((u) => u.id);
    }
  };

  const toggleUserSelection = (userId: number) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const addBatchTask = () => {
    setBatchTasks([...batchTasks, { title: '', description: '' }]);
  };

  const removeBatchTask = (index: number) => {
    if (batchTasks.length > 1) {
      setBatchTasks(batchTasks.filter((_, i) => i !== index));
    }
  };

  const updateBatchTask = (index: number, field: 'title' | 'description', value: string) => {
    const newTasks = [...batchTasks];
    newTasks[index][field] = value;
    setBatchTasks(newTasks);
  };

  const handleSingleAssign = () => {
    setError('');
    setSuccess('');

    if (!selectedTaskId) {
      setError('请选择要分配的任务');
      return;
    }

    const targetUserIds = getTargetUserIds();
    if (targetUserIds.length === 0) {
      setError('请选择要分配的人员');
      return;
    }

    const task = mockTasks.find((t) => t.id === Number(selectedTaskId));
    if (!task) return;

    const now = formatDateTime(new Date());

    const newAssigneeIds = targetUserIds.filter(
      (id) => !task.assigneeIds.includes(id)
    );

    if (newAssigneeIds.length === 0) {
      setError('所选人员均已分配到此任务');
      return;
    }

    const taskIndex = mockTasks.findIndex((t) => t.id === task.id);
    if (taskIndex !== -1) {
      mockTasks[taskIndex] = {
        ...mockTasks[taskIndex],
        assigneeIds: [...task.assigneeIds, ...newAssigneeIds],
        assigneeId: task.assigneeId || newAssigneeIds[0],
        updatedAt: now,
      };
    }

    newAssigneeIds.forEach((userId) => {
      const newAssignment: TaskAssignment = {
        id: Math.max(...mockTaskAssignments.map((a) => a.id), 0) + 1,
        taskId: task.id,
        assigneeId: userId,
        assignedBy: user.id,
        assignedAt: now,
        status: 'active',
      };
      mockTaskAssignments.push(newAssignment);
    });

    setSuccess(`成功将任务分配给 ${newAssigneeIds.length} 人`);
    setSelectedTaskId('');
    setSelectedUserIds([]);
    setSelectedDepartmentId('');
  };

  const handleBatchCreateAndAssign = () => {
    setError('');
    setSuccess('');

    const validTasks = batchTasks.filter((t) => t.title.trim());
    if (validTasks.length === 0) {
      setError('请至少输入一个任务名称');
      return;
    }

    if (!batchConfig.projectId) {
      setError('请选择所属项目');
      return;
    }

    if (!batchConfig.startDate || !batchConfig.endDate) {
      setError('请选择起止日期');
      return;
    }

    const targetUserIds = getTargetUserIds();
    if (targetUserIds.length === 0) {
      setError('请选择要分配的人员');
      return;
    }

    const now = formatDateTime(new Date());
    let createdCount = 0;

    validTasks.forEach((taskInfo) => {
      const newTaskId = Math.max(...mockTasks.map((t) => t.id)) + 1;

      const newTask: Task = {
        id: newTaskId,
        title: taskInfo.title,
        description: taskInfo.description,
        projectId: Number(batchConfig.projectId),
        taskType: batchConfig.taskType,
        assigneeId: targetUserIds[0],
        assigneeIds: targetUserIds,
        creatorId: user.id,
        priority: batchConfig.priority,
        status: 'pending' as TaskStatus,
        startDate: batchConfig.startDate,
        endDate: batchConfig.endDate,
        estimatedHours: Number(batchConfig.estimatedHours) || 0,
        version: 1,
        createdAt: now,
        updatedAt: now,
      };

      mockTasks.push(newTask);
      createdCount++;

      targetUserIds.forEach((userId) => {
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
    });

    setSuccess(`成功创建并分配 ${createdCount} 个任务给 ${targetUserIds.length} 人`);
    setBatchTasks([{ title: '', description: '' }]);
    setSelectedUserIds([]);
    setSelectedDepartmentId('');
  };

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
          <h1 className="text-2xl font-bold text-gray-800">批量任务分配</h1>
          <p className="text-gray-500 mt-1">分配任务给个人或部门，批量创建同类型任务</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <div className="flex gap-2">
            <button
              onClick={() => setAssignMode('single')}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                assignMode === 'single'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <span className="flex items-center gap-2">
                <UserPlus className="w-4 h-4" />
                单个任务分配
              </span>
            </button>
            <button
              onClick={() => setAssignMode('batch')}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                assignMode === 'batch'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <span className="flex items-center gap-2">
                <CopyPlus className="w-4 h-4" />
                批量创建并分配
              </span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 bg-green-50 border border-green-200 text-green-600 rounded-lg text-sm mb-4">
              {success}
            </div>
          )}

          {assignMode === 'single' ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择任务 <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedTaskId}
                  onChange={(e) => setSelectedTaskId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择要分配的任务（仅显示待开始任务）</option>
                  {pendingTasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => setTargetType('user')}
                  className={cn(
                    'px-3 py-1.5 rounded text-sm transition-colors',
                    targetType === 'user'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    按人员
                  </span>
                </button>
                <button
                  onClick={() => setTargetType('department')}
                  className={cn(
                    'px-3 py-1.5 rounded text-sm transition-colors',
                    targetType === 'department'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  <span className="flex items-center gap-1">
                    <Building2 className="w-4 h-4" />
                    按部门
                  </span>
                </button>
              </div>

              {targetType === 'user' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    选择人员 <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 border border-gray-200 rounded-lg">
                    {activeUsers.map((u) => (
                      <div
                        key={u.id}
                        onClick={() => toggleUserSelection(u.id)}
                        className={cn(
                          'p-2 rounded-lg cursor-pointer flex items-center gap-2 transition-colors',
                          selectedUserIds.includes(u.id)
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
                          <div className="text-xs text-gray-500">{u.position}</div>
                        </div>
                        {selectedUserIds.includes(u.id) && (
                          <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    已选择 {selectedUserIds.length} 人
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    选择部门 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedDepartmentId}
                    onChange={(e) => setSelectedDepartmentId(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">请选择部门</option>
                    {flattenedDepartments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {'　'.repeat(dept.level)}└ {dept.name}
                      </option>
                    ))}
                  </select>
                  {selectedDepartmentId && (
                    <p className="text-xs text-gray-500 mt-2">
                      将分配给 {getDepartmentUsers(Number(selectedDepartmentId)).length} 人
                    </p>
                  )}
                </div>
              )}

              <button
                onClick={handleSingleAssign}
                className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                确认分配
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    任务列表 <span className="text-red-500">*</span>
                  </label>
                  <button
                    onClick={addBatchTask}
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <CopyPlus className="w-4 h-4" />
                    添加任务
                  </button>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                  {batchTasks.map((task, index) => (
                    <div
                      key={index}
                      className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-1 space-y-2">
                          <input
                            type="text"
                            value={task.title}
                            onChange={(e) =>
                              updateBatchTask(index, 'title', e.target.value)
                            }
                            placeholder={`任务 ${index + 1} 名称`}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <textarea
                            value={task.description}
                            onChange={(e) =>
                              updateBatchTask(index, 'description', e.target.value)
                            }
                            placeholder="任务描述（选填）"
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                          />
                        </div>
                        {batchTasks.length > 1 && (
                          <button
                            onClick={() => removeBatchTask(index)}
                            className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FolderKanban className="w-4 h-4 inline mr-1" />
                    所属项目 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={batchConfig.projectId}
                    onChange={(e) =>
                      setBatchConfig({ ...batchConfig, projectId: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">请选择项目</option>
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
                    value={batchConfig.taskType}
                    onChange={(e) =>
                      setBatchConfig({
                        ...batchConfig,
                        taskType: e.target.value as TaskType,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {taskTypeOptions.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    优先级 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={batchConfig.priority}
                    onChange={(e) =>
                      setBatchConfig({
                        ...batchConfig,
                        priority: e.target.value as Task['priority'],
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    value={batchConfig.estimatedHours}
                    onChange={(e) =>
                      setBatchConfig({ ...batchConfig, estimatedHours: e.target.value })
                    }
                    placeholder="预计工时"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    开始日期 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={batchConfig.startDate}
                    onChange={(e) =>
                      setBatchConfig({ ...batchConfig, startDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    截止日期 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={batchConfig.endDate}
                    onChange={(e) =>
                      setBatchConfig({ ...batchConfig, endDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-sm font-medium text-gray-700 mb-3">分配对象</h3>
                <div className="flex gap-2 mb-3">
                  <button
                    onClick={() => setTargetType('user')}
                    className={cn(
                      'px-3 py-1.5 rounded text-sm transition-colors',
                      targetType === 'user'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    )}
                  >
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      按人员
                    </span>
                  </button>
                  <button
                    onClick={() => setTargetType('department')}
                    className={cn(
                      'px-3 py-1.5 rounded text-sm transition-colors',
                      targetType === 'department'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    )}
                  >
                    <span className="flex items-center gap-1">
                      <Building2 className="w-4 h-4" />
                      按部门
                    </span>
                  </button>
                </div>

                {targetType === 'user' ? (
                  <div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-32 overflow-y-auto p-2 border border-gray-200 rounded-lg">
                      {activeUsers.map((u) => (
                        <div
                          key={u.id}
                          onClick={() => toggleUserSelection(u.id)}
                          className={cn(
                            'p-2 rounded-lg cursor-pointer flex items-center gap-2 transition-colors text-sm',
                            selectedUserIds.includes(u.id)
                              ? 'bg-blue-50 border-2 border-blue-500'
                              : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                          )}
                        >
                          <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs font-medium">
                            {u.realName.charAt(0)}
                          </div>
                          <span className="truncate">{u.realName}</span>
                          {selectedUserIds.includes(u.id) && (
                            <CheckCircle2 className="w-3 h-3 text-blue-500 flex-shrink-0" />
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      已选择 {selectedUserIds.length} 人
                    </p>
                  </div>
                ) : (
                  <div>
                    <select
                      value={selectedDepartmentId}
                      onChange={(e) => setSelectedDepartmentId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">请选择部门</option>
                      {flattenedDepartments.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {'　'.repeat(dept.level)}└ {dept.name}
                        </option>
                      ))}
                    </select>
                    {selectedDepartmentId && (
                      <p className="text-xs text-gray-500 mt-2">
                        将分配给 {getDepartmentUsers(Number(selectedDepartmentId)).length} 人
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={handleBatchCreateAndAssign}
                className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
              >
                <CopyPlus className="w-4 h-4" />
                创建并分配任务
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BatchTaskAssign;
