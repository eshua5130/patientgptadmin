// app/loading.js
// The GLOBAL loading UI. Next.js shows this automatically while any top-level
// route is loading (it wraps pages in a Suspense boundary for you).
// Reuses our shared Loader.

import Loader from "@/components/custom/common/Loader";

export default function Loading() {
  return <Loader message="Loading..." />;
}
