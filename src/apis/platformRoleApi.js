// apis/platformRoleApi.js
import apiClient from "@/constants/EndPoints/apiClient";
import { ENDPOINTS } from "@/constants/EndPoints/endpoints";

export const fetchPlatformModules = async () => {
  const { data } = await apiClient.get(ENDPOINTS.PLATFORM_ROLE_MODULES);
  return data;
};

export const fetchPlatformRoles = async () => {
  const { data } = await apiClient.get(ENDPOINTS.GET_PLATFORM_ROLES);
  console.log("dflata form role is ", data)
  return data;
};

export const fetchPlatformRoleById = async (id) => {
  const { data } = await apiClient.get(ENDPOINTS.GET_PLATFORM_ROLE_BY_ID(id));
  return data;
};

export const createPlatformRole = async (roleData) => {
  const { data } = await apiClient.post(ENDPOINTS.CREATE_PLATFORM_ROLE, roleData);
  return data;
};

export const updatePlatformRole = async ({ id, data }) => {
  const response = await apiClient.patch(ENDPOINTS.UPDATE_PLATFORM_ROLE(id), data);
  return response.data;
};

export const deletePlatformRole = async (id) => {
  const response = await apiClient.delete(ENDPOINTS.DELETE_PLATFORM_ROLE(id));
  return response.data;
};
