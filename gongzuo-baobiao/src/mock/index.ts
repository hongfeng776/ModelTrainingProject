import { User, Role, Department, Task, Timesheet, PermissionGroup } from '@/types';

export const permissionGroups: PermissionGroup[] = [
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
      { key: 'report:create', label: '新增报表' },
      { key: 'report:delete', label: '删除报表' },
    ],
  },
  {
    name: '数据操作',
    permissions: [
      { key: 'data:delete', label: '删除数据' },
      { key: 'data:export', label: '导出文件' },
      { key: 'data:import', label: '导入数据' },
    ],
  },
  {
    name: '数据可视化',
    permissions: [
      { key: 'visualization:view', label: '查看图表' },
      { key: 'visualization:dashboard', label: '综合看板' },
    ],
  },
  {
    name: '预警管理',
    permissions: [
      { key: 'warning:rules', label: '预警规则' },
      { key: 'warning:view', label: '查看预警' },
    ],
  },
  {
    name: '归档备份',
    permissions: [
      { key: 'archive:manage', label: '归档管理' },
      { key: 'archive:backup', label: '备份管理' },
    ],
  },
  {
    name: '日志审计',
    permissions: [
      { key: 'audit:operation', label: '操作日志' },
      { key: 'audit:login', label: '登录日志' },
    ],
  },
];

export const mockRoles: Role[] = [
  {
    id: 1,
    name: '超级管理员',
    description: '拥有系统所有权限',
    permissions: ['*'],
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 2,
    name: '部门主管',
    description: '管理本部门人员和任务',
    permissions: ['task:view', 'task:create', 'task:manage', 'timesheet:audit', 'department:list', 'department:staff', 'statistics:view', 'report:templates', 'data:export', 'visualization:view', 'warning:view'],
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 3,
    name: '普通员工',
    description: '填报工时和查看任务',
    permissions: ['task:view', 'timesheet:create', 'statistics:view', 'visualization:view'],
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 4,
    name: '数据分析师',
    description: '查看和导出统计数据',
    permissions: ['statistics:view', 'report:templates', 'report:create', 'data:export', 'visualization:view', 'visualization:dashboard', 'warning:view'],
    createdAt: '2024-03-15 00:00:00',
  },
  {
    id: 5,
    name: '审计员',
    description: '查看系统日志和审计数据',
    permissions: ['audit:operation', 'audit:login', 'statistics:view', 'warning:view', 'warning:rules'],
    createdAt: '2024-04-01 00:00:00',
  },
];

export const mockDepartments: Department[] = [
  {
    id: 1,
    name: '总公司',
    parentId: null,
    leader: '张总',
    description: '公司总部',
    children: [
      {
        id: 2,
        name: '技术部',
        parentId: 1,
        leader: '李经理',
        description: '负责产品研发',
        children: [
          { id: 4, name: '前端组', parentId: 2, leader: '王组长', description: '前端开发团队' },
          { id: 5, name: '后端组', parentId: 2, leader: '赵组长', description: '后端开发团队' },
        ],
      },
      {
        id: 3,
        name: '产品部',
        parentId: 1,
        leader: '刘经理',
        description: '负责产品设计',
      },
    ],
  },
];

export const mockUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    realName: '管理员',
    email: 'admin@gongou.com',
    phone: '13800138000',
    employeeId: 'EMP0001',
    departmentId: 1,
    roleId: 1,
    position: '系统管理员',
    status: 'active',
    initialPassword: 'Admin@123',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 2,
    username: 'manager',
    realName: '李经理',
    email: 'manager@gongou.com',
    phone: '13800138001',
    employeeId: 'EMP0002',
    departmentId: 2,
    roleId: 2,
    position: '技术部经理',
    status: 'active',
    initialPassword: 'Manager@123',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 3,
    username: 'zhangsan',
    realName: '张三',
    email: 'zhangsan@gongou.com',
    phone: '13800138002',
    employeeId: 'EMP0003',
    departmentId: 4,
    roleId: 3,
    position: '前端开发工程师',
    status: 'active',
    initialPassword: 'Zhangsan@123',
    createdAt: '2024-01-01 00:00:00',
    customPermissions: {
      added: ['data:export'],
      removed: [],
    },
  },
  {
    id: 4,
    username: 'lisi',
    realName: '李四',
    email: 'lisi@gongou.com',
    phone: '13800138003',
    employeeId: 'EMP0004',
    departmentId: 4,
    roleId: 3,
    position: 'UI设计师',
    status: 'active',
    initialPassword: 'Lisi@123',
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 5,
    username: 'wangwu',
    realName: '王五',
    email: 'wangwu@gongou.com',
    phone: '13800138004',
    employeeId: 'EMP0005',
    departmentId: 5,
    roleId: 3,
    position: '后端开发工程师',
    status: 'active',
    initialPassword: 'Wangwu@123',
    createdAt: '2024-01-01 00:00:00',
    customPermissions: {
      added: ['report:create', 'data:export'],
      removed: ['visualization:view'],
    },
  },
];

export const mockTasks: Task[] = [
  {
    id: 1,
    title: '开发工时报表系统',
    description: '开发企业级工时与任务管理系统',
    assigneeId: 3,
    creatorId: 2,
    priority: 'high',
    status: 'in_progress',
    startDate: '2024-01-01',
    endDate: '2024-02-28',
    estimatedHours: 160,
    actualHours: 80,
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 2,
    title: '用户界面设计',
    description: '设计系统的用户界面',
    assigneeId: 4,
    creatorId: 2,
    priority: 'medium',
    status: 'completed',
    startDate: '2024-01-01',
    endDate: '2024-01-15',
    estimatedHours: 40,
    actualHours: 38,
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 3,
    title: '数据库设计',
    description: '设计系统数据库结构',
    assigneeId: 5,
    creatorId: 2,
    priority: 'high',
    status: 'completed',
    startDate: '2024-01-01',
    endDate: '2024-01-10',
    estimatedHours: 20,
    actualHours: 22,
    createdAt: '2024-01-01 00:00:00',
  },
  {
    id: 4,
    title: 'API接口开发',
    description: '开发后端API接口',
    assigneeId: 5,
    creatorId: 2,
    priority: 'urgent',
    status: 'in_progress',
    startDate: '2024-01-10',
    endDate: '2024-02-15',
    estimatedHours: 80,
    actualHours: 45,
    createdAt: '2024-01-10 00:00:00',
  },
  {
    id: 5,
    title: '系统测试',
    description: '进行系统功能测试',
    assigneeId: 3,
    creatorId: 2,
    priority: 'medium',
    status: 'pending',
    startDate: '2024-02-20',
    endDate: '2024-02-28',
    estimatedHours: 40,
    createdAt: '2024-01-01 00:00:00',
  },
];

export const mockTimesheets: Timesheet[] = [
  {
    id: 1,
    userId: 3,
    taskId: 1,
    workDate: '2024-01-15',
    hours: 8,
    description: '完成登录模块开发',
    status: 'approved',
    auditorId: 2,
    createdAt: '2024-01-15 18:00:00',
  },
  {
    id: 2,
    userId: 3,
    taskId: 1,
    workDate: '2024-01-16',
    hours: 7.5,
    description: '开发用户管理模块',
    status: 'approved',
    auditorId: 2,
    createdAt: '2024-01-16 18:00:00',
  },
  {
    id: 3,
    userId: 4,
    taskId: 2,
    workDate: '2024-01-15',
    hours: 8,
    description: '设计首页仪表盘UI',
    status: 'approved',
    auditorId: 2,
    createdAt: '2024-01-15 18:00:00',
  },
  {
    id: 4,
    userId: 5,
    taskId: 4,
    workDate: '2024-01-15',
    hours: 6,
    description: '开发用户认证API',
    status: 'submitted',
    createdAt: '2024-01-15 18:00:00',
  },
  {
    id: 5,
    userId: 3,
    taskId: 1,
    workDate: '2024-01-17',
    hours: 8,
    description: '开发部门管理模块',
    status: 'submitted',
    createdAt: '2024-01-17 18:00:00',
  },
];

export const mockMenuItems = [
  {
    key: 'dashboard',
    label: '首页仪表盘',
    icon: 'LayoutDashboard',
    path: '/dashboard',
  },
  {
    key: 'account',
    label: '账号权限管理',
    icon: 'Users',
    children: [
      { key: 'users', label: '用户列表', path: '/account/users', permission: 'account:users' },
      { key: 'roles', label: '角色配置', path: '/account/roles', permission: 'account:roles' },
      { key: 'profile', label: '个人中心', path: '/account/profile' },
    ],
  },
  {
    key: 'department',
    label: '部门人员管理',
    icon: 'Building2',
    children: [
      { key: 'dept-list', label: '部门管理', path: '/department/list', permission: 'department:list' },
      { key: 'staff', label: '员工管理', path: '/department/staff', permission: 'department:staff' },
    ],
  },
  {
    key: 'task',
    label: '基础任务管理',
    icon: 'ClipboardList',
    children: [
      { key: 'task-list', label: '任务列表', path: '/task/list' },
      { key: 'task-create', label: '创建任务', path: '/task/create', permission: 'task:create' },
    ],
  },
  {
    key: 'timesheet',
    label: '每日工时填报',
    icon: 'Clock',
    children: [
      { key: 'daily', label: '工时填报', path: '/timesheet/daily' },
      { key: 'audit', label: '工时审核', path: '/timesheet/audit', permission: 'timesheet:audit' },
    ],
  },
  {
    key: 'statistics',
    label: '基础数据统计',
    icon: 'BarChart3',
    children: [
      { key: 'workhour', label: '工时统计', path: '/statistics/workhour' },
      { key: 'task', label: '任务统计', path: '/statistics/task' },
    ],
  },
  {
    key: 'report',
    label: '自动化报表',
    icon: 'FileBarChart',
    children: [
      { key: 'templates', label: '报表模板', path: '/report/templates', permission: 'report:templates' },
      { key: 'generate', label: '生成报表', path: '/report/generate' },
    ],
  },
  {
    key: 'visualization',
    label: '数据可视化',
    icon: 'PieChart',
    children: [
      { key: 'charts', label: '图表展示', path: '/visualization/charts' },
      { key: 'dashboard-visual', label: '综合看板', path: '/visualization/dashboard', permission: 'visualization:dashboard' },
    ],
  },
  {
    key: 'warning',
    label: '异常数据预警',
    icon: 'AlertTriangle',
    children: [
      { key: 'rules', label: '预警规则', path: '/warning/rules', permission: 'warning:rules' },
      { key: 'list', label: '预警中心', path: '/warning/list' },
    ],
  },
  {
    key: 'export',
    label: '报表导出分享',
    icon: 'Share2',
    children: [
      { key: 'download', label: '报表导出', path: '/export/download' },
      { key: 'share', label: '分享管理', path: '/export/share' },
    ],
  },
  {
    key: 'archive',
    label: '数据归档备份',
    icon: 'Database',
    children: [
      { key: 'manage', label: '归档管理', path: '/archive/manage', permission: 'archive:manage' },
      { key: 'backup', label: '备份管理', path: '/archive/backup', permission: 'archive:backup' },
    ],
  },
  {
    key: 'audit',
    label: '系统日志审计',
    icon: 'FileText',
    children: [
      { key: 'operation', label: '操作日志', path: '/audit/operation', permission: 'audit:operation' },
      { key: 'login', label: '登录日志', path: '/audit/login', permission: 'audit:login' },
    ],
  },
];
