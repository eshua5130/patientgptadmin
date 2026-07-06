"use client";

// lib/auth/AuthInitializer.jsx
// Runs on every page load. Its job:
//   1. If a token exists → fetch the current user and fill the auth store.
//   2. If NO token and you're on a protected page → kick you to /login.
//   3. If logged in and sitting on /login → send you to /dashboard.
//
// IMPORTANT: token/localStorage is browser-only. Reading it during the server
// render (or the very first client render) causes a HYDRATION MISMATCH, because
// the server has no localStorage. So we gate all token logic behind `hydrated`,
// which is false until the component has mounted in the browser.

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMyProfile } from "@/querys/useAuthQuery";
import useAuthStore from "@/store/authStore";
import { publicRoutes } from "@/lib/auth/publicRoutes";
import Loader from "@/components/custom/common/Loader";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || localStorage.getItem("keycloakToken");
}

export default function AuthInitializer({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const profile = useAuthStore((s) => s.profile);

  // false on the server + first client render; true only after mount.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const isPublicRoute = publicRoutes.includes(pathname);
  // Only read the token once we're safely on the client.
  const hasToken = hydrated ? !!getToken() : false;

  // Fetch the user only if we have a token but no profile yet.
  const { data, isLoading } = useMyProfile(hasToken && !profile);

  // Store the user when it arrives.
  useEffect(() => {
    if (data) {
      const user = data.user || data.profile || data; // ⚠️ adjust to your backend
      setAuth({ profile: user, role: user?.role });
    }
  }, [data, setAuth]);

  // GUARD: no token + protected page → login. (Only after hydration.)
  useEffect(() => {
    if (hydrated && !hasToken && !isPublicRoute) {
      router.replace("/login");
    }
  }, [hydrated, hasToken, isPublicRoute, router]);

  // NICETY: logged in but on /login → go to dashboard.
  useEffect(() => {
    if (hydrated && profile && pathname === "/login") {
      router.replace("/dashboard");
    }
  }, [hydrated, profile, pathname, router]);

  // Until the client has mounted, render the SAME thing the server rendered
  // (a loader) so hydration matches. Then apply the real auth logic.
  if (!hydrated) {
    return <Loader message="Loading..." />;
  }

  // Verifying an existing session.
  if (hasToken && !profile && isLoading) {
    return <Loader message="Checking your session..." />;
  }

  return children;
}
