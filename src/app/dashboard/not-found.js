// app/dashboard/not-found.js
// The DASHBOARD 404 — renders INSIDE the dashboard layout (sidebar + navbar
// stay visible). Shown when a dashboard page calls notFound() — e.g. when a
// department/patient id doesn't exist. Just the content area, not full-screen.

import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <FileQuestion className="h-12 w-12 text-gray-300" />
      <p className="font-heading text-5xl font-black text-primary">404</p>
      <h1 className="text-lg font-semibold text-gray-900">This page doesn&apos;t exist</h1>
      <p className="text-sm text-gray-500 max-w-sm">
        The record or page you requested couldn&apos;t be found in the dashboard.
      </p>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
