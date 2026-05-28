export interface HealthScoreFactor {
  name: string;
  score: number;
  description: string;
}

export interface HealthScoreFactors {
  [key: string]: number;
}

export interface HealthScore {
  score: number;
  total: number;
  level: '优秀' | '良好' | '一般' | '较差' | '危险';
  factors: HealthScoreFactor[];
  suggestions: string[];
  lastUpdated: Date;
}

export interface HealthSuggestion {
  id: string;
  type: 'goal' | 'timing' | 'amount' | 'habit' | 'general';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionableSteps?: string[];
}

export interface HealthReport {
  id: string;
  userId: string;
  period: 'week' | 'month' | 'quarter' | 'year';
  startDate: Date;
  endDate: Date;
  avgDailyIntake: number;
  healthScore: HealthScore;
  analysisData: HealthAnalysisData;
  suggestions: HealthSuggestion[];
  generatedAt: Date;
}

export interface HealthAnalysisData {
  averageIntake: number;
  intakeVariability: number;
  peakIntakeHours: number[];
  lowIntakeHours: number[];
  longestDrySpell: number;
  averageIntakeInterval: number;
  bingeDrinkingEpisodes: number;
  dehydrationRisk: 'low' | 'medium' | 'high';
  habitConsistency: number;
  improvementAreas: string[];
  strengths: string[];
}

export interface AnomalyRecord {
  id: string;
  recordId: string;
  type: 'excessive' | 'insufficient' | 'irregular_timing' | 'unusual_pattern';
  severity: 'low' | 'medium' | 'high';
  description: string;
  suggestedAction: string;
  detectedAt: Date;
  resolved: boolean;
}

export interface HealthTrend {
  date: string;
  score: number;
  dailyIntake: number;
  goalCompletion: number;
}

export interface HabitPattern {
  avgDailyAmount: number;
  avgDailyCount: number;
  mostActiveHour: string;
  regularityScore: number;
  pattern: string;
  mostCommonTime: string;
  leastCommonTime: string;
  averageFrequency: number;
  typicalAmountPerIntake: number;
  weekendVsWeekday: {
    weekendAvg: number;
    weekdayAvg: number;
    difference: number;
  };
}

export interface RecommendedIntakeDetail {
  recommendedMl: number;
  rangeMin: number;
  rangeMax: number;
  bmi?: number;
  bmiCategory?: string;
  baseIntake: number;
  factors: {
    weight: { value: number; factor: number; description: string };
    activity?: { value: string; factor: number; description: string };
    climate?: { value: string; factor: number; description: string };
    gender?: { value: string; factor: number; description: string };
    age?: { value: number; factor: number; description: string };
    bmi?: { value: number; category: string; factor: number; description: string };
  };
  formula: string;
  standard: string;
}
