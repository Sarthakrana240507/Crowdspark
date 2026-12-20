import React, { useEffect, useState } from "react";
import API from "../services/api";

const BackerDashboard = () => {
  const [donations, setDonations] = useState([]);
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
      return;
    }

    API
      .get(`/campaigns/donations/${user.id}`)
      .then((res) => setDonations(res.data))
      .catch((err) => console.error("Backer fetch error:", err));
  }, []);

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Backer Dashboard</h1>
      <h2 className="text-lg font-semibold">Your Donations:</h2>
      <ul className="mt-2 space-y-2">
        {donations.length === 0 ? (
          <p>You haven't donated yet.</p>
        ) : (
          donations.map((d, i) => (
            <li key={d._id || i} className="bg-gray-100 p-3 rounded shadow">
              <strong>{d.campaignTitle}</strong> — ₹{d.amount} on {new Date(d.date).toLocaleDateString()}
            </li>
          ))
        )}
      </ul>
    </div>
  );
};

export default BackerDashboard;
