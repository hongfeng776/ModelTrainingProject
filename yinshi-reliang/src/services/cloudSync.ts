import { User, DietRecord, NutritionGoal, Food } from '@/types';

const CLOUD_STORAGE_PREFIX = 'diet-cloud-';
const SYNC_STATUS_KEY = `${CLOUD_STORAGE_PREFIX}sync-status`;

export interface SyncStatus {
  lastSyncTime: string | null;
  isSyncing: boolean;
  hasPendingChanges: boolean;
}

export interface CloudBackup {
  userId: string;
  timestamp: string;
  version: string;
  user: User;
  dietRecords: DietRecord[];
  nutritionGoal: NutritionGoal;
  customFoods: Food[];
}

const mockNetworkDelay = (ms: number = 800) => new Promise((resolve) => setTimeout(resolve, ms));

export const getSyncStatus = (userId: string): SyncStatus => {
  try {
    const saved = localStorage.getItem(`${SYNC_STATUS_KEY}-${userId}`);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load sync status:', e);
  }
  return {
    lastSyncTime: null,
    isSyncing: false,
    hasPendingChanges: false,
  };
};

export const saveSyncStatus = (userId: string, status: Partial<SyncStatus>) => {
  try {
    const current = getSyncStatus(userId);
    const updated = { ...current, ...status };
    localStorage.setItem(`${SYNC_STATUS_KEY}-${userId}`, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save sync status:', e);
  }
};

export const uploadToCloud = async (
  userId: string,
  data: {
    user: User;
    dietRecords: DietRecord[];
    nutritionGoal: NutritionGoal;
    customFoods: Food[];
  }
): Promise<{ success: boolean; message: string }> => {
  saveSyncStatus(userId, { isSyncing: true });
  await mockNetworkDelay(1200);

  try {
    const backup: CloudBackup = {
      userId,
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      ...data,
    };
    localStorage.setItem(`${CLOUD_STORAGE_PREFIX}backup-${userId}`, JSON.stringify(backup));
    saveSyncStatus(userId, {
      isSyncing: false,
      lastSyncTime: new Date().toISOString(),
      hasPendingChanges: false,
    });
    return { success: true, message: '云端同步成功' };
  } catch (e) {
    saveSyncStatus(userId, { isSyncing: false });
    return { success: false, message: '云端同步失败，请稍后重试' };
  }
};

export const downloadFromCloud = async (
  userId: string
): Promise<{ success: boolean; message: string; data?: CloudBackup }> => {
  saveSyncStatus(userId, { isSyncing: true });
  await mockNetworkDelay(1000);

  try {
    const saved = localStorage.getItem(`${CLOUD_STORAGE_PREFIX}backup-${userId}`);
    if (saved) {
      const backup = JSON.parse(saved) as CloudBackup;
      saveSyncStatus(userId, {
        isSyncing: false,
        lastSyncTime: new Date().toISOString(),
      });
      return { success: true, message: '数据恢复成功', data: backup };
    }
    saveSyncStatus(userId, { isSyncing: false });
    return { success: false, message: '云端暂无备份数据' };
  } catch (e) {
    saveSyncStatus(userId, { isSyncing: false });
    return { success: false, message: '数据恢复失败' };
  }
};

export const uploadAvatar = async (
  userId: string,
  file: File
): Promise<{ success: boolean; message: string; url?: string }> => {
  await mockNetworkDelay(600);

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      resolve({ success: true, message: '头像上传成功', url: base64 });
    };
    reader.onerror = () => {
      resolve({ success: false, message: '头像上传失败' });
    };
    reader.readAsDataURL(file);
  });
};

export const markPendingChanges = (userId: string) => {
  saveSyncStatus(userId, { hasPendingChanges: true });
};

export const getBackupList = async (
  userId: string
): Promise<{ timestamp: string; version: string }[]> => {
  await mockNetworkDelay(300);
  const saved = localStorage.getItem(`${CLOUD_STORAGE_PREFIX}backup-${userId}`);
  if (saved) {
    const backup = JSON.parse(saved) as CloudBackup;
    return [{ timestamp: backup.timestamp, version: backup.version }];
  }
  return [];
};
