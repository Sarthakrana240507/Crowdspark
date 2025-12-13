import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

const getAuthConfig = () => {
  const token = localStorage.getItem("token");
  return token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {};
};

export const fetchCampaigns = () => API.get("/campaigns");

export const fetchCampaignById = (id) => API.get(`/campaigns/${id}`);

export const createCampaign = (data) =>
  API.post("/campaigns", data, getAuthConfig());

export const donateToCampaign = async (campaignId, amount) => {
  const token = localStorage.getItem("token");
  return axios.post(
    `http://localhost:5000/api/campaigns/${campaignId}/donate`,
    { amount },
    token ? { headers: { Authorization: `Bearer ${token}` } } : {}
  );
};

export const fetchAllCampaignsForAdmin = () =>
  API.get("/campaigns/admin/campaigns", getAuthConfig());

export const approveCampaign = (id) =>
  API.patch(`/campaigns/admin/campaigns/${id}/approve`, {}, getAuthConfig());
