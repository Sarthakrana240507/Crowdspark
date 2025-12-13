import React, { useEffect, useState } from "react";
import {
  fetchAllCampaignsForAdmin,
  approveCampaign,
} from "../services/campaignService";

const AdminPanel = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCampaigns = async () => {
    try {
      const { data } = await fetchAllCampaignsForAdmin();
      setCampaigns(data);
      setLoading(false);
    } catch (err) {
      console.error("Error loading admin campaigns:", err);
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveCampaign(id);
      loadCampaigns();
    } catch (err) {
      console.error("Error approving campaign:", err);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  if (loading) return <p className="p-4">Loading campaigns...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Admin Panel</h1>
      {campaigns.length === 0 ? (
        <p>No campaigns found.</p>
      ) : (
        <div className="space-y-4">
          {campaigns.map((c) => (
            <div
              key={c._id}
              className="p-4 border rounded shadow-md flex justify-between items-center"
            >
              <div>
                <h2 className="text-xl font-bold">{c.title}</h2>
                <p className="text-gray-600">Goal: ₹{c.goalAmount}</p>
                <p>Status: <strong>{c.status}</strong></p>
              </div>

              {!c.isApproved ? (
                <button
                  onClick={() => handleApprove(c._id)}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Approve
                </button>
              ) : (
                <span className="text-green-600 font-semibold">Approved</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
