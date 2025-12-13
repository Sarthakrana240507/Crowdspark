import React, { useEffect, useState } from "react";
import axios from "axios";

const AnalyticsOverview = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCampaigns: 0,
    totalDonations: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      const token = localStorage.getItem("token"); 

      if (!token) {
        setError("No token found. Please log in.");
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get("/api/admin/analytics", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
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
              <p className="text-2xl font-bold">{stats.totalDonations}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsOverview;
