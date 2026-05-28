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

export type UnitType = 'weight' | 'count' | 'volume' | 'portion';

export interface FoodUnit {
  value: string;
  label: string;
  type: UnitType;
  allowsDecimal: boolean;
}

export const FOOD_UNITS: FoodUnit[] = [
  { value: 'g', label: '克', type: 'weight', allowsDecimal: true },
  { value: 'kg', label: '千克', type: 'weight', allowsDecimal: true },
  { value: 'ml', label: '毫升', type: 'volume', allowsDecimal: true },
  { value: 'l', label: '升', type: 'volume', allowsDecimal: true },
  { value: 'piece', label: '个', type: 'count', allowsDecimal: false },
  { value: 'slice', label: '片', type: 'count', allowsDecimal: false },
  { value: 'portion', label: '份', type: 'portion', allowsDecimal: false },
  { value: 'bottle', label: '瓶', type: 'count', allowsDecimal: false },
  { value: 'bowl', label: '碗', type: 'portion', allowsDecimal: false },
  { value: 'cup', label: '杯', type: 'volume', allowsDecimal: true },
  { value: 'spoon', label: '勺', type: 'portion', allowsDecimal: true },
  { value: 'plate', label: '盘', type: 'portion', allowsDecimal: false },
];

export interface UnitConversion {
  unit: string;
  toGram: number;
}

export interface Food {
  id: string;
  name: string;
  pinyin?: string;
  alias?: string[];
  category: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber?: number;
  cholesterol?: number;
  sodium?: number;
  potassium?: number;
  calcium?: number;
  iron?: number;
  servingSize: number;
  unit: string;
  image?: string;
  isCustom?: boolean;
  isOfficial?: boolean;
  dataSource?: string;
  userId?: string;
  defaultUnit?: string;
  unitConversions?: UnitConversion[];
  minQuantity?: number;
  maxQuantity?: number;
  warningThreshold?: number;
  baseWeightPerUnit?: number;
}

export interface Meal {
  id: string;
  value: string;
  label: string;
  icon: string;
  isDefault: boolean;
  sortOrder: number;
  reminderTime?: string;
  description?: string;
}

export type MealType = string;

export type RecordItemStatus = 'normal' | 'editing' | 'deleting' | 'voided';

export interface DietRecordItem {
  id: string;
  foodId: string;
  foodName: string;
  foodCategory?: string;
  foodImage?: string;
  quantity: number;
  unit: string;
  originalQuantity: number;
  originalUnit: string;
  baseWeightInGrams: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  status?: RecordItemStatus;
  voidedAt?: string;
  createdAt?: string;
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

export type MealDistribution = Record<string, number>;

export const FOOD_CATEGORIES = [
  '主食',
  '蔬菜',
  '肉类',
  '水产',
  '水果',
  '零食',
  '饮品',
  '调味品',
] as const;

export type FoodCategory = typeof FOOD_CATEGORIES[number];

export const FOOD_CATEGORY_META: Record<FoodCategory, { icon: string; color: string; description: string }> = {
  '主食': { icon: '🍚', color: 'bg-amber-100 text-amber-800', description: '谷薯类及主食制品' },
  '蔬菜': { icon: '🥬', color: 'bg-green-100 text-green-800', description: '新鲜蔬菜及菌菇' },
  '肉类': { icon: '🥩', color: 'bg-red-100 text-red-800', description: '畜禽肉及蛋类' },
  '水产': { icon: '🐟', color: 'bg-blue-100 text-blue-800', description: '鱼虾蟹贝等水产品' },
  '水果': { icon: '🍎', color: 'bg-pink-100 text-pink-800', description: '新鲜水果及干果' },
  '零食': { icon: '🍪', color: 'bg-orange-100 text-orange-800', description: '零食、糕点、糖果' },
  '饮品': { icon: '🥤', color: 'bg-cyan-100 text-cyan-800', description: '饮料、奶类、酒类' },
  '调味品': { icon: '🧂', color: 'bg-stone-100 text-stone-800', description: '调料、酱料、油脂' },
};

export const ACTIVITY_LEVELS = [
  { value: 1.2, label: '久坐不动', description: '几乎不运动' },
  { value: 1.375, label: '轻度活动', description: '每周运动1-3天' },
  { value: 1.55, label: '中度活动', description: '每周运动3-5天' },
  { value: 1.725, label: '高强度活动', description: '每周运动6-7天' },
];

export const DEFAULT_MEALS: Meal[] = [
  { id: 'default_breakfast', value: 'breakfast', label: '早餐', icon: '🌅', isDefault: true, sortOrder: 1, reminderTime: '08:00', description: '早上的第一餐' },
  { id: 'default_lunch', value: 'lunch', label: '午餐', icon: '☀️', isDefault: true, sortOrder: 2, reminderTime: '12:30', description: '中午的正餐' },
  { id: 'default_dinner', value: 'dinner', label: '晚餐', icon: '🌙', isDefault: true, sortOrder: 3, reminderTime: '18:30', description: '晚上的正餐' },
  { id: 'default_snack', value: 'snack', label: '加餐', icon: '🍎', isDefault: true, sortOrder: 4, reminderTime: '15:00', description: '两餐之间的补充餐' },
];

export const MEAL_TYPES: { value: MealType; label: string; icon: string }[] = [
  { value: 'breakfast', label: '早餐', icon: '🌅' },
  { value: 'lunch', label: '午餐', icon: '☀️' },
  { value: 'dinner', label: '晚餐', icon: '🌙' },
  { value: 'snack', label: '加餐', icon: '🍎' },
];
