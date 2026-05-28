import { useState, useMemo } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Trash2,
  RotateCcw,
  Search,
  Filter,
  AlertTriangle,
  Clock,
  FolderKanban,
  User as UserIcon,
  Calendar,
  ShieldAlert,
  Eye,
  X,
} from 'lucide-react';
import { mockTaskDeleteRecords, mockUsers, mockProjects } from '@/mock';
import { TaskDeleteRecord } from '@/types';
import { formatDate, formatDateTime, getStatusText, getPriorityText, getPriorityColor, getTaskTypeText, getTaskTypeColor, getStatusColor } from '@/utils/format';
import { cn } from '@/lib/utils';
import useUserStore from '@/store/useUserStore';
import dayjs from 'dayjs';

const TaskRecycleBin = () => {
  const navigate = useNavigate();
  const { user, hasPermission } = useUserStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRecord, setSelectedRecord] = useState<TaskDeleteRecord | null>(null);
  const [showDestroyConfirm, setShowDestroyConfirm] = useState<TaskDeleteRecord | null>(null);
  const [showRecoverConfirm, setShowRecoverConfirm] = useState<TaskDeleteRecord | null>(null);

  const canManageTask = hasPermission('task:manage');

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!canManageTask) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <ShieldAlert className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-800 mb-2">无权限访问</h2>
          <p className="text-gray-500">仅管理员可查看任务回收站</p>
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

  const getRemainingDays = (recoverBefore: string) => {
    const now = dayjs();
    const deadline = dayjs(recoverBefore);
    const diff = deadline.diff(now, 'day');
    return Math.max(0, diff);
  };

  const getRemainingHours = (recoverBefore: string) => {
    const now = dayjs();
    const deadline = dayjs(recoverBefore);
    const diff = deadline.diff(now, 'hour');
    return Math.max(0, diff);
  };

  const getTimeRemainingText = (recoverBefore: string) => {
    const hours = getRemainingHours(recoverBefore);
    if (hours <= 0) return '已过期';
    if (hours < 24) return `剩余 ${hours} 小时`;
    const days = Math.floor(hours / 24);
    const remainHours = hours % 24;
    return remainHours > 0 ? `剩余 ${days} 天 ${remainHours} 小时` : `剩余 ${days} 天`;
  };

  const getDeleteRecordStatusText = (status: TaskDeleteRecord['status']) => {
    const map: Record<string, string> = {
      in_recycle_bin: '回收站中',
      recovered: '已恢复',
      destroyed: '已销毁',
    };
    return map[status] || status;
  };

  const getDeleteRecordStatusColor = (status: TaskDeleteRecord['status']) => {
    const map: Record<string, string> = {
      in_recycle_bin: 'text-orange-600 bg-orange-50',
      recovered: 'text-green-600 bg-green-50',
      destroyed: 'text-red-600 bg-red-50',
    };
    return map[status] || 'text-gray-600 bg-gray-50';
  };

  const getUserName = (userId: number) => {
    const u = mockUsers.find((user) => user.id === userId);
    return u?.realName || '未知';
  };

  const getProjectName = (id: number) => {
    const project = mockProjects.find((p) => p.id === id);
    return project?.name || '-';
  };

  const handleRecover = (record: TaskDeleteRecord) => {
    const idx = mockTaskDeleteRecords.findIndex((r) => r.id === record.id);
    if (idx !== -1) {
      mockTaskDeleteRecords[idx] = {
        ...mockTaskDeleteRecords[idx],
        status: 'recovered',
        recoveredBy: user!.id,
        recoveredAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      };
    }
    setShowRecoverConfirm(null);
  };

  const handleDestroy = (record: TaskDeleteRecord) => {
    const idx = mockTaskDeleteRecords.findIndex((r) => r.id === record.id);
    if (idx !== -1) {
      mockTaskDeleteRecords[idx] = {
        ...mockTaskDeleteRecords[idx],
        status: 'destroyed',
        permanentlyDestroyedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      };
    }
    setShowDestroyConfirm(null);
  };

  const filteredRecords = mockTaskDeleteRecords.filter((record) => {
    const matchSearch =
      record.taskTitle.includes(searchTerm) ||
      record.deleteReason.includes(searchTerm);
    const matchStatus = statusFilter === 'all' || record.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const recycleBinCount = mockTaskDeleteRecords.filter((r) => r.status === 'in_recycle_bin').length;
  const recoveredCount = mockTaskDeleteRecords.filter((r) => r.status === 'recovered').length;
  const destroyedCount = mockTaskDeleteRecords.filter((r) => r.status === 'destroyed').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/task/list')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">任务回收站</h1>
            <p className="text-gray-500 mt-1">管理已删除的任务，7天内可恢复</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">回收站中</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">{recycleBinCount}</p>
            </div>
            <Trash2 className="w-8 h-8 text-orange-300" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">已恢复</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{recoveredCount}</p>
            </div>
            <RotateCcw className="w-8 h-8 text-green-300" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">已销毁</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{destroyedCount}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-300" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="搜索任务名称或删除原因..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-72"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">全部状态</option>
                <option value="in_recycle_bin">回收站中</option>
                <option value="recovered">已恢复</option>
                <option value="destroyed">已销毁</option>
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {filteredRecords.length === 0 ? (
            <div className="p-12 text-center">
              <Trash2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无删除记录</p>
            </div>
          ) : (
            filteredRecords.map((record) => (
              <div key={record.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="font-medium text-gray-800 text-lg">
                        {record.taskTitle}
                      </h3>
                      <span className={cn('px-2 py-0.5 rounded-full text-xs', getDeleteRecordStatusColor(record.status))}>
                        {getDeleteRecordStatusText(record.status)}
                      </span>
                      <span className={cn('px-2 py-0.5 rounded-full text-xs', getTaskTypeColor(record.taskData.taskType))}>
                        {getTaskTypeText(record.taskData.taskType)}
                      </span>
                      <span className={cn('px-2 py-0.5 rounded-full text-xs', getPriorityColor(record.taskData.priority))}>
                        {getPriorityText(record.taskData.priority)}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm mb-3">{record.taskData.description}</p>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <UserIcon className="w-4 h-4" />
                        <span>删除人：{getUserName(record.deletedBy)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>删除时间：{formatDateTime(record.deletedAt)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4" />
                        <span>删除原因：{record.deleteReason}</span>
                      </div>
                      {record.status === 'in_recycle_bin' && (
                        <div className={cn(
                          'flex items-center gap-1 font-medium',
                          getRemainingDays(record.recoverBefore) <= 1 ? 'text-red-600' : 'text-orange-600'
                        )}>
                          <Clock className="w-4 h-4" />
                          <span>{getTimeRemainingText(record.recoverBefore)}</span>
                        </div>
                      )}
                      {record.status === 'recovered' && record.recoveredAt && (
                        <div className="flex items-center gap-1 text-green-600">
                          <RotateCcw className="w-4 h-4" />
                          <span>恢复时间：{formatDateTime(record.recoveredAt)}</span>
                        </div>
                      )}
                      {record.status === 'destroyed' && record.permanentlyDestroyedAt && (
                        <div className="flex items-center gap-1 text-red-600">
                          <AlertTriangle className="w-4 h-4" />
                          <span>销毁时间：{formatDateTime(record.permanentlyDestroyedAt)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-4">
                    <button
                      onClick={() => setSelectedRecord(record)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                      title="查看详情"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {record.status === 'in_recycle_bin' && (
                      <>
                        <button
                          onClick={() => setShowRecoverConfirm(record)}
                          className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                          title="恢复任务"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setShowDestroyConfirm(record)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                          title="永久销毁"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">共 {filteredRecords.length} 条记录</p>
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

      {selectedRecord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">任务删除详情</h3>
              <button
                onClick={() => setSelectedRecord(null)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">任务名称</label>
                  <p className="font-medium text-gray-800">{selectedRecord.taskTitle}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">当前状态</label>
                  <p>
                    <span className={cn('px-2 py-0.5 rounded-full text-xs', getDeleteRecordStatusColor(selectedRecord.status))}>
                      {getDeleteRecordStatusText(selectedRecord.status)}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">原任务状态</label>
                  <p>
                    <span className={cn('px-2 py-0.5 rounded-full text-xs', getStatusColor(selectedRecord.taskData.status))}>
                      {getStatusText(selectedRecord.taskData.status)}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">任务类型</label>
                  <p className="text-gray-800">{getTaskTypeText(selectedRecord.taskData.taskType)}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">所属项目</label>
                  <p className="text-gray-800">{getProjectName(selectedRecord.taskData.projectId)}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">优先级</label>
                  <p>
                    <span className={cn('px-2 py-0.5 rounded-full text-xs', getPriorityColor(selectedRecord.taskData.priority))}>
                      {getPriorityText(selectedRecord.taskData.priority)}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">任务日期</label>
                  <p className="text-gray-800">{formatDate(selectedRecord.taskData.startDate)} ~ {formatDate(selectedRecord.taskData.endDate)}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">预计工时</label>
                  <p className="text-gray-800">{selectedRecord.taskData.estimatedHours}小时</p>
                </div>
              </div>
              <div>
                <label className="text-sm text-gray-500">任务描述</label>
                <p className="text-gray-800 text-sm">{selectedRecord.taskData.description}</p>
              </div>
              <hr className="border-gray-200" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">删除人</label>
                  <p className="text-gray-800">{getUserName(selectedRecord.deletedBy)}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-500">删除时间</label>
                  <p className="text-gray-800">{formatDateTime(selectedRecord.deletedAt)}</p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm text-gray-500">删除原因</label>
                  <p className="text-gray-800">{selectedRecord.deleteReason}</p>
                </div>
                {selectedRecord.status === 'in_recycle_bin' && (
                  <div className="col-span-2">
                    <label className="text-sm text-gray-500">恢复截止时间</label>
                    <p className={cn(
                      'font-medium',
                      getRemainingDays(selectedRecord.recoverBefore) <= 1 ? 'text-red-600' : 'text-orange-600'
                    )}>
                      {formatDateTime(selectedRecord.recoverBefore)}（{getTimeRemainingText(selectedRecord.recoverBefore)}）
                    </p>
                  </div>
                )}
                {selectedRecord.recoveredAt && (
                  <>
                    <div>
                      <label className="text-sm text-gray-500">恢复人</label>
                      <p className="text-green-600">{selectedRecord.recoveredBy ? getUserName(selectedRecord.recoveredBy) : '-'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-500">恢复时间</label>
                      <p className="text-green-600">{formatDateTime(selectedRecord.recoveredAt)}</p>
                    </div>
                  </>
                )}
                {selectedRecord.permanentlyDestroyedAt && (
                  <div className="col-span-2">
                    <label className="text-sm text-gray-500">永久销毁时间</label>
                    <p className="text-red-600">{formatDateTime(selectedRecord.permanentlyDestroyedAt)}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              {selectedRecord.status === 'in_recycle_bin' && (
                <>
                  <button
                    onClick={() => {
                      setShowRecoverConfirm(selectedRecord);
                      setSelectedRecord(null);
                    }}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    恢复任务
                  </button>
                  <button
                    onClick={() => {
                      setShowDestroyConfirm(selectedRecord);
                      setSelectedRecord(null);
                    }}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    永久销毁
                  </button>
                </>
              )}
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {showRecoverConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-green-100 rounded-full">
                  <RotateCcw className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">确认恢复任务</h3>
              </div>
              <p className="text-gray-600 mb-2">
                确定要恢复任务「{showRecoverConfirm.taskTitle}」吗？
              </p>
              <p className="text-sm text-gray-500">
                恢复后，任务将重新出现在任务列表中，原任务状态和数据将被保留。
              </p>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowRecoverConfirm(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => handleRecover(showRecoverConfirm)}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                确认恢复
              </button>
            </div>
          </div>
        </div>
      )}

      {showDestroyConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-full">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">永久销毁任务</h3>
              </div>
              <p className="text-gray-600 mb-2">
                确定要永久销毁任务「{showDestroyConfirm.taskTitle}」吗？
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-3">
                <p className="text-sm text-red-700 font-medium">⚠️ 警告：此操作不可逆！</p>
                <p className="text-sm text-red-600 mt-1">
                  永久销毁后，任务数据将无法恢复，所有相关信息将被彻底删除。
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowDestroyConfirm(null)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => handleDestroy(showDestroyConfirm)}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                确认永久销毁
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskRecycleBin;
