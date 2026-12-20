import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  fetchAdminCampaigns,
  approveCampaignAdmin,
  rejectCampaignAdmin,
  deleteCampaignAdmin,
  setVerificationStatusAdmin,
} from "../services/campaignService";
import VerificationBadge from "../components/VerificationBadge";
import StatusBadge from "../components/StatusBadge";

const VERIFICATION_FILTERS = [
  { value: "", label: "All Verification Statuses" },
  { value: "verified", label: "✅ Verified" },
  { value: "under_verification", label: "🟡 Under Verification" },
  { value: "not_verified", label: "🔴 Not Verified" },
];

const CampaignModeration = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("");

  const fetchCampaigns = async () => {
    setLoading(true);

    if (!localStorage.getItem("token")) {
      setError("⚠️ No token found. Please log in.");
      setLoading(false);
      return;
    }

    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (verificationFilter) params.verificationStatus = verificationFilter;

      const res = await fetchAdminCampaigns(params);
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
    if (!window.confirm("✅ Approve this campaign?")) return;
    setActionLoading(true);
    try {
      await approveCampaignAdmin(id);
      toast.success("🎉 Campaign approved!");
      fetchCampaigns();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to approve campaign.");
    } finally {
      setActionLoading(false);
    }
  };

  const rejectCampaign = async (id) => {
    if (!window.confirm("🚫 Reject this campaign?")) return;
    setActionLoading(true);
    try {
      await rejectCampaignAdmin(id);
      toast.success("Campaign rejected.");
      fetchCampaigns();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to reject campaign.");
    } finally {
      setActionLoading(false);
    }
  };

  const deleteCampaign = async (id) => {
    if (!window.confirm("🗑️ Are you sure you want to delete this campaign?")) return;
    setActionLoading(true);
    try {
      await deleteCampaignAdmin(id);
      toast.success("🗑️ Campaign deleted.");
      fetchCampaigns();
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to delete campaign.");
    } finally {
      setActionLoading(false);
    }
  };

  const changeVerification = async (id, verificationStatus) => {
    setActionLoading(true);
    try {
      await setVerificationStatusAdmin(id, verificationStatus);
      toast.success("Verification status updated.");
      fetchCampaigns();
    } catch (err) {
      console.error(err);
      toast.error(`❌ ${err.response?.data?.message || "Failed to update verification status."}`);
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCampaigns();
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">📢 Campaign Moderation</h2>

      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col sm:flex-row gap-3 mb-6"
      >
        <input
          type="text"
          placeholder="Search by Campaign ID or title (e.g. CSP-2026-0001)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 px-3 py-2 rounded flex-1 focus:outline-none focus:ring focus:border-blue-300"
        />
        <select
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value)}
          className="border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-300"
        >
          {VERIFICATION_FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded"
        >
          Search
        </button>
      </form>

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
              className="border border-gray-200 p-4 rounded-lg shadow-sm bg-white"
            >
              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-lg">{c.title}</h3>
                    <StatusBadge status={c.status} />
                    <VerificationBadge status={c.verificationStatus} />
                  </div>
                  <p className="text-xs font-mono text-gray-400 mt-1">{c.campaignId}</p>
                  <p className="text-sm text-gray-600 my-1">{c.description}</p>
                  <p className="text-sm">
                    ₹{Number(c.raisedAmount).toLocaleString("en-IN")} raised of ₹
                    {Number(c.goalAmount).toLocaleString("en-IN")}
                  </p>
                  <p className="text-sm">
                    Publish status:{" "}
                    <span
                      className={
                        c.isApproved
                          ? "text-green-600 font-medium"
                          : c.approvalStatus === "rejected"
                          ? "text-gray-500 font-medium"
                          : "text-red-600 font-medium"
                      }
                    >
                      {c.isApproved
                        ? "Approved"
                        : c.approvalStatus === "rejected"
                        ? "Rejected"
                        : "Pending"}
                    </span>
                  </p>
                </div>

                <div className="flex flex-col gap-2 min-w-[220px]">
                  <div className="flex flex-wrap gap-2">
                    {!c.isApproved && (
                      <button
                        onClick={() => approveCampaign(c._id)}
                        className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 disabled:opacity-50 text-sm"
                        disabled={actionLoading}
                      >
                        Approve
                      </button>
                    )}
                    {c.approvalStatus !== "rejected" && !c.isApproved && (
                      <button
                        onClick={() => rejectCampaign(c._id)}
                        className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 disabled:opacity-50 text-sm"
                        disabled={actionLoading}
                      >
                        Reject
                      </button>
                    )}
                    <button
                      onClick={() => deleteCampaign(c._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 disabled:opacity-50 text-sm"
                      disabled={actionLoading}
                    >
                      Delete
                    </button>
                  </div>

                  <div>
                    <label className="text-xs text-gray-500 block mb-1">
                      Verification Status
                    </label>
                    <select
                      value={c.verificationStatus}
                      onChange={(e) => changeVerification(c._id, e.target.value)}
                      disabled={actionLoading}
                      className="border border-gray-300 px-2 py-1.5 rounded text-sm w-full"
                    >
                      <option value="not_verified">🔴 Not Verified</option>
                      <option value="under_verification">🟡 Under Verification</option>
                      <option value="verified">✅ Verified</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CampaignModeration;
