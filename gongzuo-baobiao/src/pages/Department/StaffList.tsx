import { useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Filter,
  Download,
  X,
  Users,
  ArrowRight,
  History,
  CheckSquare,
  Square,
  Building2,
  Calendar,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { mockUsers, mockDepartments, mockTransferRecords } from '@/mock';
import { formatDateTime, getStatusText, getStatusColor } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { User, Department, TransferRecord } from '@/types';

const StaffList = () => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [transferRecords, setTransferRecords] = useState<TransferRecord[]>(mockTransferRecords);
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [historyUserId, setHistoryUserId] = useState<number | null>(null);
  const [transferForm, setTransferForm] = useState({
    targetDepartmentId: 0,
    transferReason: '',
    effectiveDate: new Date().toISOString().split('T')[0],
  });

  const flattenDepartments = (depts: Department[]): Department[] => {
    const result: Department[] = [];
    const walk = (list: Department[], depth: number) => {
      list.forEach((d) => {
        result.push({ ...d, name: ('　'.repeat(depth) + d.name) as any });
        if (d.children) walk(d.children, depth + 1);
      });
    };
    walk(depts, 0);
    return result;
  };

  const getDepartmentName = (deptId: number) => {
    const findDept = (depts: Department[]): string | null => {
      for (const dept of depts) {
        if (dept.id === deptId) return dept.name;
        if (dept.children) {
          const found = findDept(dept.children);
          if (found) return found;
        }
      }
      return null;
    };
    return findDept(mockDepartments) || '-';
  };

  const getDepartmentById = (deptId: number, depts: Department[]): Department | null => {
    for (const d of depts) {
      if (d.id === deptId) return d;
      if (d.children) {
        const found = getDepartmentById(deptId, d.children);
        if (found) return found;
      }
    }
    return null;
  };

  const filteredUsers = users.filter((user) => {
    const matchSearch =
      user.realName.includes(searchTerm) ||
      user.username.includes(searchTerm) ||
      user.phone.includes(searchTerm) ||
      user.employeeId.includes(searchTerm);
    const matchDept = deptFilter === 'all' || user.departmentId === parseInt(deptFilter);
    return matchSearch && matchDept;
  });

  const toggleSelectAll = () => {
    if (selectedUserIds.length === filteredUsers.length) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(filteredUsers.map((u) => u.id));
    }
  };

  const toggleSelectUser = (userId: number) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const openTransferModal = (userId?: number) => {
    if (userId) {
      setSelectedUserIds([userId]);
    }
    setTransferForm({
      targetDepartmentId: 0,
      transferReason: '',
      effectiveDate: new Date().toISOString().split('T')[0],
    });
    setShowTransferModal(true);
  };

  const handleTransfer = () => {
    if (selectedUserIds.length === 0 || !transferForm.targetDepartmentId) return;

    const targetDept = getDepartmentById(transferForm.targetDepartmentId, mockDepartments);
    if (!targetDept) return;

    const newRecords: TransferRecord[] = selectedUserIds.map((userId, index) => {
      const user = users.find((u) => u.id === userId);
      if (!user) return null as unknown as TransferRecord;

      const fromDept = getDepartmentById(user.departmentId, mockDepartments);

      return {
        id: Math.max(...transferRecords.map((r) => r.id), 0) + index + 1,
        userId: user.id,
        userName: user.realName,
        employeeId: user.employeeId,
        fromDepartmentId: user.departmentId,
        fromDepartmentName: fromDept?.name || '未分配',
        toDepartmentId: transferForm.targetDepartmentId,
        toDepartmentName: targetDept.name,
        transferDate: new Date().toISOString().split('T')[0],
        transferReason: transferForm.transferReason || '组织调整',
        operatorId: 1,
        operatorName: '管理员',
        effectiveDate: transferForm.effectiveDate,
        createdAt: formatDateTime(new Date().toISOString()),
      };
    }).filter(Boolean);

    setTransferRecords([...newRecords, ...transferRecords]);

    setUsers((prev) =>
      prev.map((u) =>
        selectedUserIds.includes(u.id)
          ? { ...u, departmentId: transferForm.targetDepartmentId }
          : u
      )
    );

    setShowTransferModal(false);
    setSelectedUserIds([]);
  };

  const openHistoryModal = (userId: number) => {
    setHistoryUserId(userId);
    setShowHistoryModal(true);
  };

  const userTransferHistory = historyUserId
    ? transferRecords.filter((r) => r.userId === historyUserId).sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    : [];

  const allDepartments = flattenDepartments(mockDepartments);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">员工管理</h1>
          <p className="text-gray-500 mt-1">管理企业员工信息、档案和部门调配</p>
        </div>
        <div className="flex items-center gap-3">
          {selectedUserIds.length > 0 && (
            <button
              onClick={() => openTransferModal()}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
            >
              <Users className="w-4 h-4" />
              批量调配 ({selectedUserIds.length})
            </button>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            新增员工
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="搜索姓名、工号..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">全部部门</option>
                {allDepartments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
            <Download className="w-4 h-4" />
            导出
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr className="text-left text-gray-500 text-sm">
                <th className="px-4 py-4 font-medium w-12">
                  <button onClick={toggleSelectAll}>
                    {selectedUserIds.length === filteredUsers.length && filteredUsers.length > 0 ? (
                      <CheckSquare className="w-5 h-5 text-blue-500" />
                    ) : (
                      <Square className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-4 font-medium">员工信息</th>
                <th className="px-4 py-4 font-medium">当前部门</th>
                <th className="px-4 py-4 font-medium">岗位</th>
                <th className="px-4 py-4 font-medium">联系电话</th>
                <th className="px-4 py-4 font-medium">状态</th>
                <th className="px-4 py-4 font-medium">入职时间</th>
                <th className="px-4 py-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <button onClick={() => toggleSelectUser(user.id)}>
                      {selectedUserIds.includes(user.id) ? (
                        <CheckSquare className="w-5 h-5 text-blue-500" />
                      ) : (
                        <Square className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                        {user.realName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{user.realName}</p>
                        <p className="text-sm text-gray-500">工号：{user.employeeId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-blue-50 text-blue-600 rounded text-sm">
                      <Building2 className="w-3.5 h-3.5" />
                      {getDepartmentName(user.departmentId)}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-gray-600">{user.position || '-'}</td>
                  <td className="px-4 py-4 text-gray-600">{user.phone}</td>
                  <td className="px-4 py-4">
                    <span
                      className={cn(
                        'px-2 py-1 rounded-full text-xs',
                        getStatusColor(user.status)
                      )}
                    >
                      {getStatusText(user.status)}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-gray-600 text-sm">
                    {formatDateTime(user.createdAt)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openTransferModal(user.id)}
                        className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded"
                        title="部门调配"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openHistoryModal(user.id)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                        title="调动历史"
                      >
                        <History className="w-4 h-4" />
                      </button>
                      <button
                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                        title="编辑"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            共 {filteredUsers.length} 条记录
            {selectedUserIds.length > 0 && `，已选择 ${selectedUserIds.length} 人`}
          </p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50">
              上一页
            </button>
            <button className="px-3 py-1 bg-blue-500 text-white rounded text-sm">1</button>
            <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50">
              2
            </button>
            <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50">
              下一页
            </button>
          </div>
        </div>
      </div>

      {showTransferModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                {selectedUserIds.length > 1 ? '批量部门调配' : '部门调配'}
              </h3>
              <button
                onClick={() => {
                  setShowTransferModal(false);
                  setSelectedUserIds([]);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedUserIds.length > 0 && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700 font-medium mb-2">
                  已选择 {selectedUserIds.length} 名员工：
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedUserIds.slice(0, 5).map((id) => {
                    const user = users.find((u) => u.id === id);
                    return user ? (
                      <span
                        key={id}
                        className="px-2 py-1 bg-white border border-blue-200 rounded text-xs text-blue-600"
                      >
                        {user.realName}
                      </span>
                    ) : null;
                  })}
                  {selectedUserIds.length > 5 && (
                    <span className="px-2 py-1 text-xs text-gray-500">
                      +{selectedUserIds.length - 5} 人
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  目标部门 <span className="text-red-500">*</span>
                </label>
                <select
                  value={transferForm.targetDepartmentId || ''}
                  onChange={(e) =>
                    setTransferForm({
                      ...transferForm,
                      targetDepartmentId: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择目标部门</option>
                  {allDepartments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    生效日期
                  </span>
                </label>
                <input
                  type="date"
                  value={transferForm.effectiveDate}
                  onChange={(e) =>
                    setTransferForm({ ...transferForm, effectiveDate: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    调动原因
                  </span>
                </label>
                <textarea
                  rows={3}
                  value={transferForm.transferReason}
                  onChange={(e) =>
                    setTransferForm({ ...transferForm, transferReason: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="请输入调动原因（选填）"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-lg">
                <div className="flex items-start gap-2 text-sm text-amber-700">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">数据归属说明</p>
                    <p className="mt-1 text-amber-600">
                      调动生效后，该员工的历史数据将保留在原部门，新产生的数据归属到新部门。
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowTransferModal(false);
                  setSelectedUserIds([]);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleTransfer}
                disabled={!transferForm.targetDepartmentId}
                className={cn(
                  'flex-1 px-4 py-2 rounded-lg text-white',
                  transferForm.targetDepartmentId
                    ? 'bg-blue-500 hover:bg-blue-600'
                    : 'bg-gray-300 cursor-not-allowed'
                )}
              >
                确认调配
              </button>
            </div>
          </div>
        </div>
      )}

      {showHistoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">调动历史记录</h3>
              <button
                onClick={() => {
                  setShowHistoryModal(false);
                  setHistoryUserId(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {userTransferHistory.length > 0 ? (
              <div className="space-y-4">
                {userTransferHistory.map((record, index) => (
                  <div
                    key={record.id}
                    className="relative pl-8 pb-6 border-l-2 border-gray-200 last:border-l-0"
                  >
                    <div className="absolute left-0 top-0 -translate-x-1/2 w-4 h-4 bg-blue-500 rounded-full border-4 border-white" />
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-gray-500">
                          {record.transferDate} 调动
                        </span>
                        <span className="text-xs text-gray-400">
                          操作人：{record.operatorName}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <p className="text-xs text-gray-500 mb-1">原部门</p>
                          <p className="font-medium text-gray-700">
                            {record.fromDepartmentName}
                          </p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-400" />
                        <div className="flex-1">
                          <p className="text-xs text-gray-500 mb-1">新部门</p>
                          <p className="font-medium text-blue-600">
                            {record.toDepartmentName}
                          </p>
                        </div>
                      </div>
                      {record.transferReason && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-sm text-gray-600">
                            <span className="text-gray-500">调动原因：</span>
                            {record.transferReason}
                          </p>
                        </div>
                      )}
                      <div className="mt-2 flex items-center gap-4 text-xs text-gray-400">
                        <span>生效日期：{record.effectiveDate}</span>
                        <span>记录时间：{record.createdAt}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>暂无调动历史记录</p>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowHistoryModal(false);
                  setHistoryUserId(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">新增员工</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">工号</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">部门</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {allDepartments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
                <input
                  type="tel"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffList;
