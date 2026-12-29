import { create } from 'zustand';
import api from '../services/api';

let pendingSessionPromise = null;

export const useGameStore = create((set) => ({
  user: null,
  token: localStorage.getItem('kh_token'),
  soundEnabled: true,

  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),

  setAuth: (token, user) => {
    localStorage.setItem('kh_token', token);
    set({ token, user });
  },

  loadProfile: async () => {
    const token = localStorage.getItem('kh_token');
    if (!token) return null;
    try {
      const { data } = await api.get('/player/profile');
      set({ user: data });
      return data;
    } catch {
      localStorage.removeItem('kh_token');
      set({ token: null, user: null });
      return null;
    }
  },

  ensureSession: async () => {
    if (pendingSessionPromise) return pendingSessionPromise;

    pendingSessionPromise = (async () => {
      const token = localStorage.getItem('kh_token');
      if (token) {
        try {
          const { data } = await api.get('/player/profile');
          set({ token, user: data });
          return data;
        } catch {
          localStorage.removeItem('kh_token');
          set({ token: null, user: null });
        }
      }
      const { data } = await api.post('/auth/guest');
      localStorage.setItem('kh_token', data.token);
      set({ token: data.token, user: data.user });
      return data.user;
    })();

    try {
      return await pendingSessionPromise;
    } finally {
      pendingSessionPromise = null;
    }
  },

  updateUserPatch: (patch) =>
    set((s) => ({ user: s.user ? { ...s.user, ...patch } : s.user })),
}));
