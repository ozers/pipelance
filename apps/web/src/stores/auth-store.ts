import { create } from 'zustand';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  serviceType?: string | null;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  setAuth: (user: AuthUser, token: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  loading: true,
  setAuth: (user, token) => {
    localStorage.setItem('token', token);
    set({ user, token, loading: false });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, loading: false });
  },
  setLoading: (loading) => set({ loading }),
}));
