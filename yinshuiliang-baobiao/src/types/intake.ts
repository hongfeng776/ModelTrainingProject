export type WaterType = 'water' | 'tea' | 'coffee' | 'juice' | 'milk' | 'soda' | 'soup' | 'other';

export type DataSource = 'manual' | 'smart_device' | 'import';

export interface IntakeRecord {
  id: string;
  userId: string;
  amountMl: number;
  intakeTime: Date;
  waterType: WaterType;
  source: DataSource;
  note?: string;
  isManual: boolean;
  isAnomaly?: boolean;
  anomalyReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type PeriodSlotKey = 'morning' | 'forenoon' | 'afternoon' | 'evening';

export interface PeriodSlot {
  key: PeriodSlotKey | string;
  label: string;
  timeRange: string;
  targetMl: number;
  isCustom?: boolean;
}

export interface DailyGoalOverride {
  dayOfWeek: number;
  targetMl: number;
  enabled: boolean;
}

export interface WaterGoal {
  id: string;
  userId: string;
  name: string;
  description?: string;
  dailyTargetMl: number;
  weeklyTargetMl?: number;
  periodSlots: PeriodSlot[];
  hourlyDistribution: HourlyDistribution;
  isActive: boolean;
  startDate: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  goalType: 'fixed' | 'custom';
  weeklyDailyTargets?: DailyGoalOverride[];
  allowCustomPeriods?: boolean;
}

export interface HourlyDistribution {
  [hour: number]: number;
}

export interface Reminder {
  id: string;
  userId: string;
  type: 'scheduled' | 'goal_based' | 'health';
  remindTime: string;
  enabled: boolean;
  repeatDays: number[];
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WaterTemplate {
  id: string;
  userId: string;
  name: string;
  amountMl: number;
  waterType: WaterType;
  icon?: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyStats {
  date: string;
  totalAmount: number;
  targetAmount: number;
  completionRate: number;
  intakeCount: number;
  avgAmountPerIntake: number;
  firstIntakeTime?: string;
  lastIntakeTime?: string;
  records: IntakeRecord[];
}

export interface HourlyStats {
  hour: number;
  totalAmount: number;
  intakeCount: number;
  avgAmount: number;
}

export interface WeeklyStats {
  weekStart: string;
  weekEnd: string;
  dailyStats: DailyStats[];
  totalAmount: number;
  avgDailyAmount: number;
  bestDay?: string;
  worstDay?: string;
}

export interface MonthlyStats {
  month: string;
  year: number;
  dailyStats: DailyStats[];
  totalAmount: number;
  avgDailyAmount: number;
  daysReachedGoal: number;
  totalDays: number;
}

export interface IntakeFilter {
  startDate?: string;
  endDate?: string;
  waterType?: WaterType;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}
