// app/dashboard/layout.js
// The dashboard SHELL. Every page under /dashboard/* renders inside here,
// so the Sidebar + Navbar stay put while only {children} changes.

import Sidebar from "@/components/custom/dashboard/Sidebar";
import AdminNavbar from "@/components/custom/dashboard/AdminNavbar";

export default function DashboardLayout({ children }) {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Left: fixed sidebar */}
      <Sidebar />

      {/* Right: navbar on top, scrollable page content below */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminNavbar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
