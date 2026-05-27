import { create } from 'zustand';
import { User, Food, DietRecord, NutritionGoal, Recipe, Alert, DailyStats, MealType } from '@/types';
import {
  mockUser,
  mockFoods,
  mockDietRecords,
  mockNutritionGoal,
  mockRecipes,
  mockAlerts,
  mockWeeklyStats,
} from '@/data/mockData';
import dayjs from 'dayjs';

export interface SystemSettings {
  language: 'zh-CN' | 'zh-TW' | 'en-US';
  theme: 'light' | 'dark' | 'auto';
  dateFormat: string;
  autoBackup: 'daily' | 'weekly' | 'monthly' | 'off';
  notifications: {
    email: boolean;
    push: boolean;
    mealReminder: boolean;
    goalAlert: boolean;
  };
  reminderTime: {
    breakfast: string;
    lunch: string;
    dinner: string;
  };
  alertThreshold: number;
}

const STORAGE_KEY = 'diet-system-settings';

const loadSettings = (): SystemSettings => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load settings:', e);
  }
  return {
    language: 'zh-CN',
    theme: 'light',
    dateFormat: 'YYYY-MM-DD',
    autoBackup: 'daily',
    notifications: {
      email: true,
      push: true,
      mealReminder: true,
      goalAlert: true,
    },
    reminderTime: {
      breakfast: '08:00',
      lunch: '12:30',
      dinner: '18:30',
    },
    alertThreshold: 80,
  };
};

const saveSettings = (settings: SystemSettings) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
};

const applyTheme = (theme: SystemSettings['theme']) => {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else if (theme === 'light') {
    root.classList.remove('dark');
  } else {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }
};

interface AppState {
  user: User;
  foods: Food[];
  dietRecords: DietRecord[];
  nutritionGoal: NutritionGoal;
  recipes: Recipe[];
  alerts: Alert[];
  weeklyStats: DailyStats[];
  currentDate: string;
  settings: SystemSettings;
  setCurrentDate: (date: string) => void;
  updateUser: (user: Partial<User>) => void;
  addDietRecord: (record: Omit<DietRecord, 'id' | 'createdAt'>) => void;
  deleteDietRecord: (recordId: string) => void;
  addCustomFood: (food: Omit<Food, 'id' | 'isCustom' | 'userId'>) => void;
  toggleRecipeFavorite: (recipeId: string) => void;
  markAlertRead: (alertId: string) => void;
  updateNutritionGoal: (goal: Partial<NutritionGoal>) => void;
  updateSettings: (settings: Partial<SystemSettings>) => void;
  getTodayRecords: () => DietRecord[];
  getTodayTotal: () => { calories: number; protein: number; fat: number; carbs: number };
  getMealRecords: (mealType: MealType) => DietRecord | undefined;
}

const initialSettings = loadSettings();
applyTheme(initialSettings.theme);

export const useAppStore = create<AppState>((set, get) => ({
  user: mockUser,
  foods: mockFoods,
  dietRecords: mockDietRecords,
  nutritionGoal: mockNutritionGoal,
  recipes: mockRecipes,
  alerts: mockAlerts,
  weeklyStats: mockWeeklyStats,
  currentDate: dayjs().format('YYYY-MM-DD'),
  settings: initialSettings,

  setCurrentDate: (date) => set({ currentDate: date }),

  updateUser: (userData) =>
    set((state) => ({
      user: { ...state.user, ...userData },
    })),

  addDietRecord: (record) =>
    set((state) => ({
      dietRecords: [
        ...state.dietRecords,
        {
          ...record,
          id: Date.now().toString(),
          createdAt: dayjs().format('YYYY-MM-DD'),
        },
      ],
    })),

  deleteDietRecord: (recordId) =>
    set((state) => ({
      dietRecords: state.dietRecords.filter((r) => r.id !== recordId),
    })),

  addCustomFood: (food) =>
    set((state) => ({
      foods: [
        ...state.foods,
        {
          ...food,
          id: Date.now().toString(),
          isCustom: true,
          userId: state.user.id,
        },
      ],
    })),

  toggleRecipeFavorite: (recipeId) =>
    set((state) => ({
      recipes: state.recipes.map((r) =>
        r.id === recipeId ? { ...r, isFavorite: !r.isFavorite } : r
      ),
    })),

  markAlertRead: (alertId) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, isRead: true } : a)),
    })),

  updateNutritionGoal: (goal) =>
    set((state) => ({
      nutritionGoal: { ...state.nutritionGoal, ...goal },
    })),

  updateSettings: (newSettings) => {
    set((state) => {
      const mergedSettings = { ...state.settings, ...newSettings };
      saveSettings(mergedSettings);
      if (newSettings.theme) {
        applyTheme(newSettings.theme);
      }
      return { settings: mergedSettings };
    });
  },

  getTodayRecords: () => {
    const state = get();
    return state.dietRecords.filter((r) => r.recordDate === state.currentDate);
  },

  getTodayTotal: () => {
    const records = get().getTodayRecords();
    return records.reduce(
      (acc, record) => ({
        calories: acc.calories + record.totalCalories,
        protein: acc.protein + record.totalProtein,
        fat: acc.fat + record.totalFat,
        carbs: acc.carbs + record.totalCarbs,
      }),
      { calories: 0, protein: 0, fat: 0, carbs: 0 }
    );
  },

  getMealRecords: (mealType) => {
    return get().getTodayRecords().find((r) => r.mealType === mealType);
  },
}));
