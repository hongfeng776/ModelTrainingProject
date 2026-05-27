import { useUserStore, useIntakeStore } from '@/store';

export const GUEST_DATA_EXPIRY_DAYS = 7;

export const checkAndCleanExpiredGuestData = (): boolean => {
  const userStore = useUserStore.getState();
  const intakeStore = useIntakeStore.getState();

  const isExpired = userStore.checkGuestExpiry();
  
  if (isExpired) {
    intakeStore.clearAllData();
    localStorage.removeItem('water-intake-storage');
    localStorage.removeItem('water-user-storage');
    return true;
  }

  return false;
};

export const getGuestRemainingDays = (): number | null => {
  const user = useUserStore.getState().user;
  
  if (user?.type !== 'guest' || !user.guestExpiresAt) {
    return null;
  }

  const now = new Date();
  const expiry = new Date(user.guestExpiresAt);
  const diffTime = expiry.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return Math.max(0, diffDays);
};

export const formatGuestExpiryWarning = (): string | null => {
  const remainingDays = getGuestRemainingDays();
  
  if (remainingDays === null) {
    return null;
  }

  if (remainingDays === 0) {
    return '您的游客数据即将过期，请尽快注册账号以永久保存数据';
  }

  if (remainingDays <= 3) {
    return `您的游客数据将在 ${remainingDays} 天后过期，注册账号可永久保存数据`;
  }

  return null;
};
