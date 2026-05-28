import { create } from 'zustand';
import { User, Food, DietRecord, DietRecordItem, NutritionGoal, Recipe, Alert, DailyStats, MealType, FoodCategory, Meal, DEFAULT_MEALS } from '@/types';
import {
  mockUser,
  mockDietRecords,
  mockNutritionGoal,
  mockRecipes,
  mockAlerts,
  mockWeeklyStats,
} from '@/data/mockData';
import { officialFoods, searchOfficialFoods, getFoodsByCategory as getOfficialFoodsByCategory } from '@/data/officialFoods';
import { fuzzySearchFoods, getSearchSuggestions, getHotSearches, getSearchHistory, addToSearchHistory, clearSearchHistory, removeFromSearchHistory } from '@/utils/search';
import { calculateBMR, calculateTDEE, calculateNutrientGoals, calculateBMI } from '@/utils/calculator';
import {
  uploadToCloud,
  downloadFromCloud,
  getSyncStatus,
  markPendingChanges,
  SyncStatus,
  CloudBackup,
} from '@/services/cloudSync';
import dayjs from 'dayjs';

const USER_STORAGE_KEY = 'diet-system-users';
const AUTH_KEY = 'diet-system-auth';

const normalizeStr = (str?: string): string => (str ?? '').trim().toLowerCase();

const loadUsers = (): User[] => {
  try {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load users:', e);
  }
  return [];
};

const saveUsers = (users: User[]) => {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save users:', e);
  }
};

const loadAuth = (): { isAuthenticated: boolean; userId: string | null } => {
  try {
    const saved = localStorage.getItem(AUTH_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load auth:', e);
  }
  return { isAuthenticated: false, userId: null };
};

const saveAuth = (auth: { isAuthenticated: boolean; userId: string | null }) => {
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  } catch (e) {
    console.error('Failed to save auth:', e);
  }
};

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
  reminderTime: Record<string, string>;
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
  const defaultReminderTimes: Record<string, string> = {};
  DEFAULT_MEALS.forEach((meal) => {
    if (meal.reminderTime) {
      defaultReminderTimes[meal.value] = meal.reminderTime;
    }
  });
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
    reminderTime: defaultReminderTimes,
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
  users: User[];
  user: User | null;
  isAuthenticated: boolean;
  officialFoods: Food[];
  customFoods: Food[];
  foods: Food[];
  meals: Meal[];
  dietRecords: DietRecord[];
  nutritionGoal: NutritionGoal;
  recipes: Recipe[];
  alerts: Alert[];
  weeklyStats: DailyStats[];
  currentDate: string;
  settings: SystemSettings;
  login: (username: string, password: string) => { success: boolean; message: string };
  register: (userData: Omit<User, 'id' | 'createdAt'>) => { success: boolean; message: string };
  logout: () => void;
  setCurrentDate: (date: string) => void;
  updateUser: (user: Partial<User>) => void;
  addDietRecord: (record: Omit<DietRecord, 'id' | 'createdAt'>) => void;
  deleteDietRecord: (recordId: string) => void;
  updateDietRecordItem: (recordId: string, itemId: string, updates: Partial<DietRecordItem>) => void;
  deleteDietRecordItem: (recordId: string, itemId: string) => void;
  voidDietRecordItem: (recordId: string, itemId: string) => void;
  getRecent7DaysRecords: () => { date: string; records: DietRecord[]; totalCalories: number }[];
  addCustomFood: (food: Omit<Food, 'id' | 'isCustom' | 'isOfficial' | 'userId'>) => void;
  updateCustomFood: (foodId: string, updates: Partial<Food>) => void;
  deleteCustomFood: (foodId: string) => void;
  searchFoods: (keyword: string, category?: FoodCategory) => Food[];
  getSearchSuggestions: (keyword: string, limit?: number) => { value: string; label: string; category: string; isOfficial: boolean }[];
  getHotSearches: () => string[];
  getSearchHistory: () => string[];
  addToSearchHistory: (keyword: string) => void;
  removeFromSearchHistory: (keyword: string) => void;
  clearSearchHistory: () => void;
  getFoodsByCategory: (category: FoodCategory, includeCustom?: boolean) => Food[];
  getFoodById: (foodId: string) => Food | undefined;
  toggleRecipeFavorite: (recipeId: string) => void;
  markAlertRead: (alertId: string) => void;
  updateNutritionGoal: (goal: Partial<NutritionGoal>) => void;
  updateSettings: (settings: Partial<SystemSettings>) => void;
  syncUserBMR: () => void;
  getUserBMRInfo: () => { bmr: number; tdee: number; bmi: number; nutrientGoals: { protein: number; fat: number; carbs: number }; referenceCalories: number };
  resetUser: () => void;
  getCloudSyncStatus: () => SyncStatus;
  syncToCloud: () => Promise<{ success: boolean; message: string }>;
  restoreFromCloud: () => Promise<{ success: boolean; message: string }>;
  getTodayRecords: () => DietRecord[];
  getTodayTotal: () => { calories: number; protein: number; fat: number; carbs: number };
  getMealRecords: (mealType: MealType) => DietRecord | undefined;
  getOfficialFoodCount: () => number;
  getCustomFoodCount: () => number;
  getMeals: () => Meal[];
  getMealByValue: (value: string) => Meal | undefined;
  addMeal: (meal: Omit<Meal, 'id' | 'isDefault' | 'sortOrder'>) => void;
  updateMeal: (mealId: string, updates: Partial<Meal>) => void;
  deleteMeal: (mealId: string) => boolean;
  reorderMeals: (mealIds: string[]) => void;
  resetMealsToDefault: () => void;
}

const initialSettings = loadSettings();
applyTheme(initialSettings.theme);

const initialUsers = loadUsers();
const initialAuth = loadAuth();
const initialUser = initialAuth.userId
  ? initialUsers.find((u) => u.id === initialAuth.userId) || null
  : null;

const CUSTOM_FOODS_KEY = 'diet-system-custom-foods';

const loadCustomFoods = (): Food[] => {
  try {
    const saved = localStorage.getItem(CUSTOM_FOODS_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load custom foods:', e);
  }
  return [];
};

const saveCustomFoods = (foods: Food[]) => {
  try {
    localStorage.setItem(CUSTOM_FOODS_KEY, JSON.stringify(foods));
  } catch (e) {
    console.error('Failed to save custom foods:', e);
  }
};

const MEALS_KEY = 'diet-system-meals';

const loadMeals = (): Meal[] => {
  try {
    const saved = localStorage.getItem(MEALS_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load meals:', e);
  }
  return DEFAULT_MEALS;
};

const saveMeals = (meals: Meal[]) => {
  try {
    localStorage.setItem(MEALS_KEY, JSON.stringify(meals));
  } catch (e) {
    console.error('Failed to save meals:', e);
  }
};

const initialCustomFoods = loadCustomFoods();
const initialFoods = [...officialFoods, ...initialCustomFoods];
const initialMeals = loadMeals();

export const useAppStore = create<AppState>((set, get) => ({
  users: initialUsers,
  user: initialUser,
  isAuthenticated: initialAuth.isAuthenticated,
  officialFoods: officialFoods,
  customFoods: initialCustomFoods,
  foods: initialFoods,
  meals: initialMeals,
  dietRecords: mockDietRecords,
  nutritionGoal: mockNutritionGoal,
  recipes: mockRecipes,
  alerts: mockAlerts,
  weeklyStats: mockWeeklyStats,
  currentDate: dayjs().format('YYYY-MM-DD'),
  settings: initialSettings,

  login: (username, password) => {
    const users = get().users;
    const normalizedInput = normalizeStr(username);

    const foundUser = users.find(
      (u) =>
        (normalizeStr(u.username) === normalizedInput ||
        normalizeStr(u.email) === normalizedInput) &&
        u.password === password
    );

    if (foundUser) {
      set({ user: foundUser, isAuthenticated: true });
      saveAuth({ isAuthenticated: true, userId: foundUser.id });
      return { success: true, message: '登录成功' };
    }

    const mockMatch =
      (normalizeStr(mockUser.username) === normalizedInput ||
        normalizeStr(mockUser.email) === normalizedInput) &&
      mockUser.password === password;

    if (mockMatch) {
      set({ user: mockUser, isAuthenticated: true });
      saveAuth({ isAuthenticated: true, userId: mockUser.id });
      return { success: true, message: '登录成功' };
    }

    return { success: false, message: '用户名或密码错误' };
  },

  register: (userData) => {
    const users = get().users;
    const normalizedUsername = normalizeStr(userData.username);
    const normalizedEmail = normalizeStr(userData.email);

    const usernameExists = users.some(
      (u) => normalizeStr(u.username) === normalizedUsername
    );
    if (usernameExists) {
      return { success: false, message: '用户名已存在' };
    }

    const emailExists = users.some(
      (u) => normalizeStr(u.email) === normalizedEmail
    );
    if (emailExists) {
      return { success: false, message: '邮箱已被注册' };
    }

    const newUser: User = {
      ...userData,
      username: userData.username?.trim() ?? '',
      email: userData.email?.trim() ?? '',
      nickname: userData.nickname?.trim() ?? '',
      id: Date.now().toString(),
      createdAt: dayjs().format('YYYY-MM-DD'),
    };
    const updatedUsers = [...users, newUser];
    set({ users: updatedUsers, user: newUser, isAuthenticated: true });
    saveUsers(updatedUsers);
    saveAuth({ isAuthenticated: true, userId: newUser.id });
    return { success: true, message: '注册成功' };
  },

  logout: () => {
    set({ user: null, isAuthenticated: false });
    saveAuth({ isAuthenticated: false, userId: null });
  },

  setCurrentDate: (date) => set({ currentDate: date }),

  updateUser: (userData) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...userData };
    const users = get().users;
    const userIndex = users.findIndex((u) => u.id === currentUser.id);
    
    const bodyFieldsChanged = ['gender', 'age', 'height', 'weight', 'activityLevel'] as const;
    const hasBodyChange = bodyFieldsChanged.some(
      (field) => userData[field] !== undefined && userData[field] !== currentUser[field]
    );

    if (userIndex !== -1) {
      const updatedUsers = [...users];
      updatedUsers[userIndex] = updatedUser;
      if (hasBodyChange) {
        const bmr = calculateBMR(updatedUser);
        const tdee = calculateTDEE(updatedUser);
        const nutrientGoals = calculateNutrientGoals(tdee);
        set({
          user: updatedUser,
          users: updatedUsers,
          nutritionGoal: {
            ...get().nutritionGoal,
            targetCalories: tdee,
            targetProtein: nutrientGoals.protein,
            targetFat: nutrientGoals.fat,
            targetCarbs: nutrientGoals.carbs,
          },
        });
      } else {
        set({ user: updatedUser, users: updatedUsers });
      }
      saveUsers(updatedUsers);
    } else {
      if (hasBodyChange) {
        const bmr = calculateBMR(updatedUser);
        const tdee = calculateTDEE(updatedUser);
        const nutrientGoals = calculateNutrientGoals(tdee);
        set({
          user: updatedUser,
          nutritionGoal: {
            ...get().nutritionGoal,
            targetCalories: tdee,
            targetProtein: nutrientGoals.protein,
            targetFat: nutrientGoals.fat,
            targetCarbs: nutrientGoals.carbs,
          },
        });
      } else {
        set({ user: updatedUser });
      }
    }
  },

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

  updateDietRecordItem: (recordId, itemId, updates) =>
    set((state) => ({
      dietRecords: state.dietRecords.map((record) => {
        if (record.id !== recordId) return record;
        const updatedItems = record.items.map((item) =>
          item.id === itemId ? { ...item, ...updates } : item
        );
        const totalCalories = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.calories : 0), 0);
        const totalProtein = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.protein : 0), 0);
        const totalFat = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.fat : 0), 0);
        const totalCarbs = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.carbs : 0), 0);
        return {
          ...record,
          items: updatedItems,
          totalCalories,
          totalProtein,
          totalFat,
          totalCarbs,
        };
      }),
    })),

  deleteDietRecordItem: (recordId, itemId) =>
    set((state) => ({
      dietRecords: state.dietRecords.map((record) => {
        if (record.id !== recordId) return record;
        const updatedItems = record.items.filter((item) => item.id !== itemId);
        const totalCalories = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.calories : 0), 0);
        const totalProtein = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.protein : 0), 0);
        const totalFat = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.fat : 0), 0);
        const totalCarbs = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.carbs : 0), 0);
        return {
          ...record,
          items: updatedItems,
          totalCalories,
          totalProtein,
          totalFat,
          totalCarbs,
        };
      }),
    })),

  voidDietRecordItem: (recordId, itemId) =>
    set((state) => ({
      dietRecords: state.dietRecords.map((record) => {
        if (record.id !== recordId) return record;
        const updatedItems = record.items.map((item) =>
          item.id === itemId
            ? { ...item, status: 'voided' as const, voidedAt: new Date().toISOString() }
            : item
        );
        const totalCalories = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.calories : 0), 0);
        const totalProtein = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.protein : 0), 0);
        const totalFat = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.fat : 0), 0);
        const totalCarbs = updatedItems.reduce((sum, item) => sum + (item.status !== 'voided' ? item.carbs : 0), 0);
        return {
          ...record,
          items: updatedItems,
          totalCalories,
          totalProtein,
          totalFat,
          totalCarbs,
        };
      }),
    })),

  getRecent7DaysRecords: () => {
    const recordsByDate: Record<string, DietRecord[]> = {};
    const today = dayjs();
    
    for (let i = 0; i < 7; i++) {
      const dateStr = today.subtract(i, 'day').format('YYYY-MM-DD');
      recordsByDate[dateStr] = [];
    }
    
    get().dietRecords.forEach((record) => {
      const recordDate = dayjs(record.recordDate).format('YYYY-MM-DD');
      if (recordsByDate[recordDate] !== undefined) {
        recordsByDate[recordDate].push(record);
      }
    });
    
    return Object.entries(recordsByDate).map(([date, records]) => ({
      date,
      records,
      totalCalories: records.reduce((sum, r) => sum + r.totalCalories, 0),
    })).sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf());
  },

  addCustomFood: (food) => {
    const newFood: Food = {
      ...food,
      id: `custom_${Date.now().toString(36)}`,
      isCustom: true,
      isOfficial: false,
      userId: get().user?.id || '',
      dataSource: '用户自定义',
    };
    return set((state) => {
      const updatedCustomFoods = [...state.customFoods, newFood];
      saveCustomFoods(updatedCustomFoods);
      return {
        customFoods: updatedCustomFoods,
        foods: [...state.officialFoods, ...updatedCustomFoods],
      };
    });
  },

  deleteCustomFood: (foodId) =>
    set((state) => {
      const updatedCustomFoods = state.customFoods.filter((f) => f.id !== foodId);
      saveCustomFoods(updatedCustomFoods);
      return {
        customFoods: updatedCustomFoods,
        foods: [...state.officialFoods, ...updatedCustomFoods],
      };
    }),

  updateCustomFood: (foodId, updates) =>
    set((state) => {
      const updatedCustomFoods = state.customFoods.map((f) =>
        f.id === foodId ? { ...f, ...updates } : f
      );
      saveCustomFoods(updatedCustomFoods);
      return {
        customFoods: updatedCustomFoods,
        foods: [...state.officialFoods, ...updatedCustomFoods],
      };
    }),

  searchFoods: (keyword, category) => {
    const state = get();
    let results = state.foods;
    if (category) {
      results = results.filter((f) => f.category === category);
    }
    if (!keyword.trim()) {
      return results;
    }
    return fuzzySearchFoods(results, keyword);
  },

  getSearchSuggestions: (keyword, limit = 10) => {
    return getSearchSuggestions(get().foods, keyword, limit);
  },

  getHotSearches: () => {
    return getHotSearches();
  },

  getSearchHistory: () => {
    return getSearchHistory();
  },

  addToSearchHistory: (keyword) => {
    addToSearchHistory(keyword);
  },

  removeFromSearchHistory: (keyword) => {
    removeFromSearchHistory(keyword);
  },

  clearSearchHistory: () => {
    clearSearchHistory();
  },

  getFoodsByCategory: (category, includeCustom = true) => {
    const state = get();
    let foods = getOfficialFoodsByCategory(category);
    if (includeCustom) {
      const customFoods = state.customFoods.filter((f) => f.category === category);
      foods = [...foods, ...customFoods];
    }
    return foods;
  },

  getFoodById: (foodId) => {
    return get().foods.find((f) => f.id === foodId);
  },

  getOfficialFoodCount: () => {
    return get().officialFoods.length;
  },

  getCustomFoodCount: () => {
    return get().customFoods.length;
  },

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

  syncUserBMR: () => {
    const currentUser = get().user;
    if (!currentUser) return;
    const bmr = calculateBMR(currentUser);
    const tdee = calculateTDEE(currentUser);
    const nutrientGoals = calculateNutrientGoals(tdee);
    set({
      nutritionGoal: {
        ...get().nutritionGoal,
        targetCalories: tdee,
        targetProtein: nutrientGoals.protein,
        targetFat: nutrientGoals.fat,
        targetCarbs: nutrientGoals.carbs,
      },
    });
  },

  getUserBMRInfo: () => {
    const currentUser = get().user;
    if (!currentUser) {
      return { bmr: 0, tdee: 0, bmi: 0, nutrientGoals: { protein: 0, fat: 0, carbs: 0 }, referenceCalories: 0 };
    }
    const bmr = calculateBMR(currentUser);
    const tdee = calculateTDEE(currentUser);
    const bmi = calculateBMI(currentUser.weight, currentUser.height);
    const nutrientGoals = calculateNutrientGoals(tdee);
    return { bmr, tdee, bmi, nutrientGoals, referenceCalories: tdee };
  },

  resetUser: () => {
    const currentUser = get().user;
    if (!currentUser) return;

    const defaultUser: Partial<User> = {
      gender: 'male',
      age: 25,
      height: 170,
      weight: 65,
      activityLevel: 1.2,
      targetWeight: 65,
    };

    const updatedUser = { ...currentUser, ...defaultUser };
    const tdee = calculateTDEE(updatedUser);
    const nutrientGoals = calculateNutrientGoals(tdee);
    const users = get().users;
    const userIndex = users.findIndex((u) => u.id === currentUser.id);

    if (userIndex !== -1) {
      const updatedUsers = [...users];
      updatedUsers[userIndex] = updatedUser;
      set({
        user: updatedUser,
        users: updatedUsers,
        nutritionGoal: {
          ...get().nutritionGoal,
          targetCalories: tdee,
          targetProtein: nutrientGoals.protein,
          targetFat: nutrientGoals.fat,
          targetCarbs: nutrientGoals.carbs,
        },
      });
      saveUsers(updatedUsers);
    } else {
      set({
        user: updatedUser,
        nutritionGoal: {
          ...get().nutritionGoal,
          targetCalories: tdee,
          targetProtein: nutrientGoals.protein,
          targetFat: nutrientGoals.fat,
          targetCarbs: nutrientGoals.carbs,
        },
      });
    }

    if (currentUser.id) {
      markPendingChanges(currentUser.id);
    }
  },

  getCloudSyncStatus: () => {
    const currentUser = get().user;
    if (!currentUser) {
      return { lastSyncTime: null, isSyncing: false, hasPendingChanges: false };
    }
    return getSyncStatus(currentUser.id);
  },

  syncToCloud: async () => {
    const currentUser = get().user;
    if (!currentUser) {
      return { success: false, message: '用户未登录' };
    }

    const customFoods = get().foods.filter((f) => f.isCustom && f.userId === currentUser.id);
    const result = await uploadToCloud(currentUser.id, {
      user: currentUser,
      dietRecords: get().dietRecords.filter((r) => r.userId === currentUser.id),
      nutritionGoal: get().nutritionGoal,
      customFoods,
    });

    return result;
  },

  restoreFromCloud: async () => {
    const currentUser = get().user;
    if (!currentUser) {
      return { success: false, message: '用户未登录' };
    }

    const result = await downloadFromCloud(currentUser.id);
    if (result.success && result.data) {
      const backup = result.data as CloudBackup;
      const users = get().users;
      const userIndex = users.findIndex((u) => u.id === currentUser.id);

      if (userIndex !== -1) {
        const updatedUsers = [...users];
        updatedUsers[userIndex] = backup.user;
        set({
          user: backup.user,
          users: updatedUsers,
          nutritionGoal: backup.nutritionGoal,
        });
        saveUsers(updatedUsers);
      } else {
        set({
          user: backup.user,
          nutritionGoal: backup.nutritionGoal,
        });
      }

      set((state) => ({
        dietRecords: [
          ...state.dietRecords.filter((r) => r.userId !== currentUser.id),
          ...backup.dietRecords,
        ],
      }));

      set((state) => ({
        foods: [
          ...state.foods.filter((f) => !(f.isCustom && f.userId === currentUser.id)),
          ...backup.customFoods,
        ],
      }));
    }

    return { success: result.success, message: result.message };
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

  getMeals: () => {
    return [...get().meals].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  getMealByValue: (value) => {
    return get().meals.find((m) => m.value === value);
  },

  addMeal: (meal) => {
    const newMeal: Meal = {
      ...meal,
      id: `meal_${Date.now().toString(36)}`,
      isDefault: false,
      sortOrder: get().meals.length + 1,
    };
    set((state) => {
      const updatedMeals = [...state.meals, newMeal];
      saveMeals(updatedMeals);
      return { meals: updatedMeals };
    });
  },

  updateMeal: (mealId, updates) => {
    set((state) => {
      const updatedMeals = state.meals.map((m) =>
        m.id === mealId ? { ...m, ...updates } : m
      );
      saveMeals(updatedMeals);
      return { meals: updatedMeals };
    });
  },

  deleteMeal: (mealId) => {
    const meal = get().meals.find((m) => m.id === mealId);
    if (!meal || meal.isDefault) {
      return false;
    }
    set((state) => {
      const updatedMeals = state.meals.filter((m) => m.id !== mealId);
      saveMeals(updatedMeals);
      return { meals: updatedMeals };
    });
    return true;
  },

  reorderMeals: (mealIds) => {
    set((state) => {
      const updatedMeals = mealIds.map((id, index) => {
        const meal = state.meals.find((m) => m.id === id);
        return meal ? { ...meal, sortOrder: index + 1 } : null;
      }).filter(Boolean) as Meal[];
      
      const remainingMeals = state.meals
        .filter((m) => !mealIds.includes(m.id))
        .map((m, index) => ({ ...m, sortOrder: updatedMeals.length + index + 1 }));
      
      const finalMeals = [...updatedMeals, ...remainingMeals];
      saveMeals(finalMeals);
      return { meals: finalMeals };
    });
  },

  resetMealsToDefault: () => {
    set(() => {
      saveMeals(DEFAULT_MEALS);
      return { meals: [...DEFAULT_MEALS] };
    });
  },
}));
