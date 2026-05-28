import { useMemo, useState } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, User as UserIcon, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { mockTaskVersions, mockUsers, mockProjects, mockTasks } from '@/mock';
import useUserStore from '@/store/useUserStore';
import {
  getTaskTypeText,
  getPriorityText,
  formatDateTime,
} from '@/utils/format';
import { cn } from '@/lib/utils';

const TaskVersionHistory = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useUserStore();
  const [expandedVersions, setExpandedVersions] = useState<number[]>([]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const task = useMemo(() => {
    if (!id) return null;
    return mockTasks.find((t) => t.id === Number(id));
  }, [id]);

  const versions = useMemo(() => {
    if (!id) return [];
    return mockTaskVersions
      .filter((v) => v.taskId === Number(id))
      .sort((a, b) => b.version - a.version);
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

  const toggleVersion = (version: number) => {
    setExpandedVersions((prev) =>
      prev.includes(version)
        ? prev.filter((v) => v !== version)
        : [...prev, version]
    );
  };

  const getUserName = (userId: number) => {
    const u = mockUsers.find((u) => u.id === userId);
    return u?.realName || '未知用户';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(`/task/${task.id}/edit`)}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">版本历史</h1>
          <p className="text-gray-500 mt-1">
            {task.title}（当前版本：V{task.version}）
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-gray-800">版本记录</h2>
            <span className="text-sm text-gray-500">共 {versions.length} 个版本</span>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {versions.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              暂无版本记录
            </div>
          ) : (
            versions.map((version) => (
              <div
                key={version.id}
                className={cn(
                  'p-4 hover:bg-gray-50 transition-colors',
                  version.version === task.version && 'bg-blue-50'
                )}
              >
                <div
                  className="flex items-start justify-between cursor-pointer"
                  onClick={() => toggleVersion(version.version)}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium',
                        version.version === task.version
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-200 text-gray-600'
                      )}
                    >
                      V{version.version}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-800">
                          {version.changeDescription}
                        </span>
                        {version.version === task.version && (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-xs rounded-full">
                            当前版本
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <UserIcon className="w-3.5 h-3.5" />
                          <span>{getUserName(version.changedBy)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{formatDateTime(version.changedAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button className="p-1 text-gray-400 hover:text-gray-600">
                    {expandedVersions.includes(version.version) ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </button>
                </div>

                {expandedVersions.includes(version.version) && (
                  <div className="mt-4 ml-14 space-y-4">
                    {Object.keys(version.changes).length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-3">变更详情</h4>
                        <div className="space-y-2">
                          {Object.entries(version.changes).map(
                            ([field, { old, new: newVal }]) => (
                              <div
                                key={field}
                                className="flex items-start gap-2 text-sm"
                              >
                                <span className="text-gray-600 font-medium min-w-24">
                                  {getFieldLabel(field)}：
                                </span>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-red-500 line-through">
                                    {getDisplayValue(field, old)}
                                  </span>
                                  <span className="text-gray-400">→</span>
                                  <span className="text-green-600">
                                    {getDisplayValue(field, newVal)}
                                  </span>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                      <div className="p-2 bg-gray-50 rounded">
                        <span className="text-gray-500">任务名称：</span>
                        <span className="text-gray-800">{version.title}</span>
                      </div>
                      <div className="p-2 bg-gray-50 rounded">
                        <span className="text-gray-500">任务类型：</span>
                        <span className="text-gray-800">
                          {getTaskTypeText(version.taskType)}
                        </span>
                      </div>
                      <div className="p-2 bg-gray-50 rounded">
                        <span className="text-gray-500">优先级：</span>
                        <span className="text-gray-800">
                          {getPriorityText(version.priority)}
                        </span>
                      </div>
                      <div className="p-2 bg-gray-50 rounded">
                        <span className="text-gray-500">负责人：</span>
                        <span className="text-gray-800">
                          {getUserName(version.assigneeId)}
                        </span>
                      </div>
                      <div className="p-2 bg-gray-50 rounded">
                        <span className="text-gray-500">所属项目：</span>
                        <span className="text-gray-800">
                          {getDisplayValue('projectId', version.projectId)}
                        </span>
                      </div>
                      <div className="p-2 bg-gray-50 rounded">
                        <span className="text-gray-500">预计工时：</span>
                        <span className="text-gray-800">{version.estimatedHours} 小时</span>
                      </div>
                    </div>

                    {version.description && (
                      <div className="text-sm">
                        <span className="text-gray-500">任务描述：</span>
                        <p className="mt-1 text-gray-700 bg-gray-50 p-3 rounded">
                          {version.description}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskVersionHistory;
