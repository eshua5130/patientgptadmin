export const metadata = {
  title: "Platform Users | PatientGPT",
  description: "Manage system wide platform users",
};

export default function PlatformUsersPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-emerald-900">Platform Users</h2>
      </div>
      <div className="p-8 text-center text-gray-500 bg-white rounded-xl shadow-sm border border-emerald-100">
        <p>Platform users directory will go here.</p>
      </div>
    </div>
  );
}
