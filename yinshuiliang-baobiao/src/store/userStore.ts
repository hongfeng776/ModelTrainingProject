import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, ResetPasswordCredentials } from '@/types';
import { v4 as uuidv4 } from 'uuid';

const GUEST_DATA_EXPIRY_DAYS = 7;

interface UserStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<boolean>;
  loginWithPhone: (phone: string, password: string) => Promise<boolean>;
  loginAsGuest: () => Promise<boolean>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<boolean>;
  registerWithPhone: (name: string, phone: string, password: string) => Promise<boolean>;
  resetPassword: (credentials: ResetPasswordCredentials) => Promise<boolean>;
  sendVerifyCode: (email?: string, phone?: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profile: Partial<User['profile']>) => void;
  updateUser: (user: Partial<User>) => void;
  checkGuestExpiry: () => boolean;
  migrateGuestToRegistered: (name: string, email: string, password: string) => Promise<boolean>;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      loginWithEmail: async (email, password) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const mockUser: User = {
          id: uuidv4(),
          type: 'registered',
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

      loginWithPhone: async (phone, password) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const mockUser: User = {
          id: uuidv4(),
          type: 'registered',
          phone: phone,
          name: `用户${phone.slice(-4)}`,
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

      loginAsGuest: async () => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 300));

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + GUEST_DATA_EXPIRY_DAYS);

        const guestUser: User = {
          id: uuidv4(),
          type: 'guest',
          name: '游客用户',
          role: 'user',
          profile: {
            weight: 65,
            activityLevel: 'moderate',
            climate: 'moderate',
          },
          guestExpiresAt: expiresAt,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        set({
          user: guestUser,
          isAuthenticated: true,
          isLoading: false,
        });

        return true;
      },

      registerWithEmail: async (name, email, password) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const mockUser: User = {
          id: uuidv4(),
          type: 'registered',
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

      registerWithPhone: async (name, phone, password) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const mockUser: User = {
          id: uuidv4(),
          type: 'registered',
          phone: phone,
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

      resetPassword: async (credentials) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 600));
        set({ isLoading: false });
        return credentials.verifyCode === '123456';
      },

      sendVerifyCode: async (email, phone) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        console.log('验证码已发送至:', email || phone);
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

      checkGuestExpiry: () => {
        const user = get().user;
        if (user?.type === 'guest' && user.guestExpiresAt) {
          const now = new Date();
          const expiry = new Date(user.guestExpiresAt);
          if (now > expiry) {
            set({
              user: null,
              isAuthenticated: false,
            });
            return true;
          }
        }
        return false;
      },

      migrateGuestToRegistered: async (name, email, password) => {
        set({ isLoading: true });
        await new Promise(resolve => setTimeout(resolve, 800));

        const currentUser = get().user;
        if (currentUser?.type !== 'guest') {
          set({ isLoading: false });
          return false;
        }

        const registeredUser: User = {
          ...currentUser,
          type: 'registered',
          name: name,
          email: email,
          guestExpiresAt: undefined,
          updatedAt: new Date(),
        };

        set({
          user: registeredUser,
          isLoading: false,
        });

        return true;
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
