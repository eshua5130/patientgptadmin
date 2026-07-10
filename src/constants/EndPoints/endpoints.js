export const ENDPOINTS = {
  // -------------------------
  // Auth & User Endpoints
  // -------------------------
  LOGIN: "/platform/auth/login",
  // REGISTER: "/auth/register",
  REFRESH_TOKEN: "/platform/auth/refresh",
  LOGOUT: "/platform/auth/logout",
  GET_USER_PROFILE: "/platform/auth/me",

  // -------------------------
  // Department Endpoints
  // -------------------------
  // GET_ALL_DEPARTMENTS: "/departments",
  // // For dynamic URLs, use a function that takes the ID as an argument
  // GET_DEPARTMENT_BY_ID: (id) => `/departments/${id}`,
  // CREATE_DEPARTMENT: "/departments",
  // UPDATE_DEPARTMENT: (id) => `/departments/${id}`,
  // DELETE_DEPARTMENT: (id) => `/departments/${id}`,

  // -------------------------
  // Platform Role Endpoints
  // -------------------------
  PLATFORM_ROLE_MODULES: "/platform/roles/modules",
  GET_PLATFORM_ROLES: "/platform/roles",
  GET_PLATFORM_ROLE_BY_ID: (id) => `/platform/roles/${id}`,
  CREATE_PLATFORM_ROLE: "/platform/roles",
  UPDATE_PLATFORM_ROLE: (id) => `/platform/roles/${id}`,
  DELETE_PLATFORM_ROLE: (id) => `/platform/roles/${id}`,

  // Add more endpoints here as you build new features...
};
