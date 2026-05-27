import { create } from 'zustand';
import { User } from '@/types';

interface UserState {
  user: User | null;
  token: string | null;
  permissions: string[];
  login: (token: string, user: User, permissions: string[]) => void;
  logout: () => void;
  updateUser: (partial: Partial<User>) => void;
  hasPermission: (permission: string) => boolean;
}

const useUserStore = create<UserState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  permissions: [],
  login: (token, user, permissions) => {
    localStorage.setItem('token', token);
    set({ token, user, permissions });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null, permissions: [] });
  },
  updateUser: (partial) => {
    const currentUser = get().user;
    if (currentUser) {
      set({ user: { ...currentUser, ...partial } });
    }
  },
  hasPermission: (permission) => {
    const { permissions } = get();
    return permissions.includes(permission) || permissions.includes('*');
  },
}));

export default useUserStore;
