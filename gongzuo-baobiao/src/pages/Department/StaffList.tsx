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
  UserX,
  UserCheck,
  Eye,
  Clock,
  GraduationCap,
  Phone,
  MapPin,
  Hash,
  Briefcase,
} from 'lucide-react';
import { mockUsers, mockDepartments, mockTransferRecords } from '@/mock';
import { formatDateTime, getStatusText, getStatusColor } from '@/utils/format';
import { cn } from '@/lib/utils';
import type { User, Department, TransferRecord } from '@/types';

interface StaffFormData {
  username: string;
  realName: string;
  email: string;
  phone: string;
  employeeId: string;
  departmentId: number;
  roleId: number;
  position: string;
  joinDate: string;
  level: string;
  attendanceRule: string;
  idCard: string;
  gender: 'male' | 'female' | '';
  age: string;
  education: string;
  major: string;
  nativePlace: string;
  emergencyContact: string;
  emergencyPhone: string;
  remarks: string;
}

const emptyForm: StaffFormData = {
  username: '',
  realName: '',
  email: '',
  phone: '',
  employeeId: '',
  departmentId: 0,
  roleId: 3,
  position: '',
  joinDate: '',
  level: '',
  attendanceRule: '标准考勤',
  idCard: '',
  gender: '',
  age: '',
  education: '',
  major: '',
  nativePlace: '',
  emergencyContact: '',
  emergencyPhone: '',
  remarks: '',
};

const levelOptions = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'M1', 'M2', 'M3', 'M4', 'M5'];
const attendanceOptions = ['标准考勤', '弹性工作制', '不定时工作制', '免考勤'];
const educationOptions = ['高中', '专科', '本科', '硕士', '博士', '其他'];

const StaffList = () => {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [transferRecords, setTransferRecords] = useState<TransferRecord[]>(mockTransferRecords);
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showResignModal, setShowResignModal] = useState(false);
  const [historyUserId, setHistoryUserId] = useState<number | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [resigningUser, setResigningUser] = useState<User | null>(null);
  const [resignDate, setResignDate] = useState(new Date().toISOString().split('T')[0]);
  const [resignReason, setResignReason] = useState('');
  const [addForm, setAddForm] = useState<StaffFormData>(emptyForm);
  const [editForm, setEditForm] = useState<StaffFormData>(emptyForm);
  const [transferForm, setTransferForm] = useState({
    targetDepartmentId: 0,
    transferReason: '',
    effectiveDate: new Date().toISOString().split('T')[0],
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [showReinstateModal, setShowReinstateModal] = useState(false);
  const [reinstatingUserId, setReinstatingUserId] = useState<number | null>(null);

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
    const matchStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchSearch && matchDept && matchStatus;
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

  const openViewModal = (user: User) => {
    setViewingUser(user);
    setShowViewModal(true);
  };

  const openAddModal = () => {
    setAddForm(emptyForm);
    setShowAddModal(true);
  };

  const handleAdd = () => {
    if (!addForm.realName || !addForm.employeeId || !addForm.departmentId) return;

    const newUser: User = {
      id: Math.max(...users.map((u) => u.id), 0) + 1,
      username: addForm.username || addForm.employeeId,
      realName: addForm.realName,
      email: addForm.email,
      phone: addForm.phone,
      employeeId: addForm.employeeId,
      departmentId: addForm.departmentId,
      roleId: addForm.roleId,
      position: addForm.position,
      status: 'active',
      initialPassword: '123456',
      createdAt: formatDateTime(new Date().toISOString()),
      joinDate: addForm.joinDate,
      level: addForm.level,
      attendanceRule: addForm.attendanceRule,
      idCard: addForm.idCard,
      gender: addForm.gender || undefined,
      age: addForm.age ? parseInt(addForm.age) : undefined,
      education: addForm.education,
      major: addForm.major,
      nativePlace: addForm.nativePlace,
      emergencyContact: addForm.emergencyContact,
      emergencyPhone: addForm.emergencyPhone,
      remarks: addForm.remarks,
    };

    setUsers([...users, newUser]);
    setShowAddModal(false);
    setAddForm(emptyForm);
  };

  const openEditModal = (user: User) => {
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
      joinDate: user.joinDate || '',
      level: user.level || '',
      attendanceRule: user.attendanceRule || '标准考勤',
      idCard: user.idCard || '',
      gender: user.gender || '',
      age: user.age?.toString() || '',
      education: user.education || '',
      major: user.major || '',
      nativePlace: user.nativePlace || '',
      emergencyContact: user.emergencyContact || '',
      emergencyPhone: user.emergencyPhone || '',
      remarks: user.remarks || '',
    });
    setShowEditModal(true);
  };

  const handleEdit = () => {
    if (!editingUser) return;

    setUsers((prev) =>
      prev.map((u) =>
        u.id === editingUser.id
          ? {
              ...u,
              username: editForm.username,
              realName: editForm.realName,
              email: editForm.email,
              phone: editForm.phone,
              employeeId: editForm.employeeId,
              departmentId: editForm.departmentId,
              roleId: editForm.roleId,
              position: editForm.position,
              joinDate: editForm.joinDate,
              level: editForm.level,
              attendanceRule: editForm.attendanceRule,
              idCard: editForm.idCard,
              gender: editForm.gender || undefined,
              age: editForm.age ? parseInt(editForm.age) : undefined,
              education: editForm.education,
              major: editForm.major,
              nativePlace: editForm.nativePlace,
              emergencyContact: editForm.emergencyContact,
              emergencyPhone: editForm.emergencyPhone,
              remarks: editForm.remarks,
            }
          : u
      )
    );

    setShowEditModal(false);
    setEditingUser(null);
  };

  const openResignModal = (user: User) => {
    setResigningUser(user);
    setResignDate(new Date().toISOString().split('T')[0]);
    setResignReason('');
    setShowResignModal(true);
  };

  const handleResign = () => {
    if (!resigningUser) return;

    setUsers((prev) =>
      prev.map((u) =>
        u.id === resigningUser.id
          ? {
              ...u,
              status: 'resigned',
              resignationDate: resignDate,
              remarks: u.remarks
                ? `${u.remarks}\n离职原因：${resignReason}`
                : `离职原因：${resignReason}`,
            }
          : u
      )
    );

    setShowResignModal(false);
    setResigningUser(null);
  };

  const openDeleteModal = (userId: number) => {
    const user = users.find((u) => u.id === userId);
    if (user && user.status !== 'resigned') {
      alert('在职员工不能删除，请先办理离职归档');
      return;
    }
    setDeletingUser(user || null);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (deletingUser) {
      setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
      setShowDeleteModal(false);
      setDeletingUser(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeletingUser(null);
  };

  const openReinstateModal = (userId: number) => {
    setReinstatingUserId(userId);
    setShowReinstateModal(true);
  };

  const confirmReinstate = () => {
    if (reinstatingUserId) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === reinstatingUserId
            ? { ...u, status: 'active', resignationDate: undefined }
            : u
        )
      );
    }
    setShowReinstateModal(false);
    setReinstatingUserId(null);
  };

  const cancelReinstate = () => {
    setShowReinstateModal(false);
    setReinstatingUserId(null);
  };

  const userTransferHistory = historyUserId
    ? transferRecords.filter((r) => r.userId === historyUserId).sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    : [];

  const allDepartments = flattenDepartments(mockDepartments);

  const renderFormFields = (
    form: StaffFormData,
    setForm: (f: StaffFormData) => void,
    isEdit: boolean = false
  ) => (
    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            姓名 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.realName}
            onChange={(e) => setForm({ ...form, realName: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入姓名"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            工号 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.employeeId}
            onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入工号"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
          <input
            type="text"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入用户名"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">性别</label>
          <select
            value={form.gender}
            onChange={(e) =>
              setForm({ ...form, gender: (e.target.value as 'male' | 'female' | '') })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">请选择</option>
            <option value="male">男</option>
            <option value="female">女</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入联系电话"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入邮箱"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <span className="flex items-center gap-1">
              <Hash className="w-3.5 h-3.5" />
              身份证号
            </span>
          </label>
          <input
            type="text"
            value={form.idCard}
            onChange={(e) => setForm({ ...form, idCard: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入身份证号"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">年龄</label>
          <input
            type="number"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入年龄"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5" />
              部门 <span className="text-red-500">*</span>
            </span>
          </label>
          <select
            value={form.departmentId || ''}
            onChange={(e) => setForm({ ...form, departmentId: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">请选择部门</option>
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
              <Briefcase className="w-3.5 h-3.5" />
              岗位
            </span>
          </label>
          <input
            type="text"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入岗位"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              入职时间
            </span>
          </label>
          <input
            type="date"
            value={form.joinDate}
            onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">职级</label>
          <select
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">请选择职级</option>
            {levelOptions.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              考勤规则
            </span>
          </label>
          <select
            value={form.attendanceRule}
            onChange={(e) => setForm({ ...form, attendanceRule: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {attendanceOptions.map((rule) => (
              <option key={rule} value={rule}>
                {rule}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <span className="flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5" />
              学历
            </span>
          </label>
          <select
            value={form.education}
            onChange={(e) => setForm({ ...form, education: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">请选择学历</option>
            {educationOptions.map((edu) => (
              <option key={edu} value={edu}>
                {edu}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">专业</label>
          <input
            type="text"
            value={form.major}
            onChange={(e) => setForm({ ...form, major: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入专业"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              籍贯
            </span>
          </label>
          <input
            type="text"
            value={form.nativePlace}
            onChange={(e) => setForm({ ...form, nativePlace: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入籍贯"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">紧急联系人</label>
          <input
            type="text"
            value={form.emergencyContact}
            onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入紧急联系人"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              紧急联系电话
            </span>
          </label>
          <input
            type="tel"
            value={form.emergencyPhone}
            onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="请输入紧急联系电话"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          <span className="flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" />
            备注
          </span>
        </label>
        <textarea
          rows={3}
          value={form.remarks}
          onChange={(e) => setForm({ ...form, remarks: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          placeholder="请输入备注信息"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">员工管理</h1>
          <p className="text-gray-500 mt-1">管理企业员工档案、人事调配和离职归档</p>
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
            onClick={openAddModal}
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
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">全部状态</option>
                <option value="active">在职</option>
                <option value="inactive">禁用</option>
                <option value="resigned">已离职</option>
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
                <th className="px-4 py-4 font-medium">部门/岗位</th>
                <th className="px-4 py-4 font-medium">职级/考勤</th>
                <th className="px-4 py-4 font-medium">入职时间</th>
                <th className="px-4 py-4 font-medium">状态</th>
                <th className="px-4 py-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className={cn(
                    'border-b border-gray-100 hover:bg-gray-50',
                    user.status === 'resigned' && 'bg-gray-50'
                  )}
                >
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
                      <div
                        className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center text-white font-medium',
                          user.status === 'resigned'
                            ? 'bg-gray-400'
                            : 'bg-gradient-to-br from-blue-500 to-blue-600'
                        )}
                      >
                        {user.realName.charAt(0)}
                      </div>
                      <div>
                        <p className={cn('font-medium', user.status === 'resigned' ? 'text-gray-400' : 'text-gray-800')}>
                          {user.realName}
                        </p>
                        <p className="text-sm text-gray-500">工号：{user.employeeId}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-blue-50 text-blue-600 rounded text-sm">
                        <Building2 className="w-3.5 h-3.5" />
                        {getDepartmentName(user.departmentId)}
                      </span>
                      <p className="text-sm text-gray-500 mt-1">{user.position || '-'}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <p className="text-gray-800 font-medium">{user.level || '-'}</p>
                      <p className="text-sm text-gray-500">{user.attendanceRule || '-'}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-gray-600 text-sm">
                      {user.joinDate || '-'}
                      {user.status === 'resigned' && user.resignationDate && (
                        <p className="text-red-500 text-xs mt-1">离职：{user.resignationDate}</p>
                      )}
                    </div>
                  </td>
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
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openViewModal(user)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                        title="查看档案"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(user)}
                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                        title="编辑"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {user.status === 'active' && (
                        <>
                          <button
                            onClick={() => openTransferModal(user.id)}
                            className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded"
                            title="部门调配"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openResignModal(user)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                            title="办理离职"
                          >
                            <UserX className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {user.status === 'resigned' && (
                        <button
                          onClick={() => openReinstateModal(user.id)}
                          className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                          title="恢复在职"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => openHistoryModal(user.id)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                        title="调动历史"
                      >
                        <History className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openDeleteModal(user.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                        title="删除档案"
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

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">新增员工档案</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFormFields(addForm, setAddForm)}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleAdd}
                disabled={!addForm.realName || !addForm.employeeId || !addForm.departmentId}
                className={cn(
                  'flex-1 px-4 py-2 rounded-lg text-white',
                  addForm.realName && addForm.employeeId && addForm.departmentId
                    ? 'bg-blue-500 hover:bg-blue-600'
                    : 'bg-gray-300 cursor-not-allowed'
                )}
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">编辑员工档案</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingUser(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFormFields(editForm, setEditForm, true)}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingUser(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleEdit}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {showViewModal && viewingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">员工档案详情</h3>
              <button
                onClick={() => {
                  setShowViewModal(false);
                  setViewingUser(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
              <div
                className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold',
                  viewingUser.status === 'resigned'
                    ? 'bg-gray-400'
                    : 'bg-gradient-to-br from-blue-500 to-blue-600'
                )}
              >
                {viewingUser.realName.charAt(0)}
              </div>
              <div>
                <h4 className="text-xl font-bold text-gray-800">{viewingUser.realName}</h4>
                <p className="text-gray-500">工号：{viewingUser.employeeId}</p>
                <span
                  className={cn(
                    'inline-block mt-1 px-2 py-0.5 rounded-full text-xs',
                    getStatusColor(viewingUser.status)
                  )}
                >
                  {getStatusText(viewingUser.status)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h5 className="text-sm font-medium text-gray-500 mb-3">基本信息</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">用户名</span>
                    <span className="text-gray-800">{viewingUser.username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">性别</span>
                    <span className="text-gray-800">
                      {viewingUser.gender === 'male' ? '男' : viewingUser.gender === 'female' ? '女' : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">年龄</span>
                    <span className="text-gray-800">{viewingUser.age || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">身份证号</span>
                    <span className="text-gray-800">{viewingUser.idCard || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">联系电话</span>
                    <span className="text-gray-800">{viewingUser.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">邮箱</span>
                    <span className="text-gray-800">{viewingUser.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">籍贯</span>
                    <span className="text-gray-800">{viewingUser.nativePlace || '-'}</span>
                  </div>
                </div>
              </div>

              <div>
                <h5 className="text-sm font-medium text-gray-500 mb-3">工作信息</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">部门</span>
                    <span className="text-gray-800">{getDepartmentName(viewingUser.departmentId)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">岗位</span>
                    <span className="text-gray-800">{viewingUser.position || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">职级</span>
                    <span className="text-gray-800">{viewingUser.level || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">入职时间</span>
                    <span className="text-gray-800">{viewingUser.joinDate || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">考勤规则</span>
                    <span className="text-gray-800">{viewingUser.attendanceRule || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">学历</span>
                    <span className="text-gray-800">{viewingUser.education || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">专业</span>
                    <span className="text-gray-800">{viewingUser.major || '-'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h5 className="text-sm font-medium text-gray-500 mb-3">紧急联系人</h5>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">联系人</span>
                  <span className="text-gray-800">{viewingUser.emergencyContact || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">联系电话</span>
                  <span className="text-gray-800">{viewingUser.emergencyPhone || '-'}</span>
                </div>
              </div>
            </div>

            {viewingUser.remarks && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h5 className="text-sm font-medium text-gray-500 mb-2">备注</h5>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{viewingUser.remarks}</p>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowViewModal(false);
                  setViewingUser(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                关闭
              </button>
              <button
                onClick={() => {
                  setShowViewModal(false);
                  setViewingUser(null);
                  openEditModal(viewingUser);
                }}
                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                编辑档案
              </button>
            </div>
          </div>
        </div>
      )}

      {showResignModal && resigningUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">办理离职</h3>
              <button
                onClick={() => {
                  setShowResignModal(false);
                  setResigningUser(null);
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-amber-50 rounded-lg mb-4">
              <div className="flex items-start gap-2 text-amber-700">
                <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">确定要为「{resigningUser.realName}」办理离职吗？</p>
                  <p className="text-sm mt-1 text-amber-600">
                    离职后员工档案将被归档保留，历史数据不会被删除。
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    离职日期
                  </span>
                </label>
                <input
                  type="date"
                  value={resignDate}
                  onChange={(e) => setResignDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    离职原因
                  </span>
                </label>
                <textarea
                  rows={3}
                  value={resignReason}
                  onChange={(e) => setResignReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="请输入离职原因"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowResignModal(false);
                  setResigningUser(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleResign}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                确认离职
              </button>
            </div>
          </div>
        </div>
      )}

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

      {showDeleteModal && deletingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">确认删除员工档案</h3>
              <p className="text-gray-500 mb-2">
                确定要删除「{deletingUser.realName}」的员工档案吗？
              </p>
              <p className="text-sm text-red-500 mb-6">
                此操作不可恢复，删除后该员工的所有档案数据将被永久删除。
              </p>
              <div className="flex gap-3">
                <button
                  onClick={cancelDelete}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  确认删除
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showReinstateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserCheck className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">确认恢复在职状态</h3>
              <p className="text-gray-500 mb-6">
                确定要将该员工恢复为在职状态吗？
              </p>
              <div className="flex gap-3">
                <button
                  onClick={cancelReinstate}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  onClick={confirmReinstate}
                  className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                >
                  确认恢复
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffList;
