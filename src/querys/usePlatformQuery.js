import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchPlatformStats,
  fetchPlatformOrganizations,
  fetchSubscriptionRequests,
  approveSubscriptionRequest,
} from "@/apis/platformApi";

export const usePlatformStats = () => {
  return useQuery({
    queryKey: ["platformStats"],
    queryFn: fetchPlatformStats,
  });
};

export const usePlatformOrganizations = () => {
  return useQuery({
    queryKey: ["platformOrganizations"],
    queryFn: fetchPlatformOrganizations,
  });
};

export const useSubscriptionRequests = () => {
  return useQuery({
    queryKey: ["subscriptionRequests"],
    queryFn: fetchSubscriptionRequests,
  });
};

export const useApproveSubscriptionRequest = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, quotedAmount }) => approveSubscriptionRequest(id, quotedAmount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptionRequests"] });
    },
  });
};
