import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { IntakeRecord, WaterGoal, Reminder, WaterTemplate, DailyStats, WaterType, DataSource, IntakeFilter } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { APP_CONFIG, DEFAULT_HOURLY_DISTRIBUTION, DEFAULT_PERIOD_SLOTS, DEFAULT_WEEKLY_DAILY_TARGETS } from '@/constants/config';
import { formatDate, getTodayStart, getTodayEnd } from '@/utils/date';
import { calculateDailyStats } from '@/utils/health';

interface IntakeStore {
  records: IntakeRecord[];
  goals: WaterGoal[];
  reminders: Reminder[];
  templates: WaterTemplate[];
  filters: IntakeFilter;
  isInitialized: boolean;
  lastResetDate?: string;
  
  addRecord: (data: Omit<IntakeRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'isManual'>) => void;
  updateRecord: (id: string, updates: Partial<IntakeRecord>) => void;
  deleteRecord: (id: string) => void;
  batchDeleteRecords: (ids: string[]) => void;
  getTodayRecords: () => IntakeRecord[];
  getTodayTotal: () => number;
  getTodayStats: () => DailyStats;
  getRecordsByDateRange: (startDate: string, endDate: string) => IntakeRecord[];
  
  setActiveGoal: (goalId: string) => void;
  addGoal: (goal: Omit<WaterGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  updateGoal: (id: string, updates: Partial<WaterGoal>) => void;
  deleteGoal: (id: string) => void;
  getActiveGoal: () => WaterGoal | null;
  
  addReminder: (reminder: Omit<Reminder, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  toggleReminder: (id: string) => void;
  
  addTemplate: (template: Omit<WaterTemplate, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  updateTemplate: (id: string, updates: Partial<WaterTemplate>) => void;
  deleteTemplate: (id: string) => void;
  setDefaultTemplate: (id: string) => void;
  
  setFilters: (filters: Partial<IntakeFilter>) => void;
  clearFilters: () => void;
  
  resetTodayData: () => void;
  checkAndResetDaily: () => boolean;
  
  clearAllData: () => void;
  initializeMockData: () => void;
}

export const useIntakeStore = create<IntakeStore>()(
  persist(
    (set, get) => ({
      records: [],
      goals: [],
      reminders: [],
      templates: [
        {
          id: uuidv4(),
          userId: 'default',
          name: '一杯水',
          amountMl: 200,
          waterType: 'water',
          isDefault: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: uuidv4(),
          userId: 'default',
          name: '小杯',
          amountMl: 150,
          waterType: 'water',
          isDefault: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: uuidv4(),
          userId: 'default',
          name: '大杯',
          amountMl: 350,
          waterType: 'water',
          isDefault: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      filters: {},
      isInitialized: false,
      lastResetDate: formatDate(new Date()),

      addRecord: (data) => {
        const newRecord: IntakeRecord = {
          ...data,
          id: uuidv4(),
          userId: 'current-user',
          isManual: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          records: [newRecord, ...state.records].sort((a, b) => 
            new Date(b.intakeTime).getTime() - new Date(a.intakeTime).getTime()
          ),
        }));
      },

      updateRecord: (id, updates) => {
        set((state) => ({
          records: state.records.map((r) =>
            r.id === id ? { ...r, ...updates, updatedAt: new Date() } : r
          ),
        }));
      },

      deleteRecord: (id) => {
        set((state) => ({
          records: state.records.filter((r) => r.id !== id),
        }));
      },

      batchDeleteRecords: (ids) => {
        set((state) => ({
          records: state.records.filter((r) => !ids.includes(r.id)),
        }));
      },

      getTodayRecords: () => {
        const todayStart = getTodayStart();
        const todayEnd = getTodayEnd();
        return get().records.filter((r) => {
          const time = new Date(r.intakeTime).getTime();
          return time >= todayStart.getTime() && time <= todayEnd.getTime();
        });
      },

      getTodayTotal: () => {
        return get().getTodayRecords().reduce((sum, r) => sum + r.amountMl, 0);
      },

      getTodayStats: () => {
        const today = formatDate(new Date());
        const activeGoal = get().getActiveGoal();
        const target = activeGoal?.dailyTargetMl || APP_CONFIG.defaultDailyTarget;
        return calculateDailyStats(get().records, today, target);
      },

      getRecordsByDateRange: (startDate, endDate) => {
        return get().records.filter((r) => {
          const date = formatDate(r.intakeTime);
          return date >= startDate && date <= endDate;
        });
      },

      setActiveGoal: (goalId) => {
        set((state) => ({
          goals: state.goals.map((g) => ({
            ...g,
            isActive: g.id === goalId,
          })),
        }));
      },

      addGoal: (goal) => {
        const newGoal: WaterGoal = {
          ...goal,
          id: uuidv4(),
          userId: 'current-user',
          createdAt: new Date(),
          updatedAt: new Date(),
          goalType: goal.goalType || 'fixed',
          weeklyDailyTargets: goal.weeklyDailyTargets || DEFAULT_WEEKLY_DAILY_TARGETS.map(t => ({ ...t })),
          allowCustomPeriods: goal.allowCustomPeriods || false,
        };
        set((state) => ({
          goals: [...state.goals, newGoal],
        }));
      },

      updateGoal: (id, updates) => {
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, ...updates, updatedAt: new Date() } : g
          ),
        }));
      },

      deleteGoal: (id) => {
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        }));
      },

      getActiveGoal: () => {
        return get().goals.find((g) => g.isActive) || null;
      },

      addReminder: (reminder) => {
        const newReminder: Reminder = {
          ...reminder,
          id: uuidv4(),
          userId: 'current-user',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          reminders: [...state.reminders, newReminder],
        }));
      },

      updateReminder: (id, updates) => {
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id ? { ...r, ...updates, updatedAt: new Date() } : r
          ),
        }));
      },

      deleteReminder: (id) => {
        set((state) => ({
          reminders: state.reminders.filter((r) => r.id !== id),
        }));
      },

      toggleReminder: (id) => {
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id ? { ...r, enabled: !r.enabled, updatedAt: new Date() } : r
          ),
        }));
      },

      addTemplate: (template) => {
        const newTemplate: WaterTemplate = {
          ...template,
          id: uuidv4(),
          userId: 'current-user',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          templates: [...state.templates, newTemplate],
        }));
      },

      updateTemplate: (id, updates) => {
        set((state) => ({
          templates: state.templates.map((t) =>
            t.id === id ? { ...t, ...updates, updatedAt: new Date() } : t
          ),
        }));
      },

      deleteTemplate: (id) => {
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        }));
      },

      setDefaultTemplate: (id) => {
        set((state) => ({
          templates: state.templates.map((t) => ({
            ...t,
            isDefault: t.id === id,
          })),
        }));
      },

      setFilters: (filters) => {
        set((state) => ({
          filters: { ...state.filters, ...filters },
        }));
      },

      clearFilters: () => {
        set({ filters: {} });
      },

      resetTodayData: () => {
        const today = formatDate(new Date());
        const todayRecords = get().getTodayRecords();
        
        if (todayRecords.length > 0) {
          const todayRecordIds = todayRecords.map(r => r.id);
          set((state) => ({
            records: state.records.filter(r => !todayRecordIds.includes(r.id)),
            lastResetDate: today,
          }));
        } else {
          set({ lastResetDate: today });
        }
      },

      checkAndResetDaily: () => {
        const today = formatDate(new Date());
        const lastReset = get().lastResetDate;
        
        if (lastReset !== today) {
          const todayRecords = get().getTodayRecords();
          if (todayRecords.length > 0) {
            const todayRecordIds = todayRecords.map(r => r.id);
            set((state) => ({
              records: state.records.filter(r => !todayRecordIds.includes(r.id)),
              lastResetDate: today,
            }));
          } else {
            set({ lastResetDate: today });
          }
          return true;
        }
        return false;
      },

      initializeMockData: () => {
        const now = new Date();
        const mockRecords: IntakeRecord[] = [];
        
        for (let day = 30; day >= 0; day--) {
          const date = new Date(now);
          date.setDate(date.getDate() - day);
          
          const recordCount = Math.floor(Math.random() * 6) + 3;
          
          for (let i = 0; i < recordCount; i++) {
            const hour = Math.floor(Math.random() * 14) + 7;
            const minute = Math.floor(Math.random() * 60);
            const intakeTime = new Date(date);
            intakeTime.setHours(hour, minute, 0, 0);
            
            const waterTypes: WaterType[] = ['water', 'tea', 'coffee', 'juice', 'milk', 'soda', 'soup', 'other'];
            const sources: DataSource[] = ['manual', 'smart_device', 'import'];
            
            mockRecords.push({
              id: uuidv4(),
              userId: 'current-user',
              amountMl: [100, 150, 200, 250, 300, 350][Math.floor(Math.random() * 6)],
              intakeTime,
              waterType: waterTypes[Math.floor(Math.random() * waterTypes.length)],
              source: sources[Math.floor(Math.random() * sources.length)],
              note: Math.random() > 0.7 ? '备注信息' : undefined,
              isManual: Math.random() > 0.3,
              createdAt: intakeTime,
              updatedAt: intakeTime,
            });
          }
        }
        
        const defaultGoal: WaterGoal = {
          id: uuidv4(),
          userId: 'current-user',
          name: '日常饮水目标',
          description: '标准每日饮水目标',
          dailyTargetMl: 2000,
          weeklyTargetMl: 14000,
          periodSlots: DEFAULT_PERIOD_SLOTS,
          hourlyDistribution: DEFAULT_HOURLY_DISTRIBUTION,
          isActive: true,
          startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(),
          goalType: 'fixed',
          weeklyDailyTargets: DEFAULT_WEEKLY_DAILY_TARGETS.map(t => ({ ...t })),
          allowCustomPeriods: false,
        };
        
        const defaultReminders: Reminder[] = [
          {
            id: uuidv4(),
            userId: 'current-user',
            type: 'scheduled',
            remindTime: '09:00',
            enabled: true,
            repeatDays: [1, 2, 3, 4, 5],
            message: '工作时间到了，喝杯水休息一下吧！',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: uuidv4(),
            userId: 'current-user',
            type: 'scheduled',
            remindTime: '15:00',
            enabled: true,
            repeatDays: [1, 2, 3, 4, 5],
            message: '下午了，补充水分保持精力！',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: uuidv4(),
            userId: 'current-user',
            type: 'goal_based',
            remindTime: '20:00',
            enabled: true,
            repeatDays: [0, 1, 2, 3, 4, 5, 6],
            message: '今日目标还未完成，记得多喝水哦！',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ];
        
        set({
          records: mockRecords.sort((a, b) => 
            new Date(b.intakeTime).getTime() - new Date(a.intakeTime).getTime()
          ),
          goals: [defaultGoal],
          reminders: defaultReminders,
          isInitialized: true,
          lastResetDate: formatDate(new Date()),
        });
      },

      clearAllData: () => {
        set({
          records: [],
          goals: [],
          reminders: [],
          filters: {},
          isInitialized: false,
        });
      },
    }),
    {
      name: 'water-intake-storage',
      partialize: (state) => ({
        records: state.records,
        goals: state.goals,
        reminders: state.reminders,
        templates: state.templates,
        filters: state.filters,
        isInitialized: state.isInitialized,
        lastResetDate: state.lastResetDate,
      }),
    }
  )
);
