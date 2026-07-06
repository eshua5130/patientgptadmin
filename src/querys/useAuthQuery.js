// querys/useAuthQuery.js
// React Query hooks for auth.
//  - useMutation  = for ACTIONS that change things (login). Gives isPending/error.
//  - useQuery     = for FETCHING/reading data (the current user).

"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { userLogin, getMyProfile } from "@/apis/auth/loginApi";

// Login. Usage: const { mutate, isPending } = useUserLogin();
export const useUserLogin = () => {
  return useMutation({
    mutationFn: (data) => userLogin(data),
  });
};

// Fetch the logged-in user. `enabled` lets the caller turn it on/off
// (we only fetch when a token exists).
export const useMyProfile = (enabled = true) => {
  return useQuery({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
    enabled,
    retry: false,
    staleTime: 5 * 60 * 1000, // treat as fresh for 5 min
  });
};
