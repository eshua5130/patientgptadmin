export const ENDPOINTS = {
  // -------------------------
  // Auth & User Endpoints
  // -------------------------
  LOGIN: "/auth/login",
  // REGISTER: "/auth/register",
  REFRESH_TOKEN: "/auth/refresh",
  LOGOUT: "/auth/logout",
  GET_USER_PROFILE: "/auth/me",

  // -------------------------
  // Department Endpoints
  // -------------------------
  GET_ALL_DEPARTMENTS: "/departments",
  // For dynamic URLs, use a function that takes the ID as an argument
  GET_DEPARTMENT_BY_ID: (id) => `/departments/${id}`,
  CREATE_DEPARTMENT: "/departments",
  UPDATE_DEPARTMENT: (id) => `/departments/${id}`,
  DELETE_DEPARTMENT: (id) => `/departments/${id}`,

  // Add more endpoints here as you build new features...
};
