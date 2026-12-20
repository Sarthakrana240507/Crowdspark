import React, { useEffect, useState } from "react";
import API from "../services/api";

const AnalyticsOverview = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCampaigns: 0,
    totalDonations: 0,
    verifiedCampaigns: 0,
    completedCampaigns: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);

      if (!localStorage.getItem("token")) {
        setError("No token found. Please log in.");
        setLoading(false);
        return;
      }

      try {
        const res = await API.get("/admin/analytics");
        setStats(res.data);
        setError("");
      } catch (err) {
        console.error("Analytics error:", err);
        setError("Failed to load analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const chartData = {
    labels: ["Users", "Campaigns", "Donations"],
    datasets: [
      {
        data: [stats.totalUsers, stats.totalCampaigns, stats.totalDonations],
        backgroundColor: ["#60a5fa", "#34d399", "#facc15"],
      },
    ],
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">📊 Platform Analytics</h2>

      {loading ? (
        <p>Loading analytics...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div className="bg-gray-300 text-blue-900 p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium">Total Users</h3>
              <p className="text-2xl font-bold">{stats.totalUsers}</p>
            </div>
            <div className="bg-gray-300 text-blue-900 p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium">Total Campaigns</h3>
              <p className="text-2xl font-bold">{stats.totalCampaigns}</p>
            </div>
            <div className="bg-gray-300 text-blue-900 p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium">Total Donations (₹)</h3>
              <p className="text-2xl font-bold">{Number(stats.totalDonations).toLocaleString("en-IN")}</p>
            </div>
            <div className="bg-green-100 text-green-900 p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium">✅ Verified Campaigns</h3>
              <p className="text-2xl font-bold">{stats.verifiedCampaigns}</p>
            </div>
            <div className="bg-blue-100 text-blue-900 p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium">🎉 Target Achieved</h3>
              <p className="text-2xl font-bold">{stats.completedCampaigns}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsOverview;
