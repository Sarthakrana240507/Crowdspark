import { useState } from "react";
import { createCampaign } from "../services/campaignService";
import { useNavigate } from "react-router-dom";

const CreateCampaign = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    customCategory: "",
    goalAmount: "",
    imageURL: "",
    deadline: "",

  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalCategory =
      formData.category === "Other" ? formData.customCategory.trim() : formData.category;

    try {
      await createCampaign({
        title: formData.title,
        description: formData.description,
        goalAmount: Number(formData.goalAmount),
        imageURL: formData.imageURL,
        deadline: formData.deadline,
        category: finalCategory || "General", 
      });

      navigate("/explore");
    } catch (err) {
      console.error("Create campaign failed:", err);
      alert("Failed to create campaign. Please log in again.");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow rounded">
      <h2 className="text-2xl font-bold mb-4">Create a Campaign</h2>
      <form onSubmit={handleSubmit} className="space-y-4">

        <input
          type="text"
          name="title"
          placeholder="Campaign Title"
          className="w-full border p-2 rounded"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Campaign Description"
          className="w-full border p-2 rounded"
          rows={4}
          value={formData.description}
          onChange={handleChange}
          required
        />

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        >
          <option value="">Select Category</option>
          <option value="Health">Health</option>
          <option value="Education">Education</option>
          <option value="Technology">Technology</option>
          <option value="Environment">Environment</option>
          <option value="Community">Community</option>
          <option value="Animal Welfare">Animal Welfare</option>
          <option value="Social">Social</option>
          <option value="Arts & Culture">Arts & Culture</option>
          <option value="Disaster Relief">Disaster Relief</option>
          <option value="Entrepreneurship">Entrepreneurship</option>
          <option value="Sports">Sports</option>
          <option value="Other">Other</option>
        </select>

        {formData.category === "Other" && (
          <input
            type="text"
            name="customCategory"
            placeholder="Enter custom category"
            className="w-full border p-2 rounded"
            value={formData.customCategory}
            onChange={handleChange}
            required
          />
        )}


        <input
          type="number"
          name="goalAmount"
          placeholder="Goal Amount (₹)"
          className="w-full border p-2 rounded"
          value={formData.goalAmount}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="imageURL"
          placeholder="Image URL"
          className="w-full border p-2 rounded"
          value={formData.imageURL}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="deadline"
          className="w-full border p-2 rounded bg-slate-100"
          value={formData.deadline}
          onChange={handleChange}
          required
        />



        <button
          type="submit"
          className="w-full bg-gray-800 hover:bg-gray-900 text-white py-2 rounded"
        >
          Create Campaign
        </button>
      </form>
    </div>
  );
};

export default CreateCampaign;
