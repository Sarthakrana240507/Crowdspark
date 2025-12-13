import { useEffect, useState } from "react";
import { fetchCampaigns } from "../services/campaignService";
import CampaignCard from "../components/CampaignCard";

const Explore = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    "All",
    "Education",
    "Health",
    "Technology",
    "Environment",
    "Community",
    "Animal Welfare",
    "Social",
    "Arts & Culture",
    "Disaster Relief",
    "Entrepreneurship",
    "Sports",
    "Other",
  ];

  useEffect(() => {
    setLoading(true);
    fetchCampaigns()
      .then((res) => setCampaigns(res.data))
      .catch((err) => console.error("Fetch campaigns error:", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredCampaigns =
    selectedCategory === "All"
      ? campaigns
      : campaigns.filter((c) => c.category === selectedCategory);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h1 className="text-gray-800 text-3xl md:text-4xl font-extrabold mb-4 text-center md:text-left">
        Explore Campaigns
      </h1>

      <div className="mb-6 flex flex-col md:flex-row md:items-center gap-3">
        <label htmlFor="category-filter" className="text-black font-medium">
          Filter by Category:
        </label>
        <select
          id="category-filter"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-300"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <p className="text-center text-gray-600 animate-pulse">
          Loading campaigns...
        </p>
      )}

      {!loading && filteredCampaigns.length === 0 && (
        <p className="text-center text-gray-500">
          No campaigns found in this category.
        </p>
      )}

      {!loading && filteredCampaigns.length > 0 && (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredCampaigns.map((c) => (
            <CampaignCard key={c._id} campaign={c} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Explore;
