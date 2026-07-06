// app/(public)/login/page.js
// The /login route. "(public)" is a route GROUP — it organizes files without
// changing the URL, so this page is still at /login. It renders the form.

import LoginForm from "@/AdminPages/Login/LoginForm";

export const metadata = {
  title: "Login — PatientGPT Admin",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-green-100 p-4">
      <div className="w-full max-w-md bg-card text-card-foreground rounded-3xl shadow-xl shadow-green-900/5 border border-green-100 p-8 space-y-6 transform transition-all hover:scale-[1.01] hover:shadow-2xl hover:shadow-green-900/10 duration-300 animate-in fade-in slide-in-from-bottom-4 ease-out">
        <div className="text-center space-y-2">
          <h1 className="font-heading text-3xl font-bold text-gray-900">
            Admin Login
          </h1>
          <p className="text-base text-gray-500">Sign in to your dashboard</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
