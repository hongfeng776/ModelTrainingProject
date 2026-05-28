## 1. 架构设计

```mermaid
graph TD
    A["前端应用层"] --> B["React 18 + TypeScript"]
    A --> C["UI 组件库 & 图表库"]
    A --> D["状态管理 (Zustand)"]
    
    E["服务层"] --> F["API 接口封装"]
    E --> G["数据持久化 (LocalStorage)"]
    E --> H["Mock 数据服务"]
    
    I["核心功能模块"] --> J["饮水数据管理"]
    I --> K["统计分析引擎"]
    I --> L["健康分析算法"]
    I --> M["提醒调度系统"]
    
    N["基础设施"] --> O["路由管理"]
    N --> P["国际化"]
    N --> Q["主题系统"]
    N --> R["工具函数库"]
```

## 2. 技术栈说明

* **前端框架**: React 18 + TypeScript 5

* **构建工具**: Vite 5

* **样式方案**: TailwindCSS 3 + CSS Variables

* **状态管理**: Zustand (轻量级状态管理)

* **路由方案**: React Router 6

* **图表库**: ECharts 5 (多类型数据可视化)

* **UI 组件**: 自定义组件库 + Lucide React 图标

* **日期处理**: Day.js

* **数据持久化**: LocalStorage + IndexedDB

* **导出功能**: SheetJS (Excel) + jsPDF (PDF)

* **代码规范**: ESLint + Prettier + Husky

## 3. 目录结构

```
src/
├── assets/              # 静态资源
│   ├── images/
│   ├── icons/
│   └── fonts/
├── components/          # 通用组件
│   ├── ui/             # 基础 UI 组件
│   ├── charts/         # 图表组件
│   ├── layout/         # 布局组件
│   └── common/         # 业务通用组件
├── pages/              # 页面组件
│   ├── auth/           # 登录注册
│   ├── dashboard/      # 首页仪表盘
│   ├── intake/         # 饮水录入
│   ├── records/        # 数据台账
│   ├── statistics/     # 统计分析
│   ├── goals/          # 目标配置
│   ├── health/         # 健康分析
│   ├── export/         # 数据导出
│   ├── profile/        # 个人中心
│   └── admin/          # 系统管理
├── store/              # 状态管理
│   ├── userStore.ts
│   ├── intakeStore.ts
│   ├── settingsStore.ts
│   └── index.ts
├── services/           # 服务层
│   ├── api/            # API 接口
│   ├── mock/           # Mock 数据
│   └── utils/          # 服务工具
├── hooks/              # 自定义 Hooks
│   ├── useIntake.ts
│   ├── useStatistics.ts
│   ├── useReminder.ts
│   └── useTheme.ts
├── utils/              # 工具函数
│   ├── date.ts
│   ├── health.ts
│   ├── export.ts
│   └── validation.ts
├── types/              # TypeScript 类型定义
│   ├── intake.ts
│   ├── user.ts
│   ├── statistics.ts
│   └── index.ts
├── constants/          # 常量配置
│   ├── config.ts
│   ├── routes.ts
│   └── themes.ts
├── styles/             # 全局样式
│   ├── globals.css
│   └── animations.css
├── App.tsx
├── main.tsx
└── vite-env.d.ts
```

## 4. 路由定义

| 路由路径              | 页面名称  | 权限要求 |
| ----------------- | ----- | ---- |
| `/`               | 首页仪表盘 | 已登录  |
| `/auth/login`     | 登录页   | 公开   |
| `/auth/register`  | 注册页   | 公开   |
| `/intake`         | 饮水录入  | 已登录  |
| `/records`        | 数据台账  | 已登录  |
| `/statistics`     | 统计分析  | 已登录  |
| `/goals`          | 目标配置  | 已登录  |
| `/health`         | 健康分析  | 已登录  |
| `/export`         | 数据导出  | 已登录  |
| `/profile`        | 个人中心  | 已登录  |
| `/admin`          | 系统管理  | 管理员  |
| `/admin/users`    | 用户管理  | 管理员  |
| `/admin/roles`    | 角色权限  | 管理员  |
| `/admin/settings` | 系统配置  | 管理员  |
| `/admin/logs`     | 系统日志  | 管理员  |

## 5. 核心数据模型

```mermaid
erDiagram
    USER ||--o{ INTAKE_RECORD : has
    USER ||--|| USER_PROFILE : has
    USER ||--o{ WATER_GOAL : sets
    USER ||--o{ REMINDER : has
    USER ||--o{ HEALTH_REPORT : generates
    
    USER {
        uuid id PK
        string email
        string phone
        string password_hash
        string role
        datetime created_at
        datetime updated_at
    }
    
    USER_PROFILE {
        uuid id PK
        uuid user_id FK
        string name
        string avatar
        int age
        string gender
        float weight
        float height
        string activity_level
        json preferences
    }
    
    INTAKE_RECORD {
        uuid id PK
        uuid user_id FK
        float amount_ml
        datetime intake_time
        string water_type
        string source
        string note
        boolean is_manual
        datetime created_at
        datetime updated_at
    }
    
    WATER_GOAL {
        uuid id PK
        uuid user_id FK
        float daily_target_ml
        json hourly_distribution
        boolean is_active
        datetime start_date
        datetime end_date
    }
    
    REMINDER {
        uuid id PK
        uuid user_id FK
        string type
        time remind_time
        boolean enabled
        json repeat_days
        string message
    }
    
    HEALTH_REPORT {
        uuid id PK
        uuid user_id FK
        string period
        date start_date
        date end_date
        float avg_daily_intake
        int health_score
        json analysis_data
        text suggestions
        datetime generated_at
    }
```

## 6. 核心模块设计

### 6.1 饮水数据录入模块

* **核心功能**: 快速录入、自定义水量、时段选择、批量录入

* **数据结构**:

  ```typescript
  interface IntakeRecord {
    id: string;
    userId: string;
    amountMl: number;
    intakeTime: Date;
    waterType: 'water' | 'tea' | 'coffee' | 'juice' | 'other';
    note?: string;
    isManual: boolean;
    createdAt: Date;
    updatedAt: Date;
  }
  ```

### 6.2 统计分析模块

* **统计维度**: 日/周/月/年、时段分布、饮水频率

* **图表类型**: 折线图、柱状图、饼图、热力图、仪表盘

* **计算指标**: 总饮水量、日均饮水量、目标完成率、饮水频次

* **对比分析**: 同比、环比、目标对比

### 6.3 健康分析模块

* **健康评分算法**:

  ```typescript
  interface HealthScoreFactors {
    dailyGoalCompletion: number;  // 目标完成度 (权重 40%)
    regularityScore: number;       // 饮水规律性 (权重 30%)
    distributionScore: number;     // 时段分布合理性 (权重 20%)
    avoidanceScore: number;        // 避免暴饮/缺水 (权重 10%)
  }
  ```

* **建议生成**: 基于用户数据和健康标准生成个性化建议

### 6.4 智能提醒模块

* **提醒类型**: 定时提醒、目标未完成提醒、健康建议提醒

* **提醒方式**: 浏览器通知、页面内通知、声音提醒

* **智能调度**: 根据用户饮水习惯动态调整提醒时间

## 7. 前端核心组件

| 组件名称                | 功能描述     | 位置                   |
| ------------------- | -------- | -------------------- |
| `WaterProgressRing` | 饮水进度环形展示 | `components/charts/` |
| `QuickIntakeButton` | 快捷饮水录入按钮 | `components/common/` |
| `IntakeTimeHeatmap` | 时段热力图    | `components/charts/` |
| `StatisticsChart`   | 多类型统计图表  | `components/charts/` |
| `HealthScoreGauge`  | 健康评分仪表盘  | `components/charts/` |
| `ReminderToast`     | 提醒通知组件   | `components/ui/`     |
| `DataTable`         | 数据台账表格   | `components/common/` |
| `GoalConfigurator`  | 目标配置组件   | `components/common/` |
| `ExportPanel`       | 导出面板组件   | `components/common/` |
| `ResponsiveLayout`  | 响应式布局    | `components/layout/` |

## 8. 状态管理设计

### 8.1 User Store

* 用户信息、认证状态、偏好设置

### 8.2 Intake Store

* 饮水记录列表、今日统计、录入状态

### 8.3 Statistics Store

* 统计数据缓存、筛选条件、图表配置

### 8.4 Settings Store

* 提醒设置、目标配置、主题设置

## 9. 性能优化策略

1. **代码分割**: 按路由级别进行代码分割
2. **数据缓存**: 使用 Zustand persist + LocalStorage 缓存数据
3. **虚拟滚动**: 大量数据列表使用虚拟滚动
4. **图表优化**: ECharts 懒加载、数据降采样
5. **防抖节流**: 搜索、滚动等高频操作优化
6. **图片优化**: WebP 格式、懒加载
7. **PWA 支持**: 离线可用、快速加载

## 10. 安全设计

1. **认证安全**: JWT Token、密码哈希存储、登录失败限制
2. **数据加密**: 敏感数据加密存储、HTTPS 传输
3. **权限控制**: 路由级权限、组件级权限、API 权限
4. **输入验证**: 前端验证 + 后端验证、XSS 防护
5. **数据备份**: 定期数据导出、本地数据备份

