// store/uiStore.js
// Holds app-wide UI state. For now: the list of active toasts.
// (The old project also kept "confirmation dialog" state here — we add that
// with the Confirmation feature later.)

import { create } from "zustand";
import { devtools } from "zustand/middleware"
export const useUIStore = create(devtools((set) => ({
  // The list of toasts currently on screen
  toasts: [],

  // Add a toast. Returns its id (or null if it's a duplicate of a recent one).
  addToast: (toast) => {
    const id = toast.id || Math.random().toString(36).substr(2, 9);

    // Skip if the same title+description appeared in the last 2 seconds
    const now = Date.now();
    const isDuplicate = useUIStore.getState().toasts.some(
      (t) =>
        t.title === toast.title &&
        t.description === toast.description &&
        (!t.createdAt || now - t.createdAt < 2000)
    );
    if (isDuplicate) return null;

    const newToast = {
      id,
      title: toast.title,
      description: toast.description,
      variant: toast.variant || "info",
      duration: toast.duration || 5000,
      open: true,
      createdAt: now,
      ...toast,
    };

    // Keep at most 5 toasts, newest first
    set((state) => ({
      toasts: [newToast, ...state.toasts].slice(0, 5),
    }));

    return id;
  },

  updateToast: (id, data) =>
    set((state) => ({
      toasts: state.toasts.map((t) => (t.id === id ? { ...t, ...data } : t)),
    })),

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  clearAll: () => set({ toasts: [] }),

  // ---- Sidebar UI state ----
  sidebarCollapsed: false, // desktop: icon-only mode
  sidebarMobileOpen: false, // mobile: drawer open/closed
  toggleSidebarCollapsed: () =>
    set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarMobileOpen: (open) => set({ sidebarMobileOpen: open }),
}), { name: "uiStore" }));

export default useUIStore;
