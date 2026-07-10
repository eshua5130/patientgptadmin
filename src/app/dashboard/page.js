// app/dashboard/page.js
"use client";

import { CreditCard, Activity, DollarSign, Wallet } from "lucide-react";
import { StatsBar } from "@/components/custom/common/StatsBar";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { usePlatformStats } from "@/querys/usePlatformQuery";

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

export default function DashboardPage() {
  const { data: statsData, isLoading } = usePlatformStats();

  if (isLoading) {
    return <div className="p-8">Loading dashboard stats...</div>;
  }

  const activeSubscriptions = statsData?.activeSubscriptions || 0;
  const freeTrials = statsData?.freeTrials || 0;
  const totalRevenue = statsData?.totalRevenue || 0;
  const monthlyRevenue = statsData?.monthlyRevenue || 0;

  const stats = [
    { label: "Active Subscriptions", value: activeSubscriptions, icon: Activity, color: "emerald" },
    { label: "Free Trials", value: freeTrials, icon: CreditCard, color: "blue" },
    { label: "Monthly Revenue", value: `₹${monthlyRevenue.toLocaleString('en-IN')}`, icon: DollarSign, color: "amber" },
    { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: Wallet, color: "teal" },
  ];

  const revenueData = [
    { name: 'Subscription Fees', value: totalRevenue > 0 ? totalRevenue : 1 }, // Fallback to 1 so chart isn't empty if 0
  ];

  const customerData = [
    { name: 'Active Clinics', value: activeSubscriptions },
    { name: 'Free Trials', value: freeTrials },
  ];

  return (
    <div className="space-y-8 p-2">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-800">Platform Overview</h1>
        <p className="text-sm text-slate-500">Global performance and revenue metrics for your SaaS</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-700 mb-4">Revenue Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={revenueData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {revenueData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Chart */}
        <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-700 mb-4">Customer Growth</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={customerData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {customerData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
