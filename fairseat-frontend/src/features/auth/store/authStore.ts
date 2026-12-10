import { create } from 'zustand';
import { type UserProfile } from '../../../types';

interface AuthState {
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  user: UserProfile | null;
  deviceBound: boolean;

  // Actions
  setAuthenticated: (user: UserProfile) => void;
  setUnauthenticated: () => void;
  setBootstrapping: (value: boolean) => void;
  setDeviceBound: (value: boolean) => void;
  updateUser: (updates: Partial<UserProfile>) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isBootstrapping: true,
  user: null,
  deviceBound: false,

  setAuthenticated: (user) =>
    set({ isAuthenticated: true, user, isBootstrapping: false }),

  setUnauthenticated: () =>
    set({ isAuthenticated: false, user: null, isBootstrapping: false }),

  setBootstrapping: (value) => set({ isBootstrapping: value }),

  setDeviceBound: (value) => set({ deviceBound: value }),

  updateUser: (updates) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    })),
}));
