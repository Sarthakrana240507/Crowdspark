import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const CampaignModeration = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchCampaigns = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    if (!token) {
      setError("⚠️ No token found. Please log in.");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get("/api/admin/campaigns", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCampaigns(res.data);
      setError("");
    } catch (err) {
      console.error("Campaign fetch error:", err);
      setError("❌ Failed to fetch campaigns.");
    } finally {
      setLoading(false);
    }
  };

  const approveCampaign = async (id) => {
    const confirmAction = window.confirm("✅ Approve this campaign?");
    if (!confirmAction) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("⚠️ No token found. Please log in.");
      return;
    }

    setActionLoading(true);
    try {
      await axios.patch(
        `/api/admin/campaigns/${id}/approve`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success("🎉 Campaign approved!");
      fetchCampaigns();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to approve campaign.");
    } finally {
      setActionLoading(false);
    }
  };

  const deleteCampaign = async (id) => {
    const confirmAction = window.confirm("🗑️ Are you sure you want to delete this campaign?");
    if (!confirmAction) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("⚠️ No token found. Please log in.");
      return;
    }

    setActionLoading(true);
    try {
      await axios.delete(`/api/admin/campaigns/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("🗑️ Campaign deleted.");
      fetchCampaigns();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to delete campaign.");
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">📢 Campaign Moderation</h2>

      {loading ? (
        <p>Loading campaigns...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : campaigns.length === 0 ? (
        <p className="text-gray-500">No campaigns found.</p>
      ) : (
        <div className="space-y-4">
          {campaigns.map((c) => (
            <div
              key={c._id}
              className="border border-gray-200 p-4 rounded shadow-sm flex justify-between items-center"
            >
              <div>
                <h3 className="font-bold text-lg">{c.title}</h3>
                <p className="text-sm text-gray-600 mb-1">{c.description}</p>
                <p className="text-sm">
                  Status:{" "}
                  <span className={c.isApproved ? "text-green-600" : "text-red-600"}>
                    {c.isApproved ? "Approved" : "Pending"}
                  </span>
                </p>
              </div>

              <div className="space-x-2">
                {!c.isApproved && (
                  <button
                    onClick={() => approveCampaign(c._id)}
                    className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 disabled:opacity-50"
                    disabled={actionLoading}
                  >
                    {actionLoading ? "Processing..." : "Approve"}
                  </button>
                )}
                <button
                  onClick={() => deleteCampaign(c._id)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 disabled:opacity-50"
                  disabled={actionLoading}
                >
                  {actionLoading ? "Processing..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CampaignModeration;
