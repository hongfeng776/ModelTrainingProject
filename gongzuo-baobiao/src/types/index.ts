export interface User {
  id: number;
  username: string;
  realName: string;
  email: string;
  phone: string;
  employeeId: string;
  avatar?: string;
  departmentId: number;
  roleId: number;
  position: string;
  status: 'active' | 'inactive' | 'resigned';
  initialPassword: string;
  createdAt: string;
  customPermissions?: CustomPermissions;
  joinDate?: string;
  level?: string;
  attendanceRule?: string;
  resignationDate?: string;
  idCard?: string;
  gender?: 'male' | 'female';
  age?: number;
  education?: string;
  major?: string;
  nativePlace?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  remarks?: string;
}

export interface CustomPermissions {
  added: string[];
  removed: string[];
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileRequest {
  realName?: string;
  email?: string;
  phone?: string;
  avatar?: string;
}

export interface UpdateUserRequest {
  username?: string;
  realName?: string;
  email?: string;
  phone?: string;
  employeeId?: string;
  departmentId?: number;
  roleId?: number;
  position?: string;
  status?: 'active' | 'inactive';
}

export interface ResetPasswordResponse {
  success: boolean;
  newPassword: string;
  message: string;
}

export interface Role {
  id: number;
  name: string;
  description: string;
  permissions: string[];
  createdAt: string;
}

export interface Department {
  id: number;
  name: string;
  parentId: number | null;
  leader: string;
  description: string;
  establishedDate?: string;
  remarks?: string;
  children?: Department[];
}

export interface Project {
  id: number;
  name: string;
  description: string;
  managerId: number;
  status: 'active' | 'completed' | 'suspended';
  startDate: string;
  endDate: string;
  createdAt: string;
}

export type TaskType = 'development' | 'design' | 'testing' | 'research' | 'meeting' | 'training' | 'other';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue' | 'terminated';

export interface TaskAssignment {
  id: number;
  taskId: number;
  assigneeId: number;
  assignedBy: number;
  assignedAt: string;
  status: 'active' | 'withdrawn';
  withdrawnAt?: string;
  withdrawnBy?: number;
  withdrawReason?: string;
}

export interface TaskDeleteRecord {
  id: number;
  taskId: number;
  taskTitle: string;
  taskData: Task;
  deletedBy: number;
  deletedAt: string;
  deleteReason: string;
  recoverBefore: string;
  recoveredBy?: number;
  recoveredAt?: string;
  permanentlyDestroyedAt?: string;
  status: 'in_recycle_bin' | 'recovered' | 'destroyed';
}

export interface TaskStatusChangeLog {
  id: number;
  taskId: number;
  oldStatus: TaskStatus;
  newStatus: TaskStatus;
  changedBy: number;
  changedAt: string;
  changeReason?: string;
  isForced: boolean;
}

export interface TaskVersion {
  id: number;
  taskId: number;
  version: number;
  title: string;
  description: string;
  projectId: number;
  taskType: TaskType;
  assigneeId: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  startDate: string;
  endDate: string;
  estimatedHours: number;
  changedBy: number;
  changedAt: string;
  changeDescription: string;
  changes: Record<string, { old: unknown; new: unknown }>;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  projectId: number;
  taskType: TaskType;
  assigneeId: number;
  assigneeIds: number[];
  creatorId: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: TaskStatus;
  startDate: string;
  endDate: string;
  estimatedHours: number;
  actualHours?: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export type WorkhourType = 'effective' | 'overtime' | 'idle' | 'ineffective';

export interface WorkhourBreakdown {
  type: WorkhourType;
  hours: number;
  remark: string;
}

export interface Timesheet {
  id: number;
  userId: number;
  taskId: number;
  workDate: string;
  hours: number;
  description: string;
  workhourBreakdown: WorkhourBreakdown[];
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  auditorId?: number;
  rejectReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface OperationLog {
  id: number;
  userId: number;
  username: string;
  module: string;
  action: string;
  ip: string;
  userAgent: string;
  createdAt: string;
}

export interface LoginLog {
  id: number;
  userId: number;
  username: string;
  ip: string;
  userAgent: string;
  success: boolean;
  createdAt: string;
}

export interface WarningRule {
  id: number;
  name: string;
  type: string;
  threshold: number;
  operator: string;
  enabled: boolean;
  createdAt: string;
}

export interface WarningRecord {
  id: number;
  ruleId: number;
  ruleName: string;
  type: string;
  message: string;
  level: 'info' | 'warning' | 'error';
  status: 'pending' | 'processed' | 'ignored';
  createdAt: string;
}

export interface ReportTemplate {
  id: number;
  name: string;
  type: string;
  description: string;
  config: Record<string, unknown>;
  createdAt: string;
}

export interface ReportRecord {
  id: number;
  templateId: number;
  templateName: string;
  generatedBy: number;
  generatedAt: string;
  fileUrl: string;
  status: 'generating' | 'completed' | 'failed';
}

export interface BackupRecord {
  id: number;
  filename: string;
  size: number;
  type: 'manual' | 'auto';
  createdAt: string;
}

export interface SharedReport {
  id: string;
  reportId: number;
  reportName: string;
  createdBy: number;
  expiresAt: string;
  password?: string;
  viewCount: number;
  createdAt: string;
}

export interface MenuItem {
  key: string;
  label: string;
  icon?: string;
  path?: string;
  children?: MenuItem[];
  permission?: string;
}

export interface PermissionItem {
  key: string;
  label: string;
}

export interface PermissionGroup {
  name: string;
  permissions: PermissionItem[];
}

export interface TransferRecord {
  id: number;
  userId: number;
  userName: string;
  employeeId: string;
  fromDepartmentId: number | null;
  fromDepartmentName: string;
  toDepartmentId: number;
  toDepartmentName: string;
  transferDate: string;
  transferReason: string;
  operatorId: number;
  operatorName: string;
  effectiveDate: string;
  createdAt: string;
}
