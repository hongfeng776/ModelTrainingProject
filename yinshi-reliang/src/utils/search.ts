import { Food, FoodCategory } from '@/types';

export function getPinyinInitials(pinyin?: string): string {
  if (!pinyin) return '';
  return pinyin
    .split(/\s+/)
    .map(word => word.charAt(0).toLowerCase())
    .join('');
}

export function calculateSearchScore(food: Food, keyword: string): number {
  let score = 0;
  const lowerKeyword = keyword.toLowerCase().trim();
  const lowerName = food.name.toLowerCase();
  const lowerPinyin = (food.pinyin || '').toLowerCase();
  const pinyinInitials = getPinyinInitials(food.pinyin);

  if (lowerName === lowerKeyword) {
    score += 100;
  } else if (lowerName.startsWith(lowerKeyword)) {
    score += 80;
  } else if (lowerName.includes(lowerKeyword)) {
    score += 50;
  }

  if (lowerPinyin === lowerKeyword) {
    score += 90;
  } else if (lowerPinyin.startsWith(lowerKeyword)) {
    score += 70;
  } else if (lowerPinyin.includes(lowerKeyword)) {
    score += 40;
  }

  if (pinyinInitials === lowerKeyword) {
    score += 85;
  } else if (pinyinInitials.startsWith(lowerKeyword)) {
    score += 65;
  } else if (pinyinInitials.includes(lowerKeyword)) {
    score += 35;
  }

  if (food.alias) {
    for (const alias of food.alias) {
      const lowerAlias = alias.toLowerCase();
      if (lowerAlias === lowerKeyword) {
        score += 95;
      } else if (lowerAlias.startsWith(lowerKeyword)) {
        score += 75;
      } else if (lowerAlias.includes(lowerKeyword)) {
        score += 45;
      }
    }
  }

  if (food.isOfficial) {
    score += 5;
  }

  return score;
}

export function tokenizeKeyword(keyword: string): string[] {
  const trimmed = keyword.trim();
  if (!trimmed) return [];

  const tokens: string[] = [];
  tokens.push(trimmed);

  const subTokens = trimmed.split(/[\s,，、]+/).filter(t => t.length > 0);
  if (subTokens.length > 1) {
    tokens.push(...subTokens);
  }

  if (trimmed.length > 2) {
    for (let i = 2; i <= trimmed.length; i++) {
      tokens.push(trimmed.substring(0, i));
    }
  }

  return [...new Set(tokens)];
}

export function fuzzySearchFoods(foods: Food[], keyword: string): Food[] {
  if (!keyword.trim()) {
    return foods;
  }

  const lowerKeyword = keyword.toLowerCase().trim();
  const tokens = tokenizeKeyword(lowerKeyword);

  const scoredFoods = foods.map(food => {
    let maxScore = 0;
    for (const token of tokens) {
      const score = calculateSearchScore(food, token);
      if (score > maxScore) {
        maxScore = score;
      }
    }
    return { food, score: maxScore };
  });

  return scoredFoods
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.food);
}

export function getSearchSuggestions(foods: Food[], keyword: string, limit: number = 10): { value: string; label: string; category: string; isOfficial: boolean }[] {
  if (!keyword.trim()) return [];

  const results = fuzzySearchFoods(foods, keyword).slice(0, limit);
  
  return results.map(food => ({
    value: food.id,
    label: food.name,
    category: food.category,
    isOfficial: !!food.isOfficial,
  }));
}

export function getHotSearches(): string[] {
  return [
    '米饭', '鸡蛋', '牛奶', '苹果', '鸡胸肉',
    '西兰花', '番茄', '香蕉', '豆腐', '牛肉',
    '面条', '面包', '黄瓜', '土豆', '三文鱼',
  ];
}

const SEARCH_HISTORY_KEY = 'food_search_history';
const MAX_HISTORY = 20;

export function getSearchHistory(): string[] {
  try {
    const saved = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load search history:', e);
  }
  return [];
}

export function addToSearchHistory(keyword: string): void {
  if (!keyword.trim()) return;

  try {
    let history = getSearchHistory();
    history = history.filter(item => item.toLowerCase() !== keyword.toLowerCase());
    history.unshift(keyword);
    history = history.slice(0, MAX_HISTORY);
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save search history:', e);
  }
}

export function clearSearchHistory(): void {
  try {
    localStorage.removeItem(SEARCH_HISTORY_KEY);
  } catch (e) {
    console.error('Failed to clear search history:', e);
  }
}

export function removeFromSearchHistory(keyword: string): void {
  try {
    let history = getSearchHistory();
    history = history.filter(item => item.toLowerCase() !== keyword.toLowerCase());
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to remove search history:', e);
  }
}

export function getCategoryCount(foods: Food[], category: FoodCategory): number {
  return foods.filter(f => f.category === category).length;
}

export function getCategoryStatsWithCount(foods: Food[]): Record<FoodCategory, { count: number; color: string }> {
  const stats: any = {};
  const categories: FoodCategory[] = ['主食', '蔬菜', '肉类', '水产', '水果', '零食', '饮品', '调味品'];
  
  for (const cat of categories) {
    stats[cat] = {
      count: getCategoryCount(foods, cat),
    };
  }
  
  return stats;
}

export function quickFilterByInitial(foods: Food[], initial: string): Food[] {
  const lowerInitial = initial.toLowerCase();
  return foods.filter(food => {
    const pinyinInitials = getPinyinInitials(food.pinyin);
    return pinyinInitials.startsWith(lowerInitial) || 
           food.name.charAt(0).toLowerCase() === lowerInitial;
  });
}

export const ALPHABET_INDEX = ['#', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
