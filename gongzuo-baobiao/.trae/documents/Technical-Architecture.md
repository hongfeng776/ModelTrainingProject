# 贡藕工作报表系统 - 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A1["React + TypeScript"]
        A2["Vite 构建工具"]
        A3["Tailwind CSS 样式"]
        A4["Zustand 状态管理"]
        A5["React Router 路由"]
        A6["ECharts 图表库"]
        A7["Lucide React 图标"]
    end
    
    subgraph "API层"
        B1["Mock API 服务"]
        B2["请求拦截器"]
        B3["响应处理器"]
    end
    
    subgraph "数据层"
        C1["LocalStorage 缓存"]
        C2["Mock 数据"]
        C3["状态管理 Store"]
    end
    
    subgraph "组件层"
        D1["布局组件 Layout"]
        D2["通用组件 Components"]
        D3["页面组件 Pages"]
        D4["自定义Hooks Hooks"]
    end
    
    A1 --> A2
    A1 --> A3
    A1 --> A4
    A1 --> A5
    A1 --> A6
    A1 --> A7
    
    D1 --> D2
    D2 --> D3
    D3 --> B1
    B1 --> C1
    B1 --> C2
    A4 --> C3
```

## 2. 技术选型说明

### 2.1 核心技术栈

* **前端框架**：React\@18 + TypeScript

* **构建工具**：Vite\@5

* **样式方案**：Tailwind CSS\@3

* **状态管理**：Zustand

* **路由管理**：React Router\@6

* **图表组件**：ECharts\@5

* **图标库**：Lucide React

* **日期处理**：dayjs

* **数据导出**：xlsx, jspdf

### 2.2 项目初始化

* 使用 `vite-init` 脚手架初始化项目

* 模板选择：`react-express-ts`（React + Express 全栈模板）

* 包管理器：npm（Windows环境）

## 3. 路由定义

| 路由路径                     | 页面名称   | 权限要求   |
| ------------------------ | ------ | ------ |
| /login                   | 登录页    | 公开     |
| /dashboard               | 首页仪表盘  | 登录用户   |
| /account/users           | 用户列表   | 管理员    |
| /account/roles           | 角色配置   | 管理员    |
| /department/list         | 部门管理   | 管理员/主管 |
| /department/staff        | 员工管理   | 管理员/主管 |
| /task/list               | 任务列表   | 所有用户   |
| /task/create             | 创建任务   | 管理员/主管 |
| /timesheet/daily         | 每日工时填报 | 所有用户   |
| /timesheet/audit         | 工时审核   | 管理员/主管 |
| /statistics/workhour     | 工时统计   | 所有用户   |
| /statistics/task         | 任务统计   | 所有用户   |
| /report/templates        | 报表模板   | 管理员/主管 |
| /report/generate         | 生成报表   | 管理员/主管 |
| /visualization/charts    | 图表展示   | 所有用户   |
| /visualization/dashboard | 综合看板   | 管理员/主管 |
| /warning/rules           | 预警规则   | 管理员    |
| /warning/list            | 预警中心   | 管理员/主管 |
| /export/download         | 报表导出   | 所有用户   |
| /export/share            | 分享管理   | 所有用户   |
| /archive/manage          | 归档管理   | 管理员    |
| /archive/backup          | 备份管理   | 管理员    |
| /audit/operation         | 操作日志   | 管理员    |
| /audit/login             | 登录日志   | 管理员    |

## 4. 目录结构

```
gongzuo-baobiao/
├── src/                           # 前端源码
│   ├── components/                # 通用组件
│   │   ├── Layout/               # 布局组件
│   │   │   ├── Sidebar.tsx       # 侧边栏
│   │   │   ├── Header.tsx        # 顶部导航
│   │   │   └── index.tsx         # 布局入口
│   │   ├── Table/                # 表格组件
│   │   ├── Form/                 # 表单组件
│   │   ├── Charts/               # 图表组件
│   │   └── common/               # 通用UI组件
│   ├── pages/                     # 页面组件
│   │   ├── Login/                # 登录页
│   │   ├── Dashboard/            # 仪表盘
│   │   ├── Account/              # 账号权限
│   │   ├── Department/           # 部门人员
│   │   ├── Task/                 # 任务管理
│   │   ├── Timesheet/            # 工时填报
│   │   ├── Statistics/           # 数据统计
│   │   ├── Report/               # 报表管理
│   │   ├── Visualization/        # 数据可视化
│   │   ├── Warning/              # 异常预警
│   │   ├── Export/               # 导出分享
│   │   ├── Archive/              # 归档备份
│   │   └── Audit/                # 日志审计
│   ├── hooks/                     # 自定义Hooks
│   ├── store/                     # 状态管理
│   │   ├── useUserStore.ts       # 用户状态
│   │   └── useAppStore.ts        # 应用状态
│   ├── utils/                     # 工具函数
│   │   ├── request.ts            # 请求封装
│   │   └── format.ts             # 格式化工具
│   ├── types/                     # 类型定义
│   ├── mock/                      # Mock数据
│   ├── router/                    # 路由配置
│   ├── App.tsx
│   └── main.tsx
├── api/                           # 后端API（Express）
│   ├── routes/                    # 路由
│   ├── controllers/               # 控制器
│   └── index.ts
├── public/                        # 静态资源
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 5. 数据模型设计

### 5.1 ER图

```mermaid
erDiagram
    USER ||--o{ ROLE : has
    ROLE ||--o{ PERMISSION : has
    DEPARTMENT ||--o{ USER : contains
    USER ||--o{ TASK : assigned
    TASK ||--o{ TIMESHEET : has
    USER ||--o{ TIMESHEET : submits
    USER ||--o{ OPERATION_LOG : performs
    USER ||--o{ LOGIN_LOG : records
    
    USER {
        number id PK
        string username
        string password
        string realName
        string email
        string phone
        number departmentId FK
        number roleId FK
        string status
        date createdAt
    }
    
    ROLE {
        number id PK
        string name
        string description
        json permissions
        date createdAt
    }
    
    DEPARTMENT {
        number id PK
        string name
        number parentId
        string leader
        string description
        date createdAt
    }
    
    TASK {
        number id PK
        string title
        string description
        number assigneeId FK
        number creatorId FK
        string priority
        string status
        date startDate
        date endDate
        number estimatedHours
        date createdAt
    }
    
    TIMESHEET {
        number id PK
        number userId FK
        number taskId FK
        date workDate
        number hours
        string description
        string status
        number auditorId
        date createdAt
    }
    
    OPERATION_LOG {
        number id PK
        number userId FK
        string module
        string action
        string ip
        date createdAt
    }
    
    LOGIN_LOG {
        number id PK
        number userId FK
        string username
        string ip
        string userAgent
        boolean success
        date createdAt
    }
```

### 5.2 核心类型定义

```typescript
// 用户类型
interface User {
  id: number;
  username: string;
  realName: string;
  email: string;
  phone: string;
  departmentId: number;
  roleId: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

// 角色类型
interface Role {
  id: number;
  name: string;
  description: string;
  permissions: string[];
  createdAt: string;
}

// 部门类型
interface Department {
  id: number;
  name: string;
  parentId: number | null;
  leader: string;
  description: string;
  children?: Department[];
}

// 任务类型
interface Task {
  id: number;
  title: string;
  description: string;
  assigneeId: number;
  creatorId: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  startDate: string;
  endDate: string;
  estimatedHours: number;
  createdAt: string;
}

// 工时记录类型
interface Timesheet {
  id: number;
  userId: number;
  taskId: number;
  workDate: string;
  hours: number;
  description: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  auditorId?: number;
  rejectReason?: string;
  createdAt: string;
}
```

## 6. 状态管理设计

### 6.1 用户状态 Store

```typescript
import { create } from 'zustand';

interface UserState {
  user: User | null;
  token: string | null;
  permissions: string[];
  login: (token: string, user: User) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

const useUserStore = create<UserState>((set, get) => ({
  user: null,
  token: null,
  permissions: [],
  login: (token, user) => set({ token, user }),
  logout: () => set({ token: null, user: null, permissions: [] }),
  hasPermission: (permission) => get().permissions.includes(permission),
}));
```

## 7. 响应式设计

### 7.1 断点设置

| 断点 | 宽度范围            | 布局模式    |
| -- | --------------- | ------- |
| sm | < 640px         | 移动端单列布局 |
| md | 640px - 1024px  | 平板双列布局  |
| lg | 1024px - 1440px | 桌面标准布局  |
| xl | > 1440px        | 大屏布局    |

### 7.2 移动端适配策略

* 导航：侧边栏转为底部Tab栏

* 表格：转为卡片列表展示

* 表单：单列垂直布局

* 图表：自适应宽度，支持手势缩放

