import { User } from '@/types';

export const calculateBMR = (user: User): number => {
  const { gender, weight, height, age } = user;
  
  if (gender === 'male') {
    return Math.round(88.362 + 13.397 * weight + 4.799 * height - 5.677 * age);
  } else {
    return Math.round(447.593 + 9.247 * weight + 3.098 * height - 4.33 * age);
  }
};

export const calculateTDEE = (user: User): number => {
  const bmr = calculateBMR(user);
  return Math.round(bmr * user.activityLevel);
};

export const calculateNutrientGoals = (
  tdee: number
): {
  protein: number;
  fat: number;
  carbs: number;
} => {
  const proteinCalories = tdee * 0.2;
  const fatCalories = tdee * 0.25;
  const carbsCalories = tdee * 0.55;

  return {
    protein: Math.round(proteinCalories / 4),
    fat: Math.round(fatCalories / 9),
    carbs: Math.round(carbsCalories / 4),
  };
};

export const calculateBMI = (weight: number, height: number): number => {
  const heightInMeters = height / 100;
  return Math.round((weight / (heightInMeters * heightInMeters)) * 10) / 10;
};

export const getBMIStatus = (bmi: number): { status: string; color: string } => {
  if (bmi < 18.5) {
    return { status: '偏瘦', color: '#3B82F6' };
  } else if (bmi < 24) {
    return { status: '正常', color: '#10B981' };
  } else if (bmi < 28) {
    return { status: '偏胖', color: '#F59E0B' };
  } else {
    return { status: '肥胖', color: '#EF4444' };
  }
};

export const calculateDailyProgress = (
  current: number,
  goal: number
): {
  percentage: number;
  remaining: number;
  status: 'normal' | 'warning' | 'exceed';
} => {
  const percentage = Math.min(Math.round((current / goal) * 100), 100);
  const remaining = goal - current;

  let status: 'normal' | 'warning' | 'exceed' = 'normal';
  if (remaining < 0) {
    status = 'exceed';
  } else if (remaining < goal * 0.1) {
    status = 'warning';
  }

  return { percentage, remaining: Math.max(remaining, 0), status };
};

export const calculateMealNutrition = (foods: {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  quantity: number;
  servingSize: number;
}[]): {
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
} => {
  return foods.reduce(
    (acc, food) => {
      const multiplier = food.quantity / food.servingSize;
      return {
        totalCalories: acc.totalCalories + Math.round(food.calories * multiplier),
        totalProtein: acc.totalProtein + Math.round(food.protein * multiplier * 10) / 10,
        totalFat: acc.totalFat + Math.round(food.fat * multiplier * 10) / 10,
        totalCarbs: acc.totalCarbs + Math.round(food.carbs * multiplier * 10) / 10,
      };
    },
    { totalCalories: 0, totalProtein: 0, totalFat: 0, totalCarbs: 0 }
  );
};
