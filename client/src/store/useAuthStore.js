import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api, apiRequest } from "../api/client";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,

      // Initialize session by verifying saved token with backend /api/auth/me
      initAuth: async () => {
        const { token } = get();
        if (!token) {
          set({ isLoading: false, isAuthenticated: false, user: null });
          return;
        }

        try {
          // Sync with localStorage for api/client headers
          localStorage.setItem("freshmart_token", token);
          const res = await api.auth.getMe();
          if (res?.success && res.user) {
            set({ user: res.user, isAuthenticated: true, isLoading: false });
          } else {
            get().logout();
          }
        } catch (err) {
          console.warn("Session verification notice:", err.message);
          get().logout();
        } finally {
          set({ isLoading: false });
        }
      },

      // Request 6-digit OTP code sent to email
      sendLoginCode: async (email) => {
        set({ error: null });
        const res = await api.auth.sendCode(email);
        return res;
      },

      // Verify OTP code and save session
      verifyLoginCode: async (email, code) => {
        set({ error: null });
        const res = await api.auth.verifyCode(email, code);
        if (res?.success && res.token) {
          localStorage.setItem("freshmart_token", res.token);
          set({
            user: res.user,
            token: res.token,
            isAuthenticated: true,
            isLoading: false,
          });
        }
        return res;
      },

      // Direct admin login for development testing
      devAdminLogin: async () => {
        set({ error: null, isLoading: true });
        try {
          const res = await apiRequest("/auth/dev-admin-login", {
            method: "POST",
          });
          if (res?.success && res.token) {
            localStorage.setItem("freshmart_token", res.token);
            set({
              user: res.user,
              token: res.token,
              isAuthenticated: true,
              isLoading: false,
            });
            return res;
          }
        } finally {
          set({ isLoading: false });
        }
      },

      // Logout and clear state
      logout: () => {
        localStorage.removeItem("freshmart_token");
        localStorage.removeItem("freshmart_user");
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      },
    }),
    {
      name: "freshmart_auth_storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

export default useAuthStore;
