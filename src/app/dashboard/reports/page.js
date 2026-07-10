export const metadata = {
  title: "Reports & Analytics | PatientGPT",
  description: "System audit logs and reports",
};

export default function ReportsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-emerald-900">Reports & Analytics</h2>
      </div>
      <div className="p-8 text-center text-gray-500 bg-white rounded-xl shadow-sm border border-emerald-100">
        <p>Audit logs and business usage reports will go here.</p>
      </div>
    </div>
  );
}
