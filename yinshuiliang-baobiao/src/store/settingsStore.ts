import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ToastMessage } from '@/types';

interface SettingsStore {
  settings: {
    theme: 'light' | 'dark' | 'auto';
    language: 'zh-CN' | 'en';
    notifications: boolean;
    darkMode: boolean;
    autoResetDaily: boolean;
    autoResetTime: string;
  };
  toasts: ToastMessage[];
  
  updateSettings: (settings: Partial<SettingsStore['settings']>) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: {
        theme: 'light',
        language: 'zh-CN',
        notifications: true,
        darkMode: false,
        autoResetDaily: true,
        autoResetTime: '00:00',
      },
      toasts: [],

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      addToast: (toast) => {
        const id = Math.random().toString(36).substr(2, 9);
        const newToast = { ...toast, id };
        set((state) => ({ toasts: [...state.toasts, newToast] }));
        
        if (toast.duration !== 0) {
          setTimeout(() => {
            set((state) => ({
              toasts: state.toasts.filter((t) => t.id !== id),
            }));
          }, toast.duration || 3000);
        }
      },

      removeToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      clearToasts: () => set({ toasts: [] }),
    }),
    {
      name: 'water-settings-storage',
      partialize: (state) => ({
        settings: state.settings,
      }),
    }
  )
);
