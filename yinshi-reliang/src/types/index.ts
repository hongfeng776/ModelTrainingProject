export interface User {
  id: string;
  username: string;
  nickname: string;
  email: string;
  password: string;
  avatar?: string;
  gender: 'male' | 'female';
  age: number;
  height: number;
  weight: number;
  activityLevel: number;
  bmi?: number;
  targetWeight?: number;
  createdAt: string;
}

export interface Food {
  id: string;
  name: string;
  category: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber?: number;
  servingSize: number;
  unit: string;
  image?: string;
  isCustom?: boolean;
  userId?: string;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface DietRecordItem {
  id: string;
  foodId: string;
  foodName: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface DietRecord {
  id: string;
  userId: string;
  recordDate: string;
  mealType: MealType;
  items: DietRecordItem[];
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
  createdAt: string;
}

export interface NutritionGoal {
  id: string;
  userId: string;
  targetCalories: number;
  targetProtein: number;
  targetFat: number;
  targetCarbs: number;
  startDate: string;
}

export interface RecipeIngredient {
  name: string;
  quantity: string;
  unit: string;
}

export interface RecipeNutrition {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Recipe {
  id: string;
  name: string;
  description: string;
  image: string;
  ingredients: RecipeIngredient[];
  steps: string[];
  nutrition: RecipeNutrition;
  difficulty: Difficulty;
  cookTime: number;
  tags: string[];
  isFavorite?: boolean;
}

export type AlertType = 'warning' | 'error' | 'success' | 'info';

export interface Alert {
  id: string;
  userId: string;
  type: AlertType;
  title: string;
  message: string;
  date: string;
  isRead: boolean;
}

export interface DailyStats {
  date: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface MealDistribution {
  breakfast: number;
  lunch: number;
  dinner: number;
  snack: number;
}

export const FOOD_CATEGORIES = [
  '谷薯类',
  '蔬菜类',
  '水果类',
  '肉蛋类',
  '奶制品',
  '豆制品',
  '坚果类',
  '油脂类',
  '饮料类',
  '调味品类',
];

export const ACTIVITY_LEVELS = [
  { value: 1.2, label: '久坐不动', description: '几乎不运动' },
  { value: 1.375, label: '轻度活动', description: '每周运动1-3天' },
  { value: 1.55, label: '中度活动', description: '每周运动3-5天' },
  { value: 1.725, label: '高强度活动', description: '每周运动6-7天' },
];

export const MEAL_TYPES: { value: MealType; label: string; icon: string }[] = [
  { value: 'breakfast', label: '早餐', icon: '🌅' },
  { value: 'lunch', label: '午餐', icon: '☀️' },
  { value: 'dinner', label: '晚餐', icon: '🌙' },
  { value: 'snack', label: '加餐', icon: '🍎' },
];
