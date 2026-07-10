import apiClient from "@/constants/EndPoints/apiClient";

// Dashboard Stats
export const fetchPlatformStats = async () => {
  const { data } = await apiClient.get("/platform/stats");
  return data.stats;
};

// Organizations
export const fetchPlatformOrganizations = async () => {
  const { data } = await apiClient.get("/platform/organizations");
  return data.organizations;
};

// Subscription Requests
export const fetchSubscriptionRequests = async () => {
  const { data } = await apiClient.get("/platform/subscription-requests");
  return data.requests;
};

export const approveSubscriptionRequest = async (id, quotedAmount) => {
  const { data } = await apiClient.put(`/platform/subscription-requests/${id}/approve`, {
    quotedAmount,
  });
  return data.request;
};
