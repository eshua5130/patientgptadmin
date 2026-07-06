// store/authStore.js
// Global "who is logged in" state, powered by Zustand.
// Simplified version — holds profile/role/permissions + setAuth/logout.
// (The old project also tracked modules/dashboards/business store; we add
// role & permission gating later, once basic login works.)

import { create } from "zustand";
import { devtools } from "zustand/middleware"
// The empty/logged-out shape. Reused by logout() to reset everything.
const initialState = {
  profile: null, // the logged-in user object (name, email, id, ...)
  role: null, // the user's role (e.g. "admin")
  permissions: {}, // what the user is allowed to do (filled in later)
  isInitialized: false, // has the app finished checking who's logged in?
  isLoading: true, // are we still checking? (true until first setAuth/logout)
};

export const useAuthStore = create(devtools((set) => ({
  ...initialState,

  // Called after login (or after fetching the current user) to store the user.
  setAuth: (data) =>
    set((state) => ({
      ...state,
      profile: data.profile ?? state.profile,
      role: data.role ?? data.profile?.role ?? state.role,
      permissions: data.permissions ?? state.permissions,
      isInitialized: true,
      isLoading: false,
    })),

  // Update just the profile (e.g. after editing account details).
  setProfile: (profile) => set((state) => ({ ...state, profile })),

  // Log out: reset state, clear stored credentials, and (optionally) redirect.
  logout: (redirectPath = "/") => {
    set({ ...initialState, isLoading: false });

    if (typeof window !== "undefined") {
      localStorage.clear();
      sessionStorage.clear();
      if (redirectPath) window.location.href = redirectPath;
    }
  },
}), { name: "authStore" }));

export default useAuthStore;
