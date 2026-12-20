import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchCampaignById } from "../services/campaignService";
import io from "socket.io-client";
import { toast } from "react-toastify";
import VerificationBadge from "../components/VerificationBadge";
import StatusBadge from "../components/StatusBadge";
import ProgressDisplay from "../components/ProgressDisplay";
import TrustIndicators from "../components/TrustIndicators";

const SOCKET_URL =
  (import.meta.env.VITE_API_URL || "http://localhost:5001/api").replace(/\/api\/?$/, "");

const socket = io(SOCKET_URL);

const CampaignDetail = () => {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [amount, setAmount] = useState("");
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }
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

    socket.on("donation", ({ campaignId, newAmount, status }) => {
      if (campaignId === id) {
        setCampaign((prev) => ({ ...prev, raisedAmount: newAmount, status: status || prev.status }));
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
        campaignTitle: campaign.title,
      },
    });
  };

  if (!campaign) return <p className="p-6">Loading campaign...</p>;

  const isCompleted = campaign.status === "completed" || campaign.raisedAmount >= campaign.goalAmount;
  const isExpired = campaign.status === "expired";
  const donationsDisabled = isCompleted || isExpired;

  return (
    <div className="max-w-3xl mx-auto p-6">

      <div className="relative">
        <img
          src={campaign.imageURL}
          alt={campaign.title}
          className="w-full h-64 object-cover rounded"
        />
        {isCompleted && (
          <div className="absolute inset-0 bg-black/40 rounded flex flex-col items-center justify-center text-center px-4">
            <span className="text-3xl mb-1">🎉</span>
            <span className="bg-green-600 text-white text-lg font-bold px-4 py-2 rounded-full shadow-lg">
              Target Achieved
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
        <h1 className="text-3xl font-bold">{campaign.title}</h1>
        <StatusBadge status={campaign.status} />
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-2">
        <VerificationBadge status={campaign.verificationStatus} detailed />
        {campaign.campaignId && (
          <span className="text-xs font-mono text-gray-400">{campaign.campaignId}</span>
        )}
      </div>

      <p className="text-gray-600 mt-4">{campaign.description}</p>

      {isCompleted && (
        <div className="mt-4 bg-green-50 border border-green-300 rounded-lg p-4 text-center">
          <p className="text-green-800 font-bold text-lg">🎉 Target Achieved</p>
          <p className="text-green-700 text-sm">Campaign Successfully Funded</p>
        </div>
      )}

      <div className="my-4">
        <ProgressDisplay raisedAmount={campaign.raisedAmount} goalAmount={campaign.goalAmount} />
      </div>

      <p className="text-sm text-gray-500">
        Deadline: {new Date(campaign.deadline).toLocaleDateString()}
      </p>

      <div className="mt-6 space-y-2">
        {donationsDisabled ? (
          <button
            type="button"
            disabled
            className="w-full bg-gray-300 text-gray-600 py-2 rounded cursor-not-allowed font-medium"
          >
            {isCompleted ? "🎉 Target Achieved — Donations Closed" : "Campaign Expired — Donations Closed"}
          </button>
        ) : (
          <>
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
          </>
        )}
      </div>

      <TrustIndicators
        campaignId={campaign.campaignId}
        createdAt={campaign.createdAt}
        updatedAt={campaign.updatedAt}
      />
    </div>
  );
};

export default CampaignDetail;
