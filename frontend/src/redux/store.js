import { configureStore, createSlice } from '@reduxjs/toolkit';

const savedUser = (() => {
  try {
    const raw = localStorage.getItem('pv_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: localStorage.getItem('pv_access_token') || null,
    user: savedUser,
    diamondBalance: Number(localStorage.getItem('pv_diamonds') ?? 0),
    soundEnabled: true,
  },
  reducers: {
    setAuth(state, action) {
      state.token = action.payload.accessToken;
      state.user = action.payload.user;
      localStorage.setItem('pv_access_token', action.payload.accessToken);
      localStorage.setItem('pv_refresh_token', action.payload.refreshToken || '');
      localStorage.setItem('pv_user', JSON.stringify(action.payload.user));
      if (action.payload.diamondBalance != null) {
        state.diamondBalance = Number(action.payload.diamondBalance);
        localStorage.setItem('pv_diamonds', String(state.diamondBalance));
      }
    },
    setDiamondBalance(state, action) {
      state.diamondBalance = Number(action.payload) || 0;
      localStorage.setItem('pv_diamonds', String(state.diamondBalance));
    },
    toggleSound(state) {
      state.soundEnabled = !state.soundEnabled;
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.diamondBalance = 0;
      localStorage.removeItem('pv_access_token');
      localStorage.removeItem('pv_refresh_token');
      localStorage.removeItem('pv_user');
      localStorage.removeItem('pv_diamonds');
    },
  },
});

export const { setAuth, setDiamondBalance, toggleSound, logout } = authSlice.actions;

export const store = configureStore({
  reducer: { auth: authSlice.reducer },
});
