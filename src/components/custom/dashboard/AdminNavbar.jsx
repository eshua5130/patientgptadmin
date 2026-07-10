"use client";

// components/custom/dashboard/AdminNavbar.jsx
// Top bar: mobile hamburger (opens the sidebar drawer) + page title + user + logout.

import { LogOut, Menu, Bell } from "lucide-react";
import useAuthStore from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import { Button } from "@/components/ui/button";

export default function AdminNavbar() {
  const profile = useAuthStore((s) => s.profile);
  const logout = useAuthStore((s) => s.logout);
  const setMobileOpen = useUIStore((s) => s.setSidebarMobileOpen);

  const displayName = profile?.name || profile?.email || "Admin";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header className="h-16 bg-white border-b border-emerald-100 flex items-center justify-between px-4 sm:px-6 shrink-0">
      <div className="flex items-center gap-3">
        {/* Hamburger — mobile only, opens the sidebar drawer */}
        <button
          onClick={() => setMobileOpen(true)}
          className="md:hidden text-gray-500 hover:text-emerald-700 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        {/* <h1 className="font-heading text-lg font-semibold text-gray-900">
          Admin Panel
        </h1> */}
      </div>

      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <button className="relative p-2 text-gray-500 hover:text-emerald-700 transition-colors rounded-full hover:bg-emerald-50" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          {/* Notification indicator dot */}
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 border border-white"></span>
        </button>

        <div className="text-right leading-tight hidden sm:block">
          <p className="text-sm font-medium text-gray-900">{displayName}</p>
          <p className="text-xs text-gray-500">{profile?.role || "Administrator"}</p>
        </div>
        <div className="h-9 w-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold">
          {initial}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => logout("/login")}
          className="gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
