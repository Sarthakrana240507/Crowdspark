import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const OwnerDashboard = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log("OwnerDashboard mounted!");
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    if (!user) {
      setError("No user found.");
      setLoading(false);
      return;
    }

    axios
      .get(`/api/campaigns/user/${user.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        console.log("API response:", res.data);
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
            <div key={c._id} className="border p-4 rounded shadow">
              <h3 className="text-xl font-semibold">{c.title}</h3>
              <p>{c.description?.slice(0, 100)}...</p>
              <Link to={`/campaigns/${c._id}`} className="text-blue-500 underline mt-2 inline-block">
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
