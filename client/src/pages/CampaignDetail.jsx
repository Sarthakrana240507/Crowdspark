import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchCampaignById } from "../services/campaignService";
import io from "socket.io-client";
import { toast } from "react-toastify";

const socket = io("http://localhost:5000");

const CampaignDetail = () => {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [amount, setAmount] = useState("");
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  const getData = async () => {
    try {
      const res = await fetchCampaignById(id);
      setCampaign(res.data);
    } catch (err) {
      toast.error("❌ Failed to load campaign details.");
    }
  };

  useEffect(() => {
    getData();

    socket.on("donation", ({ campaignId, newAmount }) => {
      if (campaignId === id) {
        setCampaign((prev) => ({ ...prev, raisedAmount: newAmount }));
        toast.info("🎉 Someone donated!");
      }
    });

    return () => {
      socket.off("donation");
    };
  }, [id]);

  const goToMockPayment = () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      toast.error("Please enter a valid donation amount.");
      return;
    }

    if (!user || !user.id) {
      toast.error("Please log in to donate.");
      return;
    }

    navigate("/mock-payment", {
      state: {
        amount,
        userId: user.id,
        campaignId: campaign._id,
      },
    });
  };

  if (!campaign) return <p className="p-6">Loading campaign...</p>;

  const progress = Math.min((campaign.raisedAmount / campaign.goalAmount) * 100, 100);

  return (
    <div className="max-w-3xl mx-auto p-6">

      <img
        src={campaign.imageURL}
        alt={campaign.title}
        className="w-full h-64 object-cover rounded"
      />

      <h1 className="text-3xl font-bold mt-4">{campaign.title}</h1>
      <p className="text-gray-600 mt-2">{campaign.description}</p>

      <div className="w-full bg-gray-200 rounded-full h-2.5 my-4">
        <div
          className="bg-green-500 h-2.5 rounded-full"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <p className="text-sm mb-2">
        ₹{campaign.raisedAmount} raised of ₹{campaign.goalAmount}
      </p>

      <p className="text-sm text-gray-500">
        Deadline: {new Date(campaign.deadline).toLocaleDateString()}
      </p>

      <div className="mt-6 space-y-2">
        <input
          type="number"
          placeholder="Enter donation amount (₹)"
          className="border p-2 rounded w-full"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <button
          type="button"
          onClick={goToMockPayment}
          className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
        >
          Donate (Mock Payment)
        </button>
      </div>
    </div>
  );
};

export default CampaignDetail;
