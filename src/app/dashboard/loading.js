// app/dashboard/loading.js
// The DASHBOARD loading UI. Renders INSIDE the dashboard layout (sidebar +
// navbar stay visible), so only the content area shows this while a dashboard
// page loads. A simple skeleton feels faster than a spinner for content pages.

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Title placeholder */}
      <div className="space-y-2">
        <div className="h-7 w-48 bg-gray-200 rounded" />
        <div className="h-4 w-64 bg-gray-100 rounded" />
      </div>

      {/* Stat tiles placeholder */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 bg-gray-100 rounded-xl border" />
        ))}
      </div>

      {/* Table placeholder */}
      <div className="h-64 bg-gray-100 rounded-xl border" />
    </div>
  );
}
