// querys/usePlatformRoleQuery.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-professional-toast";
import {
  fetchPlatformModules,
  fetchPlatformRoles,
  fetchPlatformRoleById,
  createPlatformRole,
  updatePlatformRole,
  deletePlatformRole,
} from "@/apis/platformRoleApi";

export const usePlatformModules = () => {
  return useQuery({
    queryKey: ["platformModules"],
    queryFn: fetchPlatformModules,
    staleTime: 1000 * 60 * 60, // Modules rarely change, keep stale for 1 hour
  });
};

export const usePlatformRoles = () => {
  return useQuery({
    queryKey: ["platformRoles"],
    queryFn: fetchPlatformRoles,
  });
};

export const usePlatformRole = (id) => {
  return useQuery({
    queryKey: ["platformRole", id],
    queryFn: () => fetchPlatformRoleById(id),
    enabled: !!id,
  });
};

export const useCreatePlatformRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPlatformRole,
    onSuccess: (data) => {
      // Invalidate the roles list so it refetches
      queryClient.invalidateQueries({ queryKey: ["platformRoles"] });
      toast.success("Role created", data?.message || "Platform role has been created successfully.");
    },
    onError: (error) => {
      toast.error(
        "Failed to create role",
        error?.response?.data?.message || "An error occurred while creating the role."
      );
    },
  });
};

export const useUpdatePlatformRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePlatformRole,
    onSuccess: (data, variables) => {
      // Invalidate both the list and the specific role being updated
      queryClient.invalidateQueries({ queryKey: ["platformRoles"] });
      queryClient.invalidateQueries({ queryKey: ["platformRole", variables.id] });
      toast.success("Role updated", data?.message || "Platform role has been updated successfully.");
    },
    onError: (error) => {
      toast.error(
        "Failed to update role",
        error?.response?.data?.message || "An error occurred while updating the role."
      );
    },
  });
};

export const useDeletePlatformRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePlatformRole,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["platformRoles"] });
      toast.success("Role deleted", data?.message || "Platform role has been deleted successfully.");
    },
    onError: (error) => {
      toast.error(
        "Failed to delete role",
        error?.response?.data?.message || "An error occurred while deleting the role."
      );
    },
  });
};
