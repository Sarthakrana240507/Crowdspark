import { useEffect, useState } from "react";
import { fetchCampaigns } from "../services/campaignService";
import CampaignCard from "../components/CampaignCard";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest Campaign" },
  { value: "oldest", label: "Oldest Campaign" },
  { value: "amount_asc", label: "Amount: Low → High" },
  { value: "amount_desc", label: "Amount: High → Low" },
  { value: "target_high", label: "Highest Target" },
  { value: "target_low", label: "Lowest Target" },
  { value: "most_funded", label: "Most Funded" },
  { value: "least_funded", label: "Least Funded" },
];

const Explore = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [searchQuery, setSearchQuery] = useState("");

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
    fetchCampaigns(sort)
      .then((res) => setCampaigns(res.data))
      .catch((err) => console.error("Fetch campaigns error:", err))
      .finally(() => setLoading(false));
  }, [sort]);

  let filteredCampaigns = campaigns.filter((c) => {
    const matchesCategory = selectedCategory === "All" || c.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      (c.campaignId && c.campaignId.toLowerCase().includes(searchQuery.toLowerCase().trim())) ||
      (c.title && c.title.toLowerCase().includes(searchQuery.toLowerCase().trim()));
    return matchesCategory && matchesSearch;
  });

  if (sort === "target_high" && filteredCampaigns.length > 0) {
    const maxTarget = Math.max(...filteredCampaigns.map((c) => c.goalAmount || 0));
    filteredCampaigns = filteredCampaigns.filter((c) => c.goalAmount === maxTarget);
  } else if (sort === "target_low" && filteredCampaigns.length > 0) {
    const minTarget = Math.min(...filteredCampaigns.map((c) => c.goalAmount || 0));
    filteredCampaigns = filteredCampaigns.filter((c) => c.goalAmount === minTarget);
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h1 className="text-gray-800 text-3xl md:text-4xl font-extrabold mb-4 text-center md:text-left">
        Explore Campaigns
      </h1>

      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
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

        <div className="flex-1 md:mx-4 flex justify-center">
          <input
            type="text"
            placeholder="Search by ID (e.g. CSP-2026-0001) or Title"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full max-w-md border border-gray-300 px-4 py-2 rounded-full focus:outline-none focus:ring focus:border-blue-300 shadow-sm text-sm"
          />
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <label htmlFor="sort-select" className="text-black font-medium whitespace-nowrap">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring focus:border-blue-300"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <p className="text-center text-gray-600 animate-pulse">
          Loading campaigns...
        </p>
      )}

      {!loading && filteredCampaigns.length === 0 && (
        <p className="text-center text-gray-500">
          No campaigns found matching your criteria.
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
