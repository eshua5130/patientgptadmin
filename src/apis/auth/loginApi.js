// apis/auth/loginApi.js
// The raw API calls for auth. These just talk to the backend and return data.
// (The React Query hook in querys/useAuthQuery.js wraps these.)

import apiClient from "@/constants/EndPoints/apiClient";
import { ENDPOINTS } from "@/constants/EndPoints/endpoints";

// POST { email, password } -> expects the backend to return a token + user.
export const userLogin = async (credentials) => {
  const { data } = await apiClient.post(ENDPOINTS.LOGIN, credentials);
  return data;
};

// Fetch the currently logged-in user (used later by the auth initializer).
export const getMyProfile = async () => {
  const { data } = await apiClient.get(ENDPOINTS.GET_USER_PROFILE);
  return data;
};
