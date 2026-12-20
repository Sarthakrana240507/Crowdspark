import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Link } from "react-router-dom";
import VerificationBadge from "../components/VerificationBadge";
import StatusBadge from "../components/StatusBadge";
import ProgressDisplay from "../components/ProgressDisplay";

const OwnerDashboard = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem("user"));
    } catch {
      user = null;
    }

    if (!user) {
      setError("No user found.");
      setLoading(false);
      return;
    }

    API
      .get(`/campaigns/user/${user.id}`)
      .then((res) => {
        setCampaigns(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Owner fetch error:", err);
        setError("Failed to load campaigns");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-6">Loading your campaigns...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Campaign Owner Dashboard</h1>
      <Link
        to="/create"
        className="bg-green-500 text-white px-4 py-2 rounded"
      >
        + Create New Campaign
      </Link>

      <h2 className="text-lg font-semibold mt-6">My Campaigns:</h2>

      {campaigns.length === 0 ? (
        <p className="mt-2">You have not created any campaigns yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
          {campaigns.map((c) => (
            <div key={c._id} className="border p-4 rounded-lg shadow bg-white">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="text-xl font-semibold">{c.title}</h3>
                <StatusBadge status={c.status} />
              </div>
              <p className="text-xs font-mono text-gray-400 mb-2">{c.campaignId}</p>
              <VerificationBadge status={c.verificationStatus} />
              <p className="mt-2 text-sm text-gray-600">{c.description?.slice(0, 100)}...</p>
              <div className="mt-3">
                <ProgressDisplay raisedAmount={c.raisedAmount} goalAmount={c.goalAmount} compact />
              </div>
              <Link to={`/campaigns/${c._id}`} className="text-blue-500 underline mt-3 inline-block text-sm">
                View
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
