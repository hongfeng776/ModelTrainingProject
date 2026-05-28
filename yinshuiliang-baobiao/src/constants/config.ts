import { WaterType, PeriodSlot } from '@/types';

export const APP_CONFIG = {
  name: '饮水健康统计',
  version: '1.0.0',
  defaultDailyTarget: 2000,
  minIntakeAmount: 50,
  maxIntakeAmount: 2000,
  storageKeys: {
    user: 'water_user',
    token: 'water_token',
    records: 'water_records',
    goals: 'water_goals',
    reminders: 'water_reminders',
    templates: 'water_templates',
    settings: 'water_settings',
  },
};

export const WATER_TYPES: { value: WaterType; label: string; color: string; icon: string }[] = [
  { value: 'water', label: '白开水', color: '#1E88E5', icon: 'droplet' },
  { value: 'tea', label: '茶水', color: '#8D6E63', icon: 'coffee' },
  { value: 'coffee', label: '咖啡', color: '#5D4037', icon: 'coffee' },
  { value: 'juice', label: '果汁', color: '#FF7043', icon: 'glass-water' },
  { value: 'milk', label: '牛奶', color: '#90A4AE', icon: 'milk' },
  { value: 'soda', label: '饮料', color: '#E91E63', icon: 'wine' },
  { value: 'soup', label: '汤品', color: '#FFA726', icon: 'soup' },
  { value: 'other', label: '其他', color: '#9E9E9E', icon: 'glass-water' },
];

export const QUICK_AMOUNTS = [100, 200, 300, 500];

export const DEFAULT_HOURLY_DISTRIBUTION = {
  6: 150,
  7: 200,
  8: 250,
  9: 200,
  10: 150,
  11: 150,
  12: 200,
  13: 150,
  14: 200,
  15: 150,
  16: 150,
  17: 150,
  18: 200,
  19: 150,
  20: 100,
  21: 100,
  22: 50,
};

export const DEFAULT_PERIOD_SLOTS: PeriodSlot[] = [
  { key: 'morning', label: '早晨', timeRange: '6:00 - 9:00', targetMl: 400 },
  { key: 'forenoon', label: '上午', timeRange: '9:00 - 12:00', targetMl: 500 },
  { key: 'afternoon', label: '下午', timeRange: '12:00 - 18:00', targetMl: 600 },
  { key: 'evening', label: '晚间', timeRange: '18:00 - 22:00', targetMl: 500 },
];

export const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export const DEFAULT_WEEKLY_DAILY_TARGETS = [
  { dayOfWeek: 1, targetMl: 2000, enabled: false },
  { dayOfWeek: 2, targetMl: 2000, enabled: false },
  { dayOfWeek: 3, targetMl: 2000, enabled: false },
  { dayOfWeek: 4, targetMl: 2000, enabled: false },
  { dayOfWeek: 5, targetMl: 2000, enabled: false },
  { dayOfWeek: 6, targetMl: 2000, enabled: false },
  { dayOfWeek: 0, targetMl: 2000, enabled: false },
];

export const CUSTOM_PERIOD_CONFIG = {
  minTime: 0,
  maxTime: 24,
  defaultDuration: 3,
  maxPeriods: 8,
};

export const MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

export const ACTIVITY_LEVELS = [
  { value: 'sedentary', label: '久坐不动', factor: 1.0 },
  { value: 'light', label: '轻度活动', factor: 1.1 },
  { value: 'moderate', label: '中度活动', factor: 1.2 },
  { value: 'active', label: '高度活动', factor: 1.3 },
  { value: 'very_active', label: '极高活动', factor: 1.4 },
];

export const HEALTH_SCORE_LEVELS = [
  { min: 90, level: 'excellent', label: '优秀', color: '#4CAF50' },
  { min: 75, level: 'good', label: '良好', color: '#8BC34A' },
  { min: 60, level: 'fair', label: '一般', color: '#FF9800' },
  { min: 0, level: 'poor', label: '较差', color: '#F44336' },
];

export const ROUTE_PATHS = {
  HOME: '/',
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  INTAKE: '/intake',
  RECORDS: '/records',
  STATISTICS: '/statistics',
  GOALS: '/goals',
  HEALTH: '/health',
  EXPORT: '/export',
  PROFILE: '/profile',
  ADMIN: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_ROLES: '/admin/roles',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_LOGS: '/admin/logs',
};
