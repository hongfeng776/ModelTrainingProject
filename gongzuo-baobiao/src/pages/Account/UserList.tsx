import { useState, useRef } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  MoreHorizontal,
  Filter,
  Download,
  Upload,
  X,
  Eye,
  EyeOff,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Copy,
  Key,
  UserX,
  UserCheck,
  Settings,
  ShieldCheck,
  Save,
  ChevronDown,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { mockUsers, mockDepartments, mockRoles, permissionGroups } from '@/mock';
import { formatDateTime, getStatusText, getStatusColor } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { User, CustomPermissions } from '@/types';
import * as XLSX from 'xlsx';

const UserList = () => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [showActionMenu, setShowActionMenu] = useState<number | null>(null);
  const [importData, setImportData] = useState<Array<Record<string, unknown>>>([]);
  const [importPreview, setImportPreview] = useState<{
    successCount: number;
    failedCount: number;
    failedItems: { row: number; reason: string }[];
  } | null>(null);
  const [newUser, setNewUser] = useState({
    username: '',
    realName: '',
    email: '',
    phone: '',
    employeeId: '',
    departmentId: 2,
    roleId: 3,
    position: '',
  });
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({
    username: '',
    realName: '',
    email: '',
    phone: '',
    employeeId: '',
    departmentId: 2,
    roleId: 3,
    position: '',
    status: 'active' as 'active' | 'inactive' | 'resigned',
  });
  const [resetPasswordUser, setResetPasswordUser] = useState<User | null>(null);
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [createdUser, setCreatedUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [duplicateError, setDuplicateError] = useState('');
  const [editError, setEditError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPermModal, setShowPermModal] = useState(false);
  const [permUser, setPermUser] = useState<User | null>(null);
  const [permAdded, setPermAdded] = useState<string[]>([]);
  const [permRemoved, setPermRemoved] = useState<string[]>([]);
  const [permExpandedGroups, setPermExpandedGroups] = useState<string[]>(
    permissionGroups.map((g) => g.name)
  );
  const [permToast, setPermToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const filteredUsers = users.filter((user) => {
    const matchSearch =
      user.realName.includes(searchTerm) ||
      user.username.includes(searchTerm) ||
      user.employeeId.includes(searchTerm) ||
      user.email.includes(searchTerm);
    const matchStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const getDepartmentName = (deptId: number) => {
    const findDept = (depts: typeof mockDepartments): string | null => {
      for (const dept of depts) {
        if (dept.id === deptId) return dept.name;
        if (dept.children) {
          const found = findDept(dept.children as typeof mockDepartments);
          if (found) return found;
        }
      }
      return null;
    };
    return findDept(mockDepartments) || '-';
  };

  const getRoleName = (roleId: number) => {
    const role = mockRoles.find((r) => r.id === roleId);
    return role?.name || '-';
  };

  const getAllDepartments = () => {
    const depts: { id: number; name: string }[] = [];
    const flatten = (list: typeof mockDepartments) => {
      list.forEach((dept) => {
        depts.push({ id: dept.id, name: dept.name });
        if (dept.children) flatten(dept.children as typeof mockDepartments);
      });
    };
    flatten(mockDepartments);
    return depts;
  };

  const checkDuplicate = (username: string, employeeId: string, excludeId?: number) => {
    const existing = users.find(
      (u) => (u.username === username || u.employeeId === employeeId) && (!excludeId || u.id !== excludeId)
    );
    if (existing) {
      if (existing.username === username) {
        return `用户名 "${username}" 已存在`;
      }
      if (existing.employeeId === employeeId) {
        return `工号 "${employeeId}" 已存在`;
      }
    }
    return '';
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let password = '';
    for (let i = 0; i < 8; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password + 'A1!';
  };

  const handleAddUser = () => {
    if (!newUser.username || !newUser.realName || !newUser.employeeId) {
      setDuplicateError('请填写必填字段');
      return;
    }

    const error = checkDuplicate(newUser.username, newUser.employeeId);
    if (error) {
      setDuplicateError(error);
      return;
    }

    const initialPassword = generatePassword();
    const user: User = {
      id: Math.max(...users.map((u) => u.id)) + 1,
      ...newUser,
      status: 'active',
      initialPassword,
      createdAt: formatDateTime(new Date().toISOString()),
    };

    setUsers([...users, user]);
    setCreatedUser(user);
    setShowAddModal(false);
    setShowPasswordModal(true);
    setDuplicateError('');
    setNewUser({
      username: '',
      realName: '',
      email: '',
      phone: '',
      employeeId: '',
      departmentId: 2,
      roleId: 3,
      position: '',
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as Array<Record<string, unknown>>;
      setImportData(jsonData);

      const failedItems: { row: number; reason: string }[] = [];
      const seenUsernames = new Set<string>();
      const seenEmployeeIds = new Set<string>();

      jsonData.forEach((row, index) => {
        const r = row as Record<string, string>;
        const username = String(r['用户名'] || r['username'] || '');
        const realName = String(r['姓名'] || r['realName'] || '');
        const employeeId = String(r['工号'] || r['employeeId'] || '');
        const departmentId = r['部门ID'] || r['departmentId'];
        const roleId = r['角色ID'] || r['roleId'];

        if (!username || !realName || !employeeId || !departmentId || !roleId) {
          failedItems.push({ row: index + 2, reason: '缺少必填字段' });
          return;
        }

        if (seenUsernames.has(username)) {
          failedItems.push({ row: index + 2, reason: `导入列表中重复用户名: ${username}` });
          return;
        }
        if (seenEmployeeIds.has(employeeId)) {
          failedItems.push({ row: index + 2, reason: `导入列表中重复工号: ${employeeId}` });
          return;
        }

        const error = checkDuplicate(username, employeeId);
        if (error) {
          failedItems.push({ row: index + 2, reason: error });
          return;
        }

        seenUsernames.add(username);
        seenEmployeeIds.add(employeeId);
      });

      setImportPreview({
        successCount: jsonData.length - failedItems.length,
        failedCount: failedItems.length,
        failedItems,
      });
    };
    reader.readAsArrayBuffer(file);
  };

  const handleBatchImport = () => {
    if (importPreview?.failedCount && importPreview.failedCount > 0) {
      const confirmed = window.confirm(
        `检测到 ${importPreview.failedCount} 条失败数据，是否只导入成功的 ${importPreview.successCount} 条？`
      );
      if (!confirmed) return;
    }

    const newUsers: User[] = [];
    const seenUsernames = new Set<string>();
    const seenEmployeeIds = new Set<string>();
    let maxId = Math.max(...users.map((u) => u.id));

    importData.forEach((row) => {
      const r = row as Record<string, string>;
      const username = String(r['用户名'] || r['username'] || '');
      const realName = String(r['姓名'] || r['realName'] || '');
      const email = String(r['邮箱'] || r['email'] || '');
      const phone = String(r['手机号'] || r['phone'] || '');
      const employeeId = String(r['工号'] || r['employeeId'] || '');
      const departmentId = Number(r['部门ID'] || r['departmentId'] || 2);
      const roleId = Number(r['角色ID'] || r['roleId'] || 3);
      const position = String(r['岗位'] || r['position'] || '');

      if (!username || !realName || !employeeId) return;
      if (seenUsernames.has(username) || seenEmployeeIds.has(employeeId)) return;
      if (checkDuplicate(username, employeeId)) return;

      seenUsernames.add(username);
      seenEmployeeIds.add(employeeId);

      newUsers.push({
        id: ++maxId,
        username,
        realName,
        email,
        phone,
        employeeId,
        departmentId,
        roleId,
        position,
        status: 'active',
        initialPassword: generatePassword(),
        createdAt: formatDateTime(new Date().toISOString()),
      });
    });

    setUsers([...users, ...newUsers]);
    setShowImportModal(false);
    setImportData([]);
    setImportPreview(null);

    if (newUsers.length > 0) {
      const passwordList = newUsers.map((u) => ({
        用户名: u.username,
        姓名: u.realName,
        工号: u.employeeId,
        初始密码: u.initialPassword,
      }));
      const ws = XLSX.utils.json_to_sheet(passwordList);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, '初始密码');
      XLSX.writeFile(wb, '批量导入账号初始密码.xlsx');
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        用户名: 'zhangsan',
        姓名: '张三',
        邮箱: 'zhangsan@example.com',
        手机号: '13800138000',
        工号: 'EMP0001',
        部门ID: 2,
        角色ID: 3,
        岗位: '前端开发工程师',
      },
    ];
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '模板');
    XLSX.writeFile(wb, '账号导入模板.xlsx');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditForm({
      username: user.username,
      realName: user.realName,
      email: user.email,
      phone: user.phone,
      employeeId: user.employeeId,
      departmentId: user.departmentId,
      roleId: user.roleId,
      position: user.position,
      status: user.status,
    });
    setEditError('');
    setShowEditModal(true);
    setShowActionMenu(null);
  };

  const handleSaveEdit = () => {
    if (!editingUser) return;

    const error = checkDuplicate(editForm.username, editForm.employeeId, editingUser.id);
    if (error) {
      setEditError(error);
      return;
    }

    const updatedUsers = users.map((u) =>
      u.id === editingUser.id ? { ...u, ...editForm } : u
    );
    setUsers(updatedUsers);
    setShowEditModal(false);
    setEditingUser(null);
  };

  const handleToggleStatus = async (user: User, newStatus: 'active' | 'inactive') => {
    const confirmed = window.confirm(
      newStatus === 'inactive'
        ? `确定要冻结账号 "${user.username}" 吗？冻结后该用户将无法登录。`
        : `确定要启用账号 "${user.username}" 吗？`
    );
    if (!confirmed) return;

    try {
      const response = await fetch(`/api/auth/users/${user.id}/toggle-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();
      if (data.success) {
        const updatedUsers = users.map((u) =>
          u.id === user.id ? { ...u, status: newStatus } : u
        );
        setUsers(updatedUsers);
      }
    } catch {
      const updatedUsers = users.map((u) =>
        u.id === user.id ? { ...u, status: newStatus } : u
      );
      setUsers(updatedUsers);
    }

    setShowActionMenu(null);
  };

  const handleResetPassword = async (user: User) => {
    setResetPasswordUser(user);
    setShowActionMenu(null);

    try {
      const response = await fetch(`/api/auth/users/${user.id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();
      if (data.success) {
        setResetNewPassword(data.data.newPassword);
      } else {
        const newPwd = generatePassword();
        setResetNewPassword(newPwd);
        const updatedUsers = users.map((u) =>
          u.id === user.id ? { ...u, initialPassword: newPwd } : u
        );
        setUsers(updatedUsers);
      }
    } catch {
      const newPwd = generatePassword();
      setResetNewPassword(newPwd);
      const updatedUsers = users.map((u) =>
        u.id === user.id ? { ...u, initialPassword: newPwd } : u
      );
      setUsers(updatedUsers);
    }

    setShowResetPasswordModal(true);
  };

  const getUserEffectivePermissions = (user: User): string[] => {
    const role = mockRoles.find((r) => r.id === user.roleId);
    if (!role) return [];
    if (role.permissions.includes('*')) {
      return permissionGroups.flatMap((g) => g.permissions.map((p) => p.key));
    }
    const base = [...role.permissions];
    const custom = user.customPermissions || { added: [], removed: [] };
    const effective = base.filter((p) => !custom.removed.includes(p));
    custom.added.forEach((p) => {
      if (!effective.includes(p)) effective.push(p);
    });
    return effective;
  };

  const getUserPermLabel = (user: User): string => {
    const custom = user.customPermissions;
    if (!custom || (custom.added.length === 0 && custom.removed.length === 0)) return '';
    const parts: string[] = [];
    if (custom.added.length > 0) parts.push(`+${custom.added.length}`);
    if (custom.removed.length > 0) parts.push(`-${custom.removed.length}`);
    return parts.join(' ');
  };

  const openPermModal = (user: User) => {
    setPermUser(user);
    const custom = user.customPermissions || { added: [], removed: [] };
    setPermAdded([...custom.added]);
    setPermRemoved([...custom.removed]);
    setPermExpandedGroups(permissionGroups.map((g) => g.name));
    setShowPermModal(true);
    setShowActionMenu(null);
  };

  const handlePermToggle = (permKey: string) => {
    const role = mockRoles.find((r) => r.id === permUser?.roleId);
    const hasRolePerm = role?.permissions.includes('*') || role?.permissions.includes(permKey);

    if (permRemoved.includes(permKey)) {
      setPermRemoved(permRemoved.filter((p) => p !== permKey));
      return;
    }
    if (permAdded.includes(permKey)) {
      setPermAdded(permAdded.filter((p) => p !== permKey));
      return;
    }

    if (hasRolePerm) {
      setPermRemoved([...permRemoved, permKey]);
    } else {
      setPermAdded([...permAdded, permKey]);
    }
  };

  const resetPermToRole = () => {
    setPermAdded([]);
    setPermRemoved([]);
  };

  const handleSavePermissions = () => {
    if (!permUser) return;
    const custom: CustomPermissions = {
      added: permAdded,
      removed: permRemoved,
    };
    const updatedUsers = users.map((u) =>
      u.id === permUser.id ? { ...u, customPermissions: custom } : u
    );
    setUsers(updatedUsers);
    setShowPermModal(false);
    setPermUser(null);
    setPermToast({ message: '权限配置已保存', type: 'success' });
    setTimeout(() => setPermToast(null), 3000);
  };

  const getPermState = (permKey: string, user: User): 'has' | 'added' | 'removed' | 'none' => {
    const role = mockRoles.find((r) => r.id === user.roleId);
    const hasRolePerm = role?.permissions.includes('*') || role?.permissions.includes(permKey);
    const custom = user.customPermissions || { added: [], removed: [] };

    if (custom.removed.includes(permKey)) return 'removed';
    if (custom.added.includes(permKey)) return 'added';
    if (hasRolePerm) return 'has';
    return 'none';
  };

  const getEditingPermState = (permKey: string): 'has' | 'added' | 'removed' | 'none' => {
    if (!permUser) return 'none';
    const role = mockRoles.find((r) => r.id === permUser.roleId);
    const hasRolePerm = role?.permissions.includes('*') || role?.permissions.includes(permKey);

    if (permRemoved.includes(permKey)) return 'removed';
    if (permAdded.includes(permKey)) return 'added';
    if (hasRolePerm) return 'has';
    return 'none';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">用户列表</h1>
          <p className="text-gray-500 mt-1">管理系统用户账号和权限</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Upload className="w-4 h-4" />
            批量导入
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            新增用户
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
                placeholder="搜索用户名、姓名、工号..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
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
                <option value="active">启用</option>
                <option value="inactive">禁用</option>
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
                <th className="px-6 py-4 font-medium">用户信息</th>
                <th className="px-6 py-4 font-medium">工号</th>
                <th className="px-6 py-4 font-medium">岗位</th>
                <th className="px-6 py-4 font-medium">部门</th>
                <th className="px-6 py-4 font-medium">角色</th>
                <th className="px-6 py-4 font-medium">状态</th>
                <th className="px-6 py-4 font-medium">创建时间</th>
                <th className="px-6 py-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-medium overflow-hidden">
                        {user.avatar ? (
                          <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
                        ) : (
                          user.realName.charAt(0)
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{user.realName}</p>
                        <p className="text-sm text-gray-500">{user.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">{user.employeeId}</td>
                  <td className="px-6 py-4 text-gray-600 text-sm">{user.position || '-'}</td>
                  <td className="px-6 py-4 text-gray-600 text-sm">{getDepartmentName(user.departmentId)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs">
                        {getRoleName(user.roleId)}
                      </span>
                      {getUserPermLabel(user) && (
                        <span className="px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded text-xs font-medium" title="自定义权限微调">
                          {getUserPermLabel(user)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={cn(
                        'px-2 py-1 rounded-full text-xs',
                        getStatusColor(user.status)
                      )}
                    >
                      {getStatusText(user.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">
                    {formatDateTime(user.createdAt)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditUser(user)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                        title="编辑"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <div className="relative">
                        <button
                          onClick={() => setShowActionMenu(showActionMenu === user.id ? null : user.id)}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                          title="更多操作"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        {showActionMenu === user.id && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={() => setShowActionMenu(null)}
                            />
                            <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                              <button
                                onClick={() => openPermModal(user)}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                <ShieldCheck className="w-4 h-4" />
                                权限配置
                              </button>
                              <button
                                onClick={() => handleResetPassword(user)}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                <Key className="w-4 h-4" />
                                重置密码
                              </button>
                              {user.status === 'active' ? (
                                <button
                                  onClick={() => handleToggleStatus(user, 'inactive')}
                                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                >
                                  <UserX className="w-4 h-4" />
                                  冻结账号
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleToggleStatus(user, 'active')}
                                  className="w-full px-4 py-2 text-left text-sm text-green-600 hover:bg-green-50 flex items-center gap-2"
                                >
                                  <UserCheck className="w-4 h-4" />
                                  启用账号
                                </button>
                              )}
                              <div className="border-t border-gray-100 my-1" />
                              <button
                                onClick={() => {
                                  if (confirm(`确定要删除用户 "${user.username}" 吗？`)) {
                                    setUsers(users.filter((u) => u.id !== user.id));
                                  }
                                  setShowActionMenu(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                删除
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">共 {filteredUsers.length} 条记录</p>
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

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">新增用户</h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setDuplicateError('');
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    用户名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newUser.username}
                    onChange={(e) => {
                      setNewUser({ ...newUser, username: e.target.value });
                      setDuplicateError('');
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入用户名"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    姓名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newUser.realName}
                    onChange={(e) => setNewUser({ ...newUser, realName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入姓名"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    工号 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newUser.employeeId}
                    onChange={(e) => {
                      setNewUser({ ...newUser, employeeId: e.target.value });
                      setDuplicateError('');
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入工号"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">岗位</label>
                  <input
                    type="text"
                    value={newUser.position}
                    onChange={(e) => setNewUser({ ...newUser, position: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入岗位"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入邮箱"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
                  <input
                    type="tel"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入手机号"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    部门 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newUser.departmentId}
                    onChange={(e) => setNewUser({ ...newUser, departmentId: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {getAllDepartments().map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    角色 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newUser.roleId}
                    onChange={(e) => setNewUser({ ...newUser, roleId: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {mockRoles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {duplicateError && (
                <div className="flex items-center gap-2 text-red-500 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {duplicateError}
                </div>
              )}
              <p className="text-sm text-gray-500">
                系统将自动生成初始密码，创建成功后请告知用户
              </p>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setDuplicateError('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleAddUser}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                创建账号
              </button>
            </div>
          </div>
        </div>
      )}

      {showPasswordModal && createdUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">账号创建成功</h3>
              <p className="text-gray-500 text-sm mt-1">请将以下账号信息告知用户</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">用户名</span>
                <span className="font-medium">{createdUser.username}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">姓名</span>
                <span className="font-medium">{createdUser.realName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">工号</span>
                <span className="font-medium">{createdUser.employeeId}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">初始密码</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium font-mono">
                    {showPassword ? createdUser.initialPassword : '••••••••'}
                  </span>
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(createdUser.initialPassword)}
                    className="text-gray-400 hover:text-blue-500"
                    title="复制密码"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                setShowPasswordModal(false);
                setCreatedUser(null);
              }}
              className="w-full mt-6 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              我知道了
            </button>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">批量导入账号</h3>
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportData([]);
                  setImportPreview(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={downloadTemplate}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  下载导入模板
                </button>
              </div>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">点击上传或拖拽文件到此处</p>
                <p className="text-gray-400 text-sm mt-1">支持 .xlsx, .xls 格式</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
              {importPreview && (
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-6 mb-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-gray-600">成功：{importPreview.successCount} 条</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      <span className="text-gray-600">失败：{importPreview.failedCount} 条</span>
                    </div>
                  </div>
                  {importPreview.failedItems.length > 0 && (
                    <div className="bg-red-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                      <p className="text-red-600 text-sm font-medium mb-2">失败明细：</p>
                      {importPreview.failedItems.map((item, index) => (
                        <p key={index} className="text-red-500 text-sm">
                          第 {item.row} 行：{item.reason}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {importData.length > 0 && (
                <div className="border rounded-lg overflow-hidden">
                  <div className="max-h-60 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium text-gray-600">用户名</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-600">姓名</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-600">工号</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-600">部门</th>
                          <th className="px-3 py-2 text-left font-medium text-gray-600">角色</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importData.slice(0, 10).map((row, index) => {
                          const r = row as Record<string, string>;
                          return (
                            <tr key={index} className="border-t border-gray-100">
                              <td className="px-3 py-2">{r['用户名'] || r['username']}</td>
                              <td className="px-3 py-2">{r['姓名'] || r['realName']}</td>
                              <td className="px-3 py-2">{r['工号'] || r['employeeId']}</td>
                              <td className="px-3 py-2">{getDepartmentName(Number(r['部门ID'] || r['departmentId']))}</td>
                              <td className="px-3 py-2">{getRoleName(Number(r['角色ID'] || r['roleId']))}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {importData.length > 10 && (
                    <p className="text-center text-gray-400 text-sm py-2 border-t">
                      共 {importData.length} 条数据，仅显示前 10 条
                    </p>
                  )}
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportData([]);
                  setImportPreview(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleBatchImport}
                disabled={importData.length === 0}
                className={cn(
                  'flex-1 px-4 py-2 rounded-lg text-white',
                  importData.length > 0
                    ? 'bg-blue-500 hover:bg-blue-600'
                    : 'bg-gray-300 cursor-not-allowed'
                )}
              >
                确认导入
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && editingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">编辑账号</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingUser(null);
                  setEditError('');
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    用户名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => {
                      setEditForm({ ...editForm, username: e.target.value });
                      setEditError('');
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入用户名"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    姓名 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.realName}
                    onChange={(e) => setEditForm({ ...editForm, realName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入姓名"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    工号 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.employeeId}
                    onChange={(e) => {
                      setEditForm({ ...editForm, employeeId: e.target.value });
                      setEditError('');
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入工号"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">岗位</label>
                  <input
                    type="text"
                    value={editForm.position}
                    onChange={(e) => setEditForm({ ...editForm, position: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入岗位"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入邮箱"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入手机号"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    部门 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={editForm.departmentId}
                    onChange={(e) => setEditForm({ ...editForm, departmentId: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {getAllDepartments().map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    角色 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={editForm.roleId}
                    onChange={(e) => setEditForm({ ...editForm, roleId: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {mockRoles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  账号状态
                </label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value as 'active' | 'inactive' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">启用</option>
                  <option value="inactive">禁用（冻结）</option>
                </select>
              </div>
              {editError && (
                <div className="flex items-center gap-2 text-red-500 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {editError}
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingUser(null);
                  setEditError('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}

      {showResetPasswordModal && resetPasswordUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Key className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">密码重置成功</h3>
              <p className="text-gray-500 text-sm mt-1">系统已生成新的初始密码，请告知用户</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">用户名</span>
                <span className="font-medium">{resetPasswordUser.username}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">姓名</span>
                <span className="font-medium">{resetPasswordUser.realName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">工号</span>
                <span className="font-medium">{resetPasswordUser.employeeId}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">新密码</span>
                <div className="flex items-center gap-2">
                  <span className="font-medium font-mono">
                    {showResetPassword ? resetNewPassword : '••••••••'}
                  </span>
                  <button
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => copyToClipboard(resetNewPassword)}
                    className="text-gray-400 hover:text-blue-500"
                    title="复制密码"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mt-4">
              <p className="text-sm text-yellow-700">
                <strong>提示：</strong>请提醒用户登录后及时修改初始密码
              </p>
            </div>
            <button
              onClick={() => {
                setShowResetPasswordModal(false);
                setResetPasswordUser(null);
                setResetNewPassword('');
                setShowResetPassword(false);
              }}
              className="w-full mt-6 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              我知道了
            </button>
          </div>
        </div>
      )}

      {permToast && (
        <div
          className={cn(
            'fixed top-6 right-6 z-[100] flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-white text-sm',
            permToast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          )}
        >
          {permToast.type === 'success' ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {permToast.message}
        </div>
      )}

      {showPermModal && permUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">账号权限微调</h3>
                <p className="text-sm text-gray-500 mt-1">
                  为 <span className="font-medium text-gray-700">{permUser.realName}</span>（{permUser.username}）微调权限，在角色基础上增加或移除特定功能权限
                </p>
              </div>
              <button
                onClick={() => {
                  setShowPermModal(false);
                  setPermUser(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                <span className="text-blue-700">
                  当前角色：<strong>{getRoleName(permUser.roleId)}</strong>
                </span>
                <span className="text-blue-400">|</span>
                <span className="text-blue-600">
                  有效权限：{getUserEffectivePermissions(permUser).length} 项
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-800 text-sm">功能权限</h4>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-blue-500 inline-block" /> 角色已有
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-green-500 inline-block" /> 额外增加
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-red-400 inline-block" /> 已移除
                  </span>
                </div>
                <button
                  onClick={resetPermToRole}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
                  title="重置为角色默认权限"
                >
                  <RotateCcw className="w-3 h-3" />
                  重置
                </button>
              </div>
            </div>

            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
              {permissionGroups.map((group) => {
                const groupPermKeys = group.permissions.map((p) => p.key);
                const addedCount = groupPermKeys.filter((p) => permAdded.includes(p)).length;
                const removedCount = groupPermKeys.filter((p) => permRemoved.includes(p)).length;
                const role = mockRoles.find((r) => r.id === permUser.roleId);
                const roleHasAll = role?.permissions.includes('*');
                const roleCount = groupPermKeys.filter(
                  (p) => roleHasAll || role?.permissions.includes(p)
                ).length;
                const effectiveCount = roleCount + addedCount - removedCount;

                return (
                  <div key={group.name} className="border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() =>
                        setPermExpandedGroups((prev) =>
                          prev.includes(group.name)
                            ? prev.filter((g) => g !== group.name)
                            : [...prev, group.name]
                        )
                      }
                      className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-800 text-sm">{group.name}</span>
                        <span className="text-xs text-gray-400">{effectiveCount}/{group.permissions.length}</span>
                        {addedCount > 0 && (
                          <span className="text-xs text-green-600 bg-green-50 px-1.5 py-0.5 rounded">+{addedCount}</span>
                        )}
                        {removedCount > 0 && (
                          <span className="text-xs text-red-500 bg-red-50 px-1.5 py-0.5 rounded">-{removedCount}</span>
                        )}
                      </div>
                      {permExpandedGroups.includes(group.name) ? (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      )}
                    </button>
                    {permExpandedGroups.includes(group.name) && (
                      <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
                        {group.permissions.map((perm) => {
                          const state = getEditingPermState(perm.key);
                          return (
                            <button
                              key={perm.key}
                              onClick={() => handlePermToggle(perm.key)}
                              className={cn(
                                'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors text-left',
                                state === 'has' && 'border-blue-300 bg-blue-50',
                                state === 'added' && 'border-green-400 bg-green-50',
                                state === 'removed' && 'border-red-300 bg-red-50 opacity-60',
                                state === 'none' && 'border-gray-200 hover:border-gray-300 bg-white'
                              )}
                            >
                              <div
                                className={cn(
                                  'w-4 h-4 rounded border flex items-center justify-center flex-shrink-0',
                                  state === 'has' && 'bg-blue-500 border-blue-500',
                                  state === 'added' && 'bg-green-500 border-green-500',
                                  state === 'removed' && 'bg-red-400 border-red-400',
                                  state === 'none' && 'border-gray-300'
                                )}
                              >
                                {state !== 'none' && (
                                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </div>
                              <div className="min-w-0">
                                <span
                                  className={cn(
                                    'text-sm block',
                                    state === 'has' && 'text-blue-700',
                                    state === 'added' && 'text-green-700',
                                    state === 'removed' && 'text-red-500 line-through',
                                    state === 'none' && 'text-gray-500'
                                  )}
                                >
                                  {perm.label}
                                </span>
                                {state === 'added' && (
                                  <span className="text-xs text-green-500">额外增加</span>
                                )}
                                {state === 'removed' && (
                                  <span className="text-xs text-red-400">已移除</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {(permAdded.length > 0 || permRemoved.length > 0) && (
              <div className="mt-4 bg-gray-50 rounded-lg p-3">
                <p className="text-sm text-gray-600 mb-2 font-medium">权限变更摘要</p>
                {permAdded.length > 0 && (
                  <div className="flex items-start gap-2 mb-1">
                    <span className="text-xs text-green-600 bg-green-50 px-1.5 py-0.5 rounded flex-shrink-0 mt-0.5">增加</span>
                    <div className="flex flex-wrap gap-1">
                      {permAdded.map((p) => {
                        const found = permissionGroups.flatMap((g) => g.permissions).find((perm) => perm.key === p);
                        return (
                          <span key={p} className="text-xs text-green-700 bg-green-100 px-1.5 py-0.5 rounded">
                            {found?.label || p}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
                {permRemoved.length > 0 && (
                  <div className="flex items-start gap-2">
                    <span className="text-xs text-red-500 bg-red-50 px-1.5 py-0.5 rounded flex-shrink-0 mt-0.5">移除</span>
                    <div className="flex flex-wrap gap-1">
                      {permRemoved.map((p) => {
                        const found = permissionGroups.flatMap((g) => g.permissions).find((perm) => perm.key === p);
                        return (
                          <span key={p} className="text-xs text-red-600 bg-red-100 px-1.5 py-0.5 rounded">
                            {found?.label || p}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowPermModal(false);
                  setPermUser(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleSavePermissions}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                保存权限
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
