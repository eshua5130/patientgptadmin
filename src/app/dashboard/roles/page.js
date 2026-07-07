import RolesList from "@/AdminPages/Roles/RolesList";

export const metadata = {
  title: "Platform Roles | PatientGPT",
  description: "Manage platform roles and permissions",
};

export default function RolesPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-emerald-900">Platform Roles</h2>
      </div>
      <RolesList />
    </div>
  );
}
