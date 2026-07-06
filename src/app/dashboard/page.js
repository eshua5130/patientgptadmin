// app/dashboard/page.js
// The /dashboard home. This is where login lands. It renders INSIDE the
// dashboard layout (sidebar + navbar), so this file is just the page body.

"use client";

import { Users, Building2, CalendarDays, Stethoscope } from "lucide-react";
import { StatsBar } from "@/components/custom/common/StatsBar";

export default function DashboardPage() {
  // Dummy numbers for now — real data comes from APIs when you build features.
  const stats = [
    { label: "Patients", value: 1248, icon: Users, color: "blue" },
    { label: "Departments", value: 12, icon: Building2, color: "emerald" },
    { label: "Doctors", value: 86, icon: Stethoscope, color: "teal" },
    { label: "Appointments", value: 342, icon: CalendarDays, color: "amber" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Welcome to your admin panel</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <StatsBar
            key={s.label}
            index={i}
            label={s.label}
            value={s.value}
            icon={s.icon}
            color={s.color}
          />
        ))}
      </div>
    </div>
  );
}
