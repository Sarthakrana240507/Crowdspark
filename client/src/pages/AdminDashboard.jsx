import React, { useState } from "react";
import AnalyticsOverview from "../admin/AnalyticsOverview";
import CampaignModeration from "../admin/CampaignModeration";
import UserManagement from "../admin/UserManagement";
import ContactQueries from "../admin/ContactQueries";

const AdminDashboard = () => {
  const [section, setSection] = useState("analytics");

  const renderSection = () => {
    switch (section) {
      case "analytics":
        return <AnalyticsOverview />;
      case "campaigns":
        return <CampaignModeration />;
      case "users":
        return <UserManagement />;
      case "contact":
        return <ContactQueries />;
      default:
        return <p>Unknown section</p>;
    }
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-gray-800 text-white p-6 space-y-4">
        <h2 className="text-2xl font-bold mb-6">Admin Panel</h2>

        <button
          onClick={() => setSection("analytics")}
          className={`block w-full text-left px-4 py-2 rounded ${
            section === "analytics" ? "bg-gray-600" : "hover:bg-gray-700"
          }`}
        >
          📊 Analytics
        </button>

        <button
          onClick={() => setSection("campaigns")}
          className={`block w-full text-left px-4 py-2 rounded ${
            section === "campaigns" ? "bg-gray-600" : "hover:bg-gray-700"
          }`}
        >
          📢 Campaigns
        </button>

        <button
          onClick={() => setSection("users")}
          className={`block w-full text-left px-4 py-2 rounded ${
            section === "users" ? "bg-gray-600" : "hover:bg-gray-700"
          }`}
        >
          👥 Users
        </button>

        <button
          onClick={() => setSection("contact")}
          className={`block w-full text-left px-4 py-2 rounded ${
            section === "contact" ? "bg-gray-600" : "hover:bg-gray-700"
          }`}
        >
          ✉️ Contact Queries
        </button>
      </aside>

      <main className="flex-1 p-8 bg-gray-50">{renderSection()}</main>
    </div>
  );
};

export default AdminDashboard;
