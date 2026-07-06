// app/not-found.js
// The GLOBAL 404 — shown for any unmatched URL across the whole app
// (e.g. /random-page). Full-screen, standalone.

import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-gray-50 p-6 text-center">
      
      {/* Animated Joker Image - Smooth Hover Float */}
      <div className="relative w-72 h-72 sm:w-96 sm:h-96 mb-4 transform hover:-translate-y-4 hover:scale-105 transition-all duration-1000 ease-in-out">
        <Image 
          src="/joker-404.png" 
          alt="404 Joker" 
          fill
          className="object-contain drop-shadow-xl"
        />
      </div>

      <div className="space-y-2">
        <p className="font-heading text-7xl sm:text-8xl font-black text-primary">404</p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">Oops! Page not found</h1>
      </div>

      <p className="text-base text-gray-500 max-w-sm">
        Looks like the joker stole this page! The URL you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      
      <Link
        href="/dashboard"
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3 text-base font-semibold text-primary-foreground hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
