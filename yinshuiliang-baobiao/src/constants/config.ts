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

export interface WaterNutrition {
  calories: number;
  caloriesLevel: 'low' | 'medium' | 'high';
  protein: number;
  carbs: number;
  fat: number;
  caffeine?: number;
  sugar?: number;
  sodium?: number;
  calcium?: number;
  vitaminC?: number;
  benefits: string[];
  tips: string;
  animation: string;
  description: string;
}

export const WATER_NUTRITION: Record<string, WaterNutrition> = {
  water: {
    calories: 0,
    caloriesLevel: 'low',
    protein: 0,
    carbs: 0,
    fat: 0,
    benefits: ['补充水分', '促进新陈代谢', '帮助排毒'],
    tips: '最佳饮品，建议每日足量饮用',
    animation: 'bubbles',
    description: '纯净的白开水是最健康的选择，零热量零负担',
  },
  tea: {
    calories: 3,
    caloriesLevel: 'low',
    protein: 0,
    carbs: 0.8,
    fat: 0,
    caffeine: 25,
    benefits: ['富含茶多酚', '抗氧化', '提神醒脑'],
    tips: '绿茶比红茶含有更多的抗氧化物质',
    animation: 'steam',
    description: '清香淡雅，富含天然抗氧化成分',
  },
  coffee: {
    calories: 2,
    caloriesLevel: 'low',
    protein: 0.1,
    carbs: 0,
    fat: 0,
    caffeine: 95,
    benefits: ['提神醒脑', '促进代谢', '提高注意力'],
    tips: '建议每天不超过3杯，下午4点后避免饮用',
    animation: 'steam',
    description: '浓郁香醇的咖啡，提神醒脑的好帮手',
  },
  juice: {
    calories: 46,
    caloriesLevel: 'medium',
    protein: 0.5,
    carbs: 11,
    fat: 0.2,
    sugar: 10,
    vitaminC: 25,
    benefits: ['补充维生素', '提供能量', '口感美味'],
    tips: '鲜榨果汁比市售果汁更健康，注意控制摄入量',
    animation: 'fruits',
    description: '新鲜水果榨取，富含天然维生素',
  },
  milk: {
    calories: 54,
    caloriesLevel: 'medium',
    protein: 3.2,
    carbs: 5,
    fat: 3.3,
    calcium: 120,
    benefits: ['补充钙质', '优质蛋白', '促进骨骼健康'],
    tips: '选择低脂牛奶可减少热量摄入',
    animation: 'waves',
    description: '营养丰富的牛奶，钙质的最佳来源',
  },
  soda: {
    calories: 42,
    caloriesLevel: 'high',
    protein: 0,
    carbs: 11,
    fat: 0,
    sugar: 11,
    sodium: 15,
    benefits: ['口感刺激', '解暑降温'],
    tips: '高糖分，建议少喝或不喝',
    animation: 'fizz',
    description: '碳酸饮料，口感刺激但糖分较高',
  },
  soup: {
    calories: 30,
    caloriesLevel: 'low',
    protein: 2,
    carbs: 4,
    fat: 1,
    sodium: 200,
    benefits: ['补充水分', '暖胃滋补', '易于消化'],
    tips: '注意控制盐分，清淡更佳',
    animation: 'steam',
    description: '温暖滋补的汤品，养生佳品',
  },
  other: {
    calories: 20,
    caloriesLevel: 'medium',
    protein: 0,
    carbs: 5,
    fat: 0,
    benefits: ['补充水分'],
    tips: '请根据具体饮品成分评估健康影响',
    animation: 'generic',
    description: '其他类型饮品',
  },
};

export const WATER_TYPES: { value: WaterType; label: string; color: string; icon: string; englishName: string }[] = [
  { value: 'water', label: '白开水', color: '#1E88E5', icon: 'droplet', englishName: 'Water' },
  { value: 'tea', label: '茶水', color: '#8D6E63', icon: 'coffee', englishName: 'Green Tea' },
  { value: 'coffee', label: '咖啡', color: '#5D4037', icon: 'coffee', englishName: 'Coffee' },
  { value: 'juice', label: '果汁', color: '#FF7043', icon: 'glass-water', englishName: 'Juice' },
  { value: 'milk', label: '牛奶', color: '#90A4AE', icon: 'milk', englishName: 'Milk' },
  { value: 'soda', label: '饮料', color: '#E91E63', icon: 'wine', englishName: 'Soda' },
  { value: 'soup', label: '汤品', color: '#FFA726', icon: 'soup', englishName: 'Soup' },
  { value: 'other', label: '其他', color: '#9E9E9E', icon: 'glass-water', englishName: 'Other' },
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
