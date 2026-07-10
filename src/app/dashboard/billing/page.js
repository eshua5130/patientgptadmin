export const metadata = {
  title: "Billing & Payments | PatientGPT",
  description: "Manage platform billing and Razorpay payments",
};

export default function BillingPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-emerald-900">Billing & Payments</h2>
      </div>
      <div className="p-8 text-center text-gray-500 bg-white rounded-xl shadow-sm border border-emerald-100">
        <p>Billing, payments history, and invoices will go here.</p>
      </div>
    </div>
  );
}
