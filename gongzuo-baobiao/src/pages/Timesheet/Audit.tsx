import { useState } from 'react';
import { Check, X, Search, Filter, Eye, User } from 'lucide-react';
import { mockTimesheets, mockUsers, mockTasks } from '@/mock';
import { formatDateTime, getStatusText, getStatusColor } from '@/utils/format';
import { cn } from '@/lib/utils';

const Audit = () => {
  const [timesheets, setTimesheets] = useState(
    mockTimesheets.filter((t) => t.status === 'submitted')
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filteredTimesheets = timesheets.filter((ts) => {
    const user = mockUsers.find((u) => u.id === ts.userId);
    const task = mockTasks.find((t) => t.id === ts.taskId);
    return (
      user?.realName.includes(searchTerm) ||
      task?.title.includes(searchTerm) ||
      ts.description.includes(searchTerm)
    );
  });

  const getUserName = (userId: number) => {
    const user = mockUsers.find((u) => u.id === userId);
    return user?.realName || '-';
  };

  const getTaskTitle = (taskId: number) => {
    const task = mockTasks.find((t) => t.id === taskId);
    return task?.title || '-';
  };

  const handleApprove = (id: number) => {
    setTimesheets(timesheets.filter((t) => t.id !== id));
  };

  const handleReject = () => {
    if (selectedId && rejectReason) {
      setTimesheets(timesheets.filter((t) => t.id !== selectedId));
      setShowRejectModal(false);
      setSelectedId(null);
      setRejectReason('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">工时审核</h1>
        <p className="text-gray-500 mt-1">审核员工提交的工时记录</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <p className="text-gray-500 text-sm">待审核</p>
          <p className="text-3xl font-bold text-orange-500 mt-1">{filteredTimesheets.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <p className="text-gray-500 text-sm">今日已审核</p>
          <p className="text-3xl font-bold text-green-500 mt-1">12</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <p className="text-gray-500 text-sm">审核通过率</p>
          <p className="text-3xl font-bold text-blue-500 mt-1">92%</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="搜索员工姓名、任务..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="all">全部部门</option>
                <option value="2">技术部</option>
                <option value="3">产品部</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-500 text-sm">
                <th className="px-6 py-4 font-medium">提交人</th>
                <th className="px-6 py-4 font-medium">任务名称</th>
                <th className="px-6 py-4 font-medium">工作日期</th>
                <th className="px-6 py-4 font-medium">工时</th>
                <th className="px-6 py-4 font-medium">工作描述</th>
                <th className="px-6 py-4 font-medium">提交时间</th>
                <th className="px-6 py-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredTimesheets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    暂无待审核的工时记录
                  </td>
                </tr>
              ) : (
                filteredTimesheets.map((ts) => (
                  <tr key={ts.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="font-medium text-gray-800">{getUserName(ts.userId)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{getTaskTitle(ts.taskId)}</td>
                    <td className="px-6 py-4 text-gray-600">{ts.workDate}</td>
                    <td className="px-6 py-4 font-medium text-gray-800">{ts.hours}h</td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{ts.description}</td>
                    <td className="px-6 py-4 text-gray-500 text-sm">{formatDateTime(ts.createdAt)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="查看详情"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleApprove(ts.id)}
                          className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                          title="通过"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedId(ts.id);
                            setShowRejectModal(true);
                          }}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                          title="驳回"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">共 {filteredTimesheets.length} 条待审核记录</p>
        </div>
      </div>

      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">驳回工时</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">驳回原因</label>
              <textarea
                rows={4}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                placeholder="请输入驳回原因..."
              />
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedId(null);
                  setRejectReason('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleReject}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Audit;
