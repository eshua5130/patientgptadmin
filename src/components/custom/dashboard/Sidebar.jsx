"use client";

// components/custom/dashboard/Sidebar.jsx
// Responsive sidebar (emerald theme):
//   - Desktop: collapsible to icon-only (state in uiStore.sidebarCollapsed)
//   - Mobile:  slides in as a drawer with a dark overlay (uiStore.sidebarMobileOpen)
// Edit the MENU array to change links.

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  Stethoscope,
  CalendarDays,
  Settings,
  ShieldCheck,
  CreditCard,
  FileText,
  UserCog,
  BellRing,
  ChevronLeft,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";
import useAuthStore from "@/store/authStore";

const MENU_GROUPS = [
  {
    group: "CORE MANAGEMENT",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, moduleCode: "DASHBOARD" },
      { label: "Organizations", href: "/dashboard/organizations", icon: Building2, moduleCode: "ORGANIZATIONS" },
      { label: "Platform Users", href: "/dashboard/platform-users", icon: Users, moduleCode: "PLATFORM_USERS" },
      { label: "Roles & Permissions", href: "/dashboard/roles", icon: ShieldCheck, moduleCode: "PLATFORM_ROLES" },
    ],
  },
  {
    group: "SUBSCRIPTIONS & REQUESTS",
    items: [
      { label: "Subscription Requests", href: "/dashboard/subscription-requests", icon: BellRing, moduleCode: "SUBSCRIPTION_REQUESTS" },
    ],
  },
  {
    group: "BILLING & FINANCE",
    items: [
      { label: "Payments", href: "/dashboard/billing", icon: CreditCard, moduleCode: "BILLING" },
    ],
  },
  {
    group: "ANALYTICS & REPORTING",
    items: [
      { label: "Reports", href: "/dashboard/reports", icon: FileText, moduleCode: "REPORTS" },
    ],
  },
  {
    group: "SYSTEM ADMINISTRATION",
    items: [
      { label: "Admin Users", href: "/dashboard/admin-users", icon: UserCog, moduleCode: "ADMIN_USERS" },
      { label: "Settings", href: "/dashboard/settings", icon: Settings, moduleCode: "SETTINGS" },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleCollapsed = useUIStore((s) => s.toggleSidebarCollapsed);
  const mobileOpen = useUIStore((s) => s.sidebarMobileOpen);
  const setMobileOpen = useUIStore((s) => s.setSidebarMobileOpen);
  const profile = useAuthStore((s) => s.profile);

  const filteredGroups = MENU_GROUPS.map((group) => {
    const filteredItems = group.items.filter((item) => {
      const adminData = profile?.admin || profile; // Fallback in case auth store changes
      if (!item.moduleCode) return true;
      if (adminData?.isSuperAdmin) return true;
      return !!adminData?.permissions?.[item.moduleCode]?.view;
    });
    return { ...group, items: filteredItems };
  }).filter((group) => group.items.length > 0);

  return (
    <>
      {/* Dark overlay behind the mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed md:static inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-emerald-100 shadow-xl md:shadow-none transition-all duration-300 ease-in-out font-[family-name:var(--font-roboto)]",
          // mobile: slide in/out
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "md:translate-x-0",
          // width: full on mobile drawer, collapsible on desktop
          "w-64",
          collapsed ? "md:w-20" : "md:w-64"
        )}
      >
        {/* Brand header with gradient logo */}
        <div className="h-16 flex items-center gap-2 px-4 border-b border-emerald-100 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-400 flex items-center justify-center shadow-sm shrink-0 p-1.5">
            <Image
              src="/logoicon.svg"
              alt="Selfeey"
              width={24}
              height={24}
              className="h-full w-full object-contain"
            />
          </div>
          {!collapsed && (
            <span className="font-heading text-lg font-bold text-emerald-900 truncate drop-shadow-sm">
              PatientGPT
            </span>
          )}
          {/* Close button (mobile only) */}
          <button
            onClick={() => setMobileOpen(false)}
            className="ml-auto md:hidden text-gray-400 hover:text-gray-600"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {filteredGroups.map((group, idx) => (
            <div key={idx} className="space-y-1">
              {!collapsed && (
                <p className="px-3 text-xs font-semibold text-emerald-800/70 tracking-wider uppercase mb-2">
                  {group.group}
                </p>
              )}
              {group.items.map(({ label, href, icon: Icon }) => {
                const active =
                  pathname === href ||
                  (href !== "/dashboard" && pathname.startsWith(href));

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)} // close drawer after tap (mobile)
                    title={collapsed ? label : undefined} // tooltip when collapsed
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                      active
                        ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-sm shadow-emerald-500/30"
                        : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700",
                      collapsed && "md:justify-center md:px-0"
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className={cn(collapsed && "md:hidden")}>{label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Collapse toggle (desktop only) */}
        <div className="p-3 border-t border-emerald-100 hidden md:block">
          <button
            onClick={toggleCollapsed}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
          >
            <ChevronLeft
              className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")}
            />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
