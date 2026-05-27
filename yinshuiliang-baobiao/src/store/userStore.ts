import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface UserStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profile: Partial<User['profile']>) => void;
  updateUser: (user: Partial<User>) => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const mockUser: User = {
          id: uuidv4(),
          email: email,
          name: email.split('@')[0],
          role: 'user',
          profile: {
            weight: 65,
            activityLevel: 'moderate',
            climate: 'moderate',
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        set({
          user: mockUser,
          isAuthenticated: true,
          isLoading: false,
        });

        return true;
      },

      register: async (name, email, password) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const mockUser: User = {
          id: uuidv4(),
          email: email,
          name: name,
          role: 'user',
          profile: {
            weight: 65,
            activityLevel: 'moderate',
            climate: 'moderate',
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        set({
          user: mockUser,
          isAuthenticated: true,
          isLoading: false,
        });

        return true;
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
        });
      },

      updateProfile: (profileUpdates) => {
        set((state) => ({
          user: state.user ? {
            ...state.user,
            profile: { ...state.user.profile, ...profileUpdates },
            updatedAt: new Date(),
          } : null,
        }));
      },

      updateUser: (userUpdates) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userUpdates, updatedAt: new Date() } : null,
        }));
      },
    }),
    {
      name: 'water-user-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
