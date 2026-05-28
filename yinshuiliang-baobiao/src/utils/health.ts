import { IntakeRecord, DailyStats, HealthScore, HealthScoreFactor, HealthAnalysisData, HealthSuggestion, AnomalyRecord, HabitPattern } from '@/types';
import { getHourFromDate, formatDate } from './date';
import { APP_CONFIG, HEALTH_SCORE_LEVELS } from '@/constants/config';
import { v4 as uuidv4 } from 'uuid';
import { RecommendedIntakeDetail } from '@/types/health';

export const calculateDailyStats = (records: IntakeRecord[], date: string, targetMl: number): DailyStats => {
  const dayRecords = records.filter(r => formatDate(r.intakeTime) === date);
  const totalAmount = dayRecords.reduce((sum, r) => sum + r.amountMl, 0);
  const completionRate = targetMl > 0 ? Math.min((totalAmount / targetMl) * 100, 100) : 0;
  
  const sortedRecords = [...dayRecords].sort((a, b) => new Date(a.intakeTime).getTime() - new Date(b.intakeTime).getTime());
  
  return {
    date,
    totalAmount,
    targetAmount: targetMl,
    completionRate,
    intakeCount: dayRecords.length,
    avgAmountPerIntake: dayRecords.length > 0 ? totalAmount / dayRecords.length : 0,
    firstIntakeTime: sortedRecords.length > 0 ? formatDate(sortedRecords[0].intakeTime, 'HH:mm') : undefined,
    lastIntakeTime: sortedRecords.length > 0 ? formatDate(sortedRecords[sortedRecords.length - 1].intakeTime, 'HH:mm') : undefined,
    records: dayRecords,
  };
};

export const getTodayRecords = (records: IntakeRecord[]): IntakeRecord[] => {
  const today = formatDate(new Date());
  return records.filter(r => formatDate(r.intakeTime) === today);
};

export const getTodayTotal = (records: IntakeRecord[]): number => {
  return getTodayRecords(records).reduce((sum, r) => sum + r.amountMl, 0);
};

export const getWeeklyStats = (records: IntakeRecord[]) => {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  
  const weekRecords = records.filter(r => new Date(r.intakeTime) >= weekStart);
  const todayRecords = getTodayRecords(records);
  
  const dailyStats: { [key: string]: number } = {};
  weekRecords.forEach(r => {
    const date = formatDate(r.intakeTime);
    dailyStats[date] = (dailyStats[date] || 0) + r.amountMl;
  });
  
  const total = Object.values(dailyStats).reduce((sum, v) => sum + v, 0);
  const daysWithData = Object.keys(dailyStats).length;
  
  return {
    total,
    averageDaily: daysWithData > 0 ? total / daysWithData : 0,
    daysWithData,
    todayCount: todayRecords.length,
    dailyStats,
  };
};

export const getMonthlyStats = (records: IntakeRecord[]) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  
  const monthRecords = records.filter(r => new Date(r.intakeTime) >= monthStart);
  
  const dailyStats: { [key: string]: number } = {};
  monthRecords.forEach(r => {
    const date = formatDate(r.intakeTime);
    dailyStats[date] = (dailyStats[date] || 0) + r.amountMl;
  });
  
  const total = Object.values(dailyStats).reduce((sum, v) => sum + v, 0);
  const daysWithData = Object.keys(dailyStats).length;
  
  return {
    total,
    averageDaily: daysWithData > 0 ? total / daysWithData : 0,
    daysWithData,
    dailyStats,
  };
};

export const calculateHealthScore = (records: IntakeRecord[], period: number = 7): HealthScore => {
  const now = new Date();
  const startDate = new Date(now.getTime() - period * 24 * 60 * 60 * 1000);
  
  const recentRecords = records.filter(r => new Date(r.intakeTime) >= startDate);
  
  const dailyStats: { [key: string]: number } = {};
  recentRecords.forEach(r => {
    const date = formatDate(r.intakeTime);
    dailyStats[date] = (dailyStats[date] || 0) + r.amountMl;
  });
  
  const dailyGoalCompletion = calculateGoalCompletionScore(Object.values(dailyStats));
  const regularityScore = calculateRegularityScore(recentRecords);
  const distributionScore = calculateDistributionScore(recentRecords);
  const avoidanceScore = calculateAvoidanceScore(recentRecords);
  
  const factors: HealthScoreFactor[] = [
    { name: '目标完成', score: dailyGoalCompletion, description: '每日饮水目标完成情况' },
    { name: '饮水规律', score: regularityScore, description: '饮水时间间隔的规律性' },
    { name: '时段分布', score: distributionScore, description: '饮水在一天中的分布情况' },
    { name: '避免暴饮', score: avoidanceScore, description: '避免短时间大量饮水' },
  ];
  
  const score = Math.round(
    dailyGoalCompletion * 0.4 +
    regularityScore * 0.3 +
    distributionScore * 0.2 +
    avoidanceScore * 0.1
  );
  
  const level = score >= 90 ? '优秀' :
                score >= 75 ? '良好' :
                score >= 60 ? '一般' :
                score >= 40 ? '较差' : '危险';
  
  const suggestions = generateHealthSuggestionsInternal(score, factors);
  
  return {
    score,
    total: score,
    level,
    factors,
    suggestions,
    lastUpdated: new Date(),
  };
};

const generateHealthSuggestionsInternal = (score: number, factors: HealthScoreFactor[]): string[] => {
  const suggestions: string[] = [];
  
  if (score < 60) {
    suggestions.push('您的饮水习惯需要改善，建议建立规律的饮水时间表');
  }
  
  const lowFactors = factors.filter(f => f.score < 70);
  lowFactors.forEach(factor => {
    if (factor.name === '目标完成') {
      suggestions.push('尝试设定每日提醒，帮助您完成饮水目标');
    } else if (factor.name === '饮水规律') {
      suggestions.push('建议每隔1-2小时喝一次水，保持规律的饮水习惯');
    } else if (factor.name === '时段分布') {
      suggestions.push('注意白天均匀饮水，避免集中在晚间大量饮水');
    } else if (factor.name === '避免暴饮') {
      suggestions.push('每次饮水建议控制在200-300ml，避免短时间大量饮水');
    }
  });
  
  if (suggestions.length === 0) {
    suggestions.push('您的饮水习惯非常好，继续保持！');
  }
  
  return suggestions;
};

const calculateGoalCompletionScore = (dailyTotals: number[]): number => {
  if (dailyTotals.length === 0) return 50;
  
  const target = APP_CONFIG.defaultDailyTarget;
  const completedDays = dailyTotals.filter(total => total >= target).length;
  const avgCompletion = dailyTotals.reduce((sum, total) => sum + Math.min(total / target, 1), 0) / dailyTotals.length;
  
  return Math.round((completedDays / dailyTotals.length) * 50 + avgCompletion * 50);
};

const calculateRegularityScore = (records: IntakeRecord[]): number => {
  if (records.length < 3) return 50;
  
  const sortedRecords = [...records].sort((a, b) => new Date(a.intakeTime).getTime() - new Date(b.intakeTime).getTime());
  
  const intervals: number[] = [];
  for (let i = 1; i < sortedRecords.length; i++) {
    const diff = new Date(sortedRecords[i].intakeTime).getTime() - new Date(sortedRecords[i - 1].intakeTime).getTime();
    intervals.push(diff / (1000 * 60 * 60));
  }
  
  if (intervals.length === 0) return 50;
  
  const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
  const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length;
  const stdDev = Math.sqrt(variance);
  
  const idealInterval = 2;
  const intervalScore = Math.max(0, 100 - Math.abs(avgInterval - idealInterval) * 20);
  const consistencyScore = Math.max(0, 100 - stdDev * 15);
  
  return Math.round((intervalScore + consistencyScore) / 2);
};

const calculateDistributionScore = (records: IntakeRecord[]): number => {
  if (records.length === 0) return 50;
  
  const hourlyDistribution: { [hour: number]: number } = {};
  records.forEach(r => {
    const hour = getHourFromDate(r.intakeTime);
    hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + r.amountMl;
  });
  
  const totalAmount = records.reduce((sum, r) => sum + r.amountMl, 0);
  const idealHours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const badHours = [22, 23, 0, 1, 2, 3, 4, 5];
  
  let goodAmount = 0;
  let badAmount = 0;
  
  Object.entries(hourlyDistribution).forEach(([hour, amount]) => {
    const h = parseInt(hour);
    if (idealHours.includes(h)) goodAmount += amount;
    if (badHours.includes(h)) badAmount += amount;
  });
  
  const goodRatio = totalAmount > 0 ? goodAmount / totalAmount : 0;
  const badRatio = totalAmount > 0 ? badAmount / totalAmount : 0;
  
  return Math.round(Math.max(0, Math.min(100, goodRatio * 100 - badRatio * 150)));
};

const calculateAvoidanceScore = (records: IntakeRecord[]): number => {
  if (records.length === 0) return 50;
  
  const dailyRecords: { [key: string]: IntakeRecord[] } = {};
  records.forEach(r => {
    const date = formatDate(r.intakeTime);
    if (!dailyRecords[date]) dailyRecords[date] = [];
    dailyRecords[date].push(r);
  });
  
  let penalty = 0;
  Object.values(dailyRecords).forEach(dayRecs => {
    const sorted = [...dayRecs].sort((a, b) => new Date(a.intakeTime).getTime() - new Date(b.intakeTime).getTime());
    
    for (let i = 0; i < sorted.length - 1; i++) {
      const diff = new Date(sorted[i + 1].intakeTime).getTime() - new Date(sorted[i].intakeTime).getTime();
      const diffHours = diff / (1000 * 60 * 60);
      
      if (diffHours < 0.5 && (sorted[i].amountMl + sorted[i + 1].amountMl) > 500) {
        penalty += 10;
      }
    }
    
    dayRecs.forEach(r => {
      if (r.amountMl > 500) {
        penalty += 5;
      }
    });
  });
  
  return Math.max(0, 100 - penalty);
};

export const calculateRecommendedDailyIntake = (
  weight: number,
  activityLevel: string,
  climate: string,
  gender?: string,
  age?: number,
  height?: number
): number => {
  let base = weight * 30;

  const activityMultipliers: { [key: string]: number } = {
    sedentary: 1.0,
    light: 1.1,
    moderate: 1.2,
    active: 1.3,
    veryActive: 1.4,
  };

  const climateMultipliers: { [key: string]: number } = {
    cold: 0.9,
    moderate: 1.0,
    warm: 1.1,
    hot: 1.2,
  };

  base *= activityMultipliers[activityLevel] || 1.0;
  base *= climateMultipliers[climate] || 1.0;

  if (gender === 'male') {
    base *= 1.05;
  } else if (gender === 'female') {
    base *= 0.95;
  }

  if (age !== undefined) {
    if (age < 18) {
      base *= 0.85;
    } else if (age >= 55) {
      base *= 0.9;
    }
  }

  if (height !== undefined && weight > 0) {
    const bmi = weight / ((height / 100) ** 2);
    if (bmi > 25) {
      base *= 1.05;
    } else if (bmi < 18.5) {
      base *= 0.95;
    }
  }

  return Math.round(base / 100) * 100;
};

export const calculateRecommendedIntakeDetail = (
  weight: number,
  activityLevel: string,
  climate: string,
  gender?: string,
  age?: number,
  height?: number
): RecommendedIntakeDetail => {
  const baseIntake = weight * 30;

  const activityMap: { [key: string]: { factor: number; label: string } } = {
    sedentary: { factor: 1.0, label: '久坐不动' },
    light: { factor: 1.1, label: '轻度活动' },
    moderate: { factor: 1.2, label: '中度活动' },
    active: { factor: 1.3, label: '高度活动' },
    veryActive: { factor: 1.4, label: '极高活动' },
  };

  const climateMap: { [key: string]: { factor: number; label: string } } = {
    cold: { factor: 0.9, label: '寒冷' },
    moderate: { factor: 1.0, label: '温和' },
    warm: { factor: 1.1, label: '温暖' },
    hot: { factor: 1.2, label: '炎热' },
  };

  const activityInfo = activityMap[activityLevel] || { factor: 1.0, label: '中等' };
  const climateInfo = climateMap[climate] || { factor: 1.0, label: '温和' };

  const activityFactor = activityInfo.factor;
  const climateFactor = climateInfo.factor;

  let genderFactor = 1.0;
  let genderLabel = '未指定';
  if (gender === 'male') {
    genderFactor = 1.05;
    genderLabel = '男性';
  } else if (gender === 'female') {
    genderFactor = 0.95;
    genderLabel = '女性';
  }

  let ageFactor = 1.0;
  if (age !== undefined) {
    if (age < 18) {
      ageFactor = 0.85;
    } else if (age >= 55) {
      ageFactor = 0.9;
    }
  }

  let bmiValue: number | undefined;
  let bmiCategoryValue: string | undefined;
  let bmiFactor = 1.0;
  if (height !== undefined && weight > 0) {
    bmiValue = parseFloat((weight / ((height / 100) ** 2)).toFixed(1));
    if (bmiValue > 25) {
      bmiCategoryValue = '偏胖';
      bmiFactor = 1.05;
    } else if (bmiValue >= 18.5) {
      bmiCategoryValue = '正常';
      bmiFactor = 1.0;
    } else {
      bmiCategoryValue = '偏瘦';
      bmiFactor = 0.95;
    }
  }

  const recommendedMl = Math.round(baseIntake * activityFactor * climateFactor * genderFactor * ageFactor * bmiFactor / 100) * 100;
  const rangeMin = Math.round(recommendedMl * 0.85 / 100) * 100;
  const rangeMax = Math.round(recommendedMl * 1.15 / 100) * 100;

  return {
    recommendedMl,
    rangeMin,
    rangeMax,
    bmi: bmiValue,
    bmiCategory: bmiCategoryValue,
    baseIntake,
    factors: {
      weight: {
        value: weight,
        factor: 1.0,
        description: `基础需水量 = ${weight}kg × 30ml/kg = ${baseIntake}ml`,
      },
      activity: {
        value: activityInfo.label,
        factor: activityFactor,
        description: `${activityInfo.label}(×${activityFactor})：${activityFactor > 1 ? '运动量较大，需增加水分补充' : activityFactor < 1 ? '运动量较小，适当减少' : '标准活动量'}`,
      },
      climate: {
        value: climateInfo.label,
        factor: climateFactor,
        description: `${climateInfo.label}气候(×${climateFactor})：${climateFactor > 1 ? '气温较高，出汗量增加' : climateFactor < 1 ? '气温较低，水分流失较慢' : '气温适中'}`,
      },
      gender: gender ? {
        value: genderLabel,
        factor: genderFactor,
        description: `${genderLabel}(×${genderFactor})：基于性别差异的代谢率调整`,
      } : undefined,
      age: age !== undefined ? {
        value: age,
        factor: ageFactor,
        description: `${age}岁(×${ageFactor})：${age < 18 ? '未成年人需水量相对较低' : age >= 55 ? '中老年需适当减少' : '成年人标准需水量'}`,
      } : undefined,
      bmi: bmiValue !== undefined ? {
        value: bmiValue,
        category: bmiCategoryValue || '未知',
        factor: bmiFactor,
        description: `BMI ${bmiValue}(${bmiCategoryValue})(×${bmiFactor})：${bmiCategoryValue === '偏胖' ? '体重偏重需增加代谢用水' : bmiCategoryValue === '偏瘦' ? '体重偏轻适当减少' : '体重正常，标准需水量'}`,
      } : undefined,
    },
    formula: `${baseIntake}ml × ${activityFactor} × ${climateFactor} × ${genderFactor} × ${ageFactor} × ${bmiFactor} = ${recommendedMl}ml`,
    standard: '依据中国居民膳食指南(2022)及WHO饮水建议，成人每日每公斤体重需水约30ml，结合活动量、气候、性别、年龄及BMI综合调整',
  };
};

export const detectAnomalies = (records: IntakeRecord[]): AnomalyRecord[] => {
  const anomalies: AnomalyRecord[] = [];
  
  records.forEach(record => {
    if (record.amountMl > 600) {
      anomalies.push({
        id: uuidv4(),
        recordId: record.id,
        type: 'excessive',
        severity: record.amountMl > 1000 ? 'high' : record.amountMl > 800 ? 'medium' : 'low',
        description: `单次饮水量 ${record.amountMl}ml 过多`,
        suggestedAction: '建议单次饮水量控制在200-300ml',
        detectedAt: new Date(),
        resolved: false,
      });
    }
  });
  
  const sortedRecords = [...records].sort((a, b) => new Date(a.intakeTime).getTime() - new Date(b.intakeTime).getTime());
  for (let i = 1; i < sortedRecords.length; i++) {
    const diff = new Date(sortedRecords[i].intakeTime).getTime() - new Date(sortedRecords[i - 1].intakeTime).getTime();
    if (diff < 30 * 60 * 1000 && sortedRecords[i].amountMl + sortedRecords[i - 1].amountMl > 500) {
      anomalies.push({
        id: uuidv4(),
        recordId: sortedRecords[i].id,
        type: 'unusual_pattern',
        severity: 'medium',
        description: '短时间内连续大量饮水',
        suggestedAction: '建议两次饮水间隔至少30分钟',
        detectedAt: new Date(),
        resolved: false,
      });
    }
  }
  
  return anomalies;
};

export const analyzeHabitPattern = (records: IntakeRecord[]): HabitPattern => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const recentRecords = records.filter(r => new Date(r.intakeTime) >= thirtyDaysAgo);
  
  const dailyStats: { [key: string]: { amount: number; count: number } } = {};
  const hourlyStats: { [hour: number]: number } = {};
  
  recentRecords.forEach(r => {
    const date = formatDate(r.intakeTime);
    const hour = getHourFromDate(r.intakeTime);
    
    if (!dailyStats[date]) {
      dailyStats[date] = { amount: 0, count: 0 };
    }
    dailyStats[date].amount += r.amountMl;
    dailyStats[date].count += 1;
    
    hourlyStats[hour] = (hourlyStats[hour] || 0) + 1;
  });
  
  const daysWithData = Object.keys(dailyStats).length;
  const totalAmount = Object.values(dailyStats).reduce((sum, d) => sum + d.amount, 0);
  const totalCount = Object.values(dailyStats).reduce((sum, d) => sum + d.count, 0);
  
  const avgDailyAmount = daysWithData > 0 ? Math.round(totalAmount / daysWithData) : 0;
  const avgDailyCount = daysWithData > 0 ? Math.round(totalCount / daysWithData) : 0;
  
  let mostActiveHour = '未确定';
  let maxCount = 0;
  Object.entries(hourlyStats).forEach(([hour, count]) => {
    if (count > maxCount) {
      maxCount = count;
      mostActiveHour = `${hour}:00-${parseInt(hour) + 1}:00`;
    }
  });
  
  const sortedRecords = [...recentRecords].sort((a, b) => new Date(a.intakeTime).getTime() - new Date(b.intakeTime).getTime());
  let regularityScore = 100;
  if (sortedRecords.length > 3) {
    const intervals: number[] = [];
    for (let i = 1; i < sortedRecords.length; i++) {
      const diff = new Date(sortedRecords[i].intakeTime).getTime() - new Date(sortedRecords[i - 1].intakeTime).getTime();
      intervals.push(diff / (1000 * 60 * 60));
    }
    const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
    const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);
    regularityScore = Math.max(0, 100 - Math.round(stdDev * 10));
  }
  
  let pattern = '正常模式';
  if (avgDailyAmount < 1000) {
    pattern = '饮水不足';
  } else if (avgDailyCount < 4) {
    pattern = '饮水次数偏少';
  } else if (regularityScore < 60) {
    pattern = '饮水不规律';
  }
  
  return {
    avgDailyAmount,
    avgDailyCount,
    mostActiveHour,
    regularityScore,
    pattern,
    mostCommonTime: mostActiveHour,
    leastCommonTime: '未分析',
    averageFrequency: avgDailyCount,
    typicalAmountPerIntake: avgDailyCount > 0 ? Math.round(avgDailyAmount / avgDailyCount) : 0,
    weekendVsWeekday: {
      weekendAvg: 0,
      weekdayAvg: 0,
      difference: 0,
    },
  };
};

export const generateHealthSuggestions = (
  healthScore: HealthScore,
  anomalies: AnomalyRecord[],
  habitPattern: HabitPattern
): HealthSuggestion[] => {
  const suggestions: HealthSuggestion[] = [];
  
  if (healthScore.score < 70) {
    suggestions.push({
      id: uuidv4(),
      type: 'goal',
      priority: 'high',
      title: '提升每日饮水量',
      description: `您目前的健康评分为 ${healthScore.score} 分，建议增加每日饮水量以达到推荐目标。`,
      actionableSteps: ['设定每小时提醒', '随身携带水杯', '餐前饮水'],
    });
  }
  
  if (anomalies.length > 0) {
    suggestions.push({
      id: uuidv4(),
      type: 'amount',
      priority: 'medium',
      title: '注意控制单次饮水量',
      description: `检测到 ${anomalies.length} 次异常饮水行为，建议单次饮水量控制在 200-300ml。`,
      actionableSteps: ['使用小容量水杯', '小口慢饮', '避免暴饮'],
    });
  }
  
  if (habitPattern.regularityScore < 70) {
    suggestions.push({
      id: uuidv4(),
      type: 'timing',
      priority: 'medium',
      title: '建立规律的饮水习惯',
      description: '您的饮水规律性评分较低，建议建立固定的饮水时间表。',
      actionableSteps: ['设置定时提醒', '工作间隙饮水', '饭后饮水'],
    });
  }
  
  if (suggestions.length === 0) {
    suggestions.push({
      id: uuidv4(),
      type: 'general',
      priority: 'low',
      title: '继续保持良好习惯',
      description: '您的饮水习惯非常健康，继续保持！',
    });
  }
  
  return suggestions;
};
