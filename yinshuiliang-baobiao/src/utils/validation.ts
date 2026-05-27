import { APP_CONFIG } from '@/constants/config';

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
};

export const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (password.length < 6) {
    return { valid: false, message: '密码长度至少6位' };
  }
  if (password.length > 20) {
    return { valid: false, message: '密码长度不能超过20位' };
  }
  return { valid: true };
};

export const validateIntakeAmount = (amount: number): { valid: boolean; message?: string } => {
  if (amount < APP_CONFIG.minIntakeAmount) {
    return { valid: false, message: `饮水量最少为 ${APP_CONFIG.minIntakeAmount}ml` };
  }
  if (amount > APP_CONFIG.maxIntakeAmount) {
    return { valid: false, message: `单次饮水量最多为 ${APP_CONFIG.maxIntakeAmount}ml` };
  }
  return { valid: true };
};

export const validateDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

export const validateTime = (timeString: string): boolean => {
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(timeString);
};

export const validateNumber = (value: string, min?: number, max?: number): { valid: boolean; message?: string } => {
  const num = parseFloat(value);
  if (isNaN(num)) {
    return { valid: false, message: '请输入有效的数字' };
  }
  if (min !== undefined && num < min) {
    return { valid: false, message: `数值不能小于 ${min}` };
  }
  if (max !== undefined && num > max) {
    return { valid: false, message: `数值不能大于 ${max}` };
  }
  return { valid: true };
};

export const validateRequired = (value: string): { valid: boolean; message?: string } => {
  if (!value || value.trim() === '') {
    return { valid: false, message: '此项为必填项' };
  }
  return { valid: true };
};

export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const getValidationClass = (touched: boolean, error?: string): string => {
  if (!touched) return '';
  return error ? 'border-danger-500 focus:ring-danger-500' : 'border-success-500 focus:ring-success-500';
};
