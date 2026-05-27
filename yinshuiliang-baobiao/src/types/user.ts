export type UserRole = 'user' | 'admin' | 'enterprise';
export type UserType = 'guest' | 'registered';

export interface User {
  id: string;
  type: UserType;
  email?: string;
  phone?: string;
  name: string;
  avatar?: string;
  role: UserRole;
  profile?: {
    gender?: 'male' | 'female' | 'other';
    age?: number;
    height?: number;
    weight?: number;
    birthday?: string;
    activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
    climate?: 'cold' | 'moderate' | 'warm' | 'hot';
  };
  guestExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  id: string;
  userId: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  weight?: number;
  height?: number;
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: 'zh-CN' | 'en';
  notifications: {
    enabled: boolean;
    soundEnabled: boolean;
    browserNotification: boolean;
  };
  units: {
    volume: 'ml' | 'oz' | 'cup';
  };
}

export interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  token: string | null;
}

export interface LoginCredentials {
  email?: string;
  phone?: string;
  password: string;
}

export interface RegisterCredentials {
  email?: string;
  phone?: string;
  password: string;
  name: string;
}

export interface ResetPasswordCredentials {
  email?: string;
  phone?: string;
  newPassword: string;
  verifyCode: string;
}
