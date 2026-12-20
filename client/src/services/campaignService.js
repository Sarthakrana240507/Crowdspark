import API from "./api";

export const fetchCampaigns = (sort) =>
  API.get("/campaigns", { params: sort ? { sort } : {} });

export const fetchCampaignById = (id) => API.get(`/campaigns/${id}`);

export const createCampaign = (data) => API.post("/campaigns", data);

export const donateToCampaign = (campaignId, amount) =>
  API.post(`/campaigns/${campaignId}/donate`, { amount });

// --- Admin ---

export const fetchAdminCampaigns = (params = {}) =>
  API.get("/admin/campaigns", { params });

export const approveCampaignAdmin = (id) =>
  API.patch(`/admin/campaigns/${id}/approve`, {});

export const rejectCampaignAdmin = (id) =>
  API.patch(`/admin/campaigns/${id}/reject`, {});

export const verifyCampaignAdmin = (id) =>
  API.patch(`/admin/campaigns/${id}/verify`, {});

export const setVerificationStatusAdmin = (id, verificationStatus) =>
  API.patch(`/admin/campaigns/${id}/verification-status`, { verificationStatus });

export const deleteCampaignAdmin = (id) => API.delete(`/admin/campaigns/${id}`);
