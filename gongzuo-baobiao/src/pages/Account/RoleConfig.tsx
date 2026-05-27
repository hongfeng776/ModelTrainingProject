import { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  ShieldCheck,
  Users,
  X,
  Save,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { mockRoles, permissionGroups } from '@/mock';
import { formatDateTime } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { Role } from '@/types';

const RoleConfig = () => {
  const [roles, setRoles] = useState<Role[]>(mockRoles);
  const [selectedRoleId, setSelectedRoleId] = useState<number>(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', description: '' });
  const [newRolePermissions, setNewRolePermissions] = useState<string[]>([]);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [editPermissions, setEditPermissions] = useState<string[]>([]);
  const [deletingRole, setDeletingRole] = useState<Role | null>(null);
  const [addError, setAddError] = useState('');
  const [editError, setEditError] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<string[]>(
    permissionGroups.map((g) => g.name)
  );
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || null;

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const toggleGroup = (groupName: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupName) ? prev.filter((g) => g !== groupName) : [...prev, groupName]
    );
  };

  const togglePermission = (perm: string, current: string[], setter: (v: string[]) => void) => {
    if (current.includes('*')) {
      const allPerms = permissionGroups.flatMap((g) => g.permissions.map((p) => p.key));
      const withoutPerm = allPerms.filter((p) => p !== perm);
      setter(withoutPerm);
      return;
    }
    if (current.includes(perm)) {
      setter(current.filter((p) => p !== perm));
    } else {
      setter([...current, perm]);
    }
  };

  const toggleGroupAll = (groupPerms: string[], current: string[], setter: (v: string[]) => void) => {
    if (current.includes('*')) {
      const allPerms = permissionGroups.flatMap((g) => g.permissions.map((p) => p.key));
      const remaining = allPerms.filter((p) => !groupPerms.includes(p));
      setter(remaining);
      return;
    }
    const allSelected = groupPerms.every((p) => current.includes(p));
    if (allSelected) {
      setter(current.filter((p) => !groupPerms.includes(p)));
    } else {
      const merged = [...new Set([...current, ...groupPerms])];
      setter(merged);
    }
  };

  const handleAddRole = () => {
    if (!newRole.name.trim()) {
      setAddError('请输入角色名称');
      return;
    }
    if (roles.some((r) => r.name === newRole.name.trim())) {
      setAddError('角色名称已存在');
      return;
    }
    const maxId = Math.max(...roles.map((r) => r.id), 0);
    const role: Role = {
      id: maxId + 1,
      name: newRole.name.trim(),
      description: newRole.description.trim(),
      permissions: newRolePermissions,
      createdAt: formatDateTime(new Date().toISOString()),
    };
    setRoles([...roles, role]);
    setSelectedRoleId(role.id);
    setShowAddModal(false);
    setNewRole({ name: '', description: '' });
    setNewRolePermissions([]);
    setAddError('');
    showToast('角色创建成功', 'success');
  };

  const handleEditRole = () => {
    if (!editingRole) return;
    if (!editingRole.name.trim()) {
      setEditError('请输入角色名称');
      return;
    }
    if (roles.some((r) => r.name === editingRole.name.trim() && r.id !== editingRole.id)) {
      setEditError('角色名称已存在');
      return;
    }
    setRoles(
      roles.map((r) =>
        r.id === editingRole.id
          ? { ...r, name: editingRole.name.trim(), description: editingRole.description.trim(), permissions: editPermissions }
          : r
      )
    );
    setShowEditModal(false);
    setEditingRole(null);
    setEditError('');
    showToast('角色修改成功', 'success');
  };

  const handleDeleteRole = () => {
    if (!deletingRole) return;
    if (deletingRole.id === 1) {
      showToast('超级管理员角色不可删除', 'error');
      setShowDeleteModal(false);
      setDeletingRole(null);
      return;
    }
    const remaining = roles.filter((r) => r.id !== deletingRole.id);
    setRoles(remaining);
    if (selectedRoleId === deletingRole.id) {
      setSelectedRoleId(remaining.length > 0 ? remaining[0].id : -1);
    }
    setShowDeleteModal(false);
    setDeletingRole(null);
    showToast('角色删除成功', 'success');
  };

  const openEditModal = (role: Role) => {
    setEditingRole({ ...role });
    setEditPermissions([...role.permissions]);
    setEditError('');
    setShowEditModal(true);
  };

  const isSuperAdmin = (role: Role) => role.id === 1;

  const renderPermissionCheckboxes = (
    currentPermissions: string[],
    onToggle: (perm: string) => void,
    onToggleGroup: (groupPerms: string[]) => void,
    disabled?: boolean
  ) => {
    return permissionGroups.map((group) => {
      const groupPermKeys = group.permissions.map((p) => p.key);
      const allSelected =
        currentPermissions.includes('*') ||
        groupPermKeys.every((p) => currentPermissions.includes(p));
      const someSelected =
        !allSelected &&
        (currentPermissions.includes('*') ||
          groupPermKeys.some((p) => currentPermissions.includes(p)));

      return (
        <div key={group.name} className="border border-gray-200 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleGroup(group.name)}
            className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <label
                className="flex items-center gap-2 cursor-pointer"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={() => !disabled && onToggleGroup(groupPermKeys)}
                  disabled={disabled}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="font-medium text-gray-800">{group.name}</span>
              </label>
            </div>
            {expandedGroups.includes(group.name) ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </button>
          {expandedGroups.includes(group.name) && (
            <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
              {group.permissions.map((perm) => {
                const hasPermission =
                  currentPermissions.includes('*') || currentPermissions.includes(perm.key);
                return (
                  <label
                    key={perm.key}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors',
                      hasPermission
                        ? 'border-blue-300 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300',
                      disabled && 'cursor-not-allowed opacity-60'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={hasPermission}
                      onChange={() => !disabled && onToggle(perm.key)}
                      disabled={disabled}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <span
                      className={cn(
                        'text-sm',
                        hasPermission ? 'text-blue-700' : 'text-gray-600'
                      )}
                    >
                      {perm.label}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={cn(
            'fixed top-6 right-6 z-[100] flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-white text-sm animate-in fade-in slide-in-from-right',
            toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          )}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {toast.message}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">角色配置</h1>
          <p className="text-gray-500 mt-1">管理系统角色和权限分配，超级管理员可新增自定义角色</p>
        </div>
        <button
          onClick={() => {
            setNewRole({ name: '', description: '' });
            setNewRolePermissions([]);
            setAddError('');
            setExpandedGroups(permissionGroups.map((g) => g.name));
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          新增角色
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800">角色列表</h3>
          </div>
          <div className="p-2">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRoleId(role.id)}
                className={cn(
                  'w-full p-4 rounded-lg text-left mb-2 transition-colors',
                  selectedRoleId === role.id
                    ? 'bg-blue-50 border border-blue-200'
                    : 'hover:bg-gray-50 border border-transparent'
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'p-2 rounded-lg',
                      selectedRoleId === role.id ? 'bg-blue-500' : 'bg-gray-100'
                    )}
                  >
                    <ShieldCheck
                      className={cn(
                        'w-5 h-5',
                        selectedRoleId === role.id ? 'text-white' : 'text-gray-500'
                      )}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p
                        className={cn(
                          'font-medium truncate',
                          selectedRoleId === role.id ? 'text-blue-600' : 'text-gray-800'
                        )}
                      >
                        {role.name}
                      </p>
                      {isSuperAdmin(role) && (
                        <Lock className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500 truncate">{role.description}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {role.permissions.includes('*')
                        ? '全部权限'
                        : `${role.permissions.length} 项权限`}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm">
          {selectedRole ? (
            <>
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-800">
                      {selectedRole.name} - 权限配置
                    </h3>
                    {isSuperAdmin(selectedRole) && (
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-xs">
                        系统角色
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {selectedRole.description} · 创建时间：{formatDateTime(selectedRole.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(selectedRole)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                    title="编辑角色"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (isSuperAdmin(selectedRole)) {
                        showToast('超级管理员角色不可删除', 'error');
                        return;
                      }
                      setDeletingRole(selectedRole);
                      setShowDeleteModal(true);
                    }}
                    className={cn(
                      'p-2 rounded',
                      isSuperAdmin(selectedRole)
                        ? 'text-gray-300 cursor-not-allowed'
                        : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                    )}
                    title={isSuperAdmin(selectedRole) ? '系统角色不可删除' : '删除角色'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {isSuperAdmin(selectedRole) ? (
                  <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <Lock className="w-5 h-5 text-amber-500" />
                    <div>
                      <p className="font-medium text-amber-800">超级管理员拥有全部权限</p>
                      <p className="text-sm text-amber-600">
                        此角色自动拥有系统所有功能权限，无需手动配置
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-800 flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        功能权限
                      </h4>
                      <span className="text-sm text-gray-500">
                        已选择 {selectedRole.permissions.length} 项权限
                      </span>
                    </div>
                    <div className="space-y-3">
                      {permissionGroups.map((group) => {
                        const groupPermKeys = group.permissions.map((p) => p.key);
                        const allSelected = groupPermKeys.every((p) =>
                          selectedRole.permissions.includes(p)
                        );
                        const selectedCount = groupPermKeys.filter((p) =>
                          selectedRole.permissions.includes(p)
                        ).length;

                        return (
                          <div key={group.name} className="border border-gray-200 rounded-lg overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-800 text-sm">{group.name}</span>
                                <span className="text-xs text-gray-400">
                                  {selectedCount}/{group.permissions.length}
                                </span>
                              </div>
                              {allSelected && (
                                <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded">
                                  全部已选
                                </span>
                              )}
                            </div>
                            <div className="p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
                              {group.permissions.map((perm) => {
                                const hasPermission = selectedRole.permissions.includes(perm.key);
                                return (
                                  <div
                                    key={perm.key}
                                    className={cn(
                                      'flex items-center gap-3 p-3 rounded-lg border transition-colors',
                                      hasPermission
                                        ? 'border-blue-300 bg-blue-50'
                                        : 'border-gray-200 bg-white'
                                    )}
                                  >
                                    <div
                                      className={cn(
                                        'w-4 h-4 rounded border flex items-center justify-center',
                                        hasPermission
                                          ? 'bg-blue-500 border-blue-500'
                                          : 'border-gray-300'
                                      )}
                                    >
                                      {hasPermission && (
                                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                      )}
                                    </div>
                                    <span
                                      className={cn(
                                        'text-sm',
                                        hasPermission ? 'text-blue-700' : 'text-gray-400'
                                      )}
                                    >
                                      {perm.label}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-gray-500">请选择一个角色查看权限配置</div>
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">新增自定义角色</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    角色名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newRole.name}
                    onChange={(e) => {
                      setNewRole({ ...newRole, name: e.target.value });
                      setAddError('');
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="例如：数据操作员"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">角色描述</label>
                  <input
                    type="text"
                    value={newRole.description}
                    onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="简要描述角色职责"
                  />
                </div>
              </div>
              {addError && (
                <div className="flex items-center gap-2 text-red-500 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {addError}
                </div>
              )}
              <div>
                <h4 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-gray-400" />
                  选择权限
                  <span className="text-sm text-gray-400 font-normal">
                    （已选 {newRolePermissions.length} 项）
                  </span>
                </h4>
                <div className="space-y-3">
                  {renderPermissionCheckboxes(
                    newRolePermissions,
                    (perm) => togglePermission(perm, newRolePermissions, setNewRolePermissions),
                    (groupPerms) => toggleGroupAll(groupPerms, newRolePermissions, setNewRolePermissions)
                  )}
                </div>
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
                onClick={handleAddRole}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                创建角色
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && editingRole && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">编辑角色</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingRole(null);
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
                    角色名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editingRole.name}
                    onChange={(e) => {
                      setEditingRole({ ...editingRole, name: e.target.value });
                      setEditError('');
                    }}
                    disabled={isSuperAdmin(editingRole)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">角色描述</label>
                  <input
                    type="text"
                    value={editingRole.description}
                    onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })}
                    disabled={isSuperAdmin(editingRole)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                  />
                </div>
              </div>
              {editError && (
                <div className="flex items-center gap-2 text-red-500 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {editError}
                </div>
              )}
              <div>
                <h4 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-gray-400" />
                  配置权限
                  <span className="text-sm text-gray-400 font-normal">
                    （已选 {editPermissions.length} 项）
                  </span>
                </h4>
                {isSuperAdmin(editingRole) ? (
                  <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <Lock className="w-5 h-5 text-amber-500" />
                    <div>
                      <p className="font-medium text-amber-800">超级管理员拥有全部权限</p>
                      <p className="text-sm text-amber-600">此角色权限不可修改</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {renderPermissionCheckboxes(
                      editPermissions,
                      (perm) => togglePermission(perm, editPermissions, setEditPermissions),
                      (groupPerms) => toggleGroupAll(groupPerms, editPermissions, setEditPermissions)
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingRole(null);
                  setEditError('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleEditRole}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && deletingRole && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">确认删除角色</h3>
              <p className="text-gray-500 text-sm mt-2">
                确定要删除角色「{deletingRole.name}」吗？删除后该角色下的用户将失去对应权限，此操作不可撤销。
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingRole(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleDeleteRole}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleConfig;
