import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Filter, Eye, Calendar, User as UserIcon, FolderKanban, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { mockTasks, mockUsers, mockProjects, taskTypeOptions } from '@/mock';
import { formatDate, getStatusText, getPriorityText, getPriorityColor, getTaskTypeText, getTaskTypeColor } from '@/utils/format';
import { cn } from '@/lib/utils';
import useUserStore from '@/store/useUserStore';

const TaskList = () => {
  const navigate = useNavigate();
  const { hasPermission } = useUserStore();
  const [tasks, setTasks] = useState(mockTasks);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [taskTypeFilter, setTaskTypeFilter] = useState('all');

  const canCreateTask = hasPermission('task:create') || hasPermission('task:manage');
  const canEditTask = hasPermission('task:manage');
  const canViewHistory = hasPermission('task:manage') || hasPermission('task:view');

  const filteredTasks = tasks.filter((task) => {
    const matchSearch = task.title.includes(searchTerm) || task.description.includes(searchTerm);
    const matchStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchProject = projectFilter === 'all' || task.projectId === Number(projectFilter);
    const matchTaskType = taskTypeFilter === 'all' || task.taskType === taskTypeFilter;
    return matchSearch && matchStatus && matchPriority && matchProject && matchTaskType;
  });

  const getAssigneeName = (id: number) => {
    const user = mockUsers.find((u) => u.id === id);
    return user?.realName || '-';
  };

  const getProjectName = (id: number) => {
    const project = mockProjects.find((p) => p.id === id);
    return project?.name || '-';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">任务列表</h1>
          <p className="text-gray-500 mt-1">查看和管理所有任务</p>
        </div>
        {canCreateTask && (
          <button
            onClick={() => navigate('/task/create')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            新建任务
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="搜索任务名称..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">全部状态</option>
                <option value="pending">待开始</option>
                <option value="in_progress">进行中</option>
                <option value="completed">已完成</option>
                <option value="cancelled">已取消</option>
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">全部优先级</option>
                <option value="urgent">紧急</option>
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">全部项目</option>
                {mockProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
              <select
                value={taskTypeFilter}
                onChange={(e) => setTaskTypeFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">全部类型</option>
                {taskTypeOptions.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {filteredTasks.map((task) => (
            <div key={task.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="font-medium text-gray-800 text-lg">{task.title}</h3>
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-full text-xs',
                        getPriorityColor(task.priority)
                      )}
                    >
                      {getPriorityText(task.priority)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs ${
                        task.status === 'completed'
                          ? 'bg-green-100 text-green-600'
                          : task.status === 'in_progress'
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-yellow-100 text-yellow-600'
                      }`}
                    >
                      {getStatusText(task.status)}
                    </span>
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-full text-xs',
                        getTaskTypeColor(task.taskType)
                      )}
                    >
                      {getTaskTypeText(task.taskType)}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm mb-4">{task.description}</p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <FolderKanban className="w-4 h-4" />
                      <span>项目：{getProjectName(task.projectId)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <UserIcon className="w-4 h-4" />
                      <span>负责人：{getAssigneeName(task.assigneeId)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {formatDate(task.startDate)} ~ {formatDate(task.endDate)}
                      </span>
                    </div>
                    <div>预计工时：{task.estimatedHours}小时</div>
                    {task.actualHours && <div>实际工时：{task.actualHours}小时</div>}
                    <div className="text-xs text-gray-400">版本：V{task.version}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded">
                    <Eye className="w-4 h-4" />
                  </button>
                  {canViewHistory && (
                    <button
                      onClick={() => navigate(`/task/${task.id}/versions`)}
                      className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded"
                      title="版本历史"
                    >
                      <History className="w-4 h-4" />
                    </button>
                  )}
                  {canEditTask && (
                    <button
                      onClick={() => navigate(`/task/${task.id}/edit`)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                      title="编辑任务"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                  {canEditTask && (
                    <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">共 {filteredTasks.length} 条记录</p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50">
              上一页
            </button>
            <button className="px-3 py-1 bg-blue-500 text-white rounded text-sm">1</button>
            <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50">
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskList;
