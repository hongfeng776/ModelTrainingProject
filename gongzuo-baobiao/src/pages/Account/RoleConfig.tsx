import { useState } from 'react';
import { Plus, Edit2, Trash2, ShieldCheck, Users } from 'lucide-react';
import { mockRoles } from '@/mock';
import { formatDateTime } from '@/utils/format';

const RoleConfig = () => {
  const [roles, setRoles] = useState(mockRoles);
  const [selectedRole, setSelectedRole] = useState<number | null>(1);
  const [showAddModal, setShowAddModal] = useState(false);

  const permissionGroups = [
    {
      name: '账号权限',
      permissions: [
        { key: 'account:users', label: '用户管理' },
        { key: 'account:roles', label: '角色配置' },
      ],
    },
    {
      name: '部门人员',
      permissions: [
        { key: 'department:list', label: '部门管理' },
        { key: 'department:staff', label: '员工管理' },
      ],
    },
    {
      name: '任务管理',
      permissions: [
        { key: 'task:view', label: '查看任务' },
        { key: 'task:create', label: '创建任务' },
        { key: 'task:manage', label: '管理任务' },
      ],
    },
    {
      name: '工时管理',
      permissions: [
        { key: 'timesheet:create', label: '填报工时' },
        { key: 'timesheet:audit', label: '审核工时' },
      ],
    },
    {
      name: '报表统计',
      permissions: [
        { key: 'statistics:view', label: '查看统计' },
        { key: 'report:templates', label: '报表模板' },
      ],
    },
  ];

  const selectedRoleData = roles.find((r) => r.id === selectedRole);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">角色配置</h1>
          <p className="text-gray-500 mt-1">管理系统角色和权限分配</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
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
                onClick={() => setSelectedRole(role.id)}
                className={`w-full p-4 rounded-lg text-left mb-2 transition-colors ${
                  selectedRole === role.id
                    ? 'bg-blue-50 border border-blue-200'
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      selectedRole === role.id ? 'bg-blue-500' : 'bg-gray-100'
                    }`}
                  >
                    <ShieldCheck
                      className={`w-5 h-5 ${
                        selectedRole === role.id ? 'text-white' : 'text-gray-500'
                      }`}
                    />
                  </div>
                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        selectedRole === role.id ? 'text-blue-600' : 'text-gray-800'
                      }`}
                    >
                      {role.name}
                    </p>
                    <p className="text-sm text-gray-500">{role.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm">
          {selectedRoleData ? (
            <>
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {selectedRoleData.name} - 权限配置
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    创建时间：{formatDateTime(selectedRoleData.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-6">
                {permissionGroups.map((group) => (
                  <div key={group.name}>
                    <h4 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      {group.name}
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {group.permissions.map((perm) => {
                        const hasPermission =
                          selectedRoleData.permissions.includes('*') ||
                          selectedRoleData.permissions.includes(perm.key);
                        return (
                          <label
                            key={perm.key}
                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                              hasPermission
                                ? 'border-blue-300 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={hasPermission}
                              readOnly
                              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                            />
                            <span
                              className={`text-sm ${
                                hasPermission ? 'text-blue-700' : 'text-gray-600'
                              }`}
                            >
                              {perm.label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-gray-500">
              请选择一个角色查看权限配置
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">新增角色</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">角色名称</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">角色描述</label>
                <textarea
                  rows={3}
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

export default RoleConfig;
