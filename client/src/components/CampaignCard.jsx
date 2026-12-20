import { Link } from "react-router-dom";
import VerificationBadge from "./VerificationBadge";
import StatusBadge from "./StatusBadge";
import ProgressDisplay from "./ProgressDisplay";

const CampaignCard = ({ campaign }) => {
  const {
    _id,
    campaignId,
    title,
    goalAmount,
    raisedAmount,
    imageURL,
    category = "General",
    deadline,
    verificationStatus,
    status,
  } = campaign;

  const isCompleted = status === "completed" || raisedAmount >= goalAmount;

  return (
    <div className="bg-white shadow-md hover:shadow-xl rounded-lg p-4 transition-shadow duration-300">
      <div className="flex justify-between items-start mb-1 gap-2">
        <p className="text-sm text-gray-600 font-semibold">{category}</p>
        <StatusBadge status={status} />
      </div>

      <div className="relative">
        <img
          src={imageURL}
          alt={title}
          className="w-full h-48 object-cover rounded"
        />
        {isCompleted && (
          <div className="absolute inset-0 bg-black/40 rounded flex items-center justify-center">
            <span className="bg-green-600 text-white text-sm font-bold px-3 py-1.5 rounded-full shadow-lg">
              🎉 Target Achieved
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-2 gap-2">
        <h3 className="text-xl font-semibold text-blue-900 truncate">{title}</h3>
      </div>

      <div className="mt-1 mb-2">
        <VerificationBadge status={verificationStatus} />
      </div>

      {campaignId && (
        <p className="text-xs font-mono text-gray-400 mb-2">{campaignId}</p>
      )}

      <ProgressDisplay raisedAmount={raisedAmount} goalAmount={goalAmount} compact />

      <p className="text-sm text-gray-500 mt-2">
        Deadline: {new Date(deadline).toLocaleDateString()}
      </p>

      <Link
        to={`/campaigns/${_id}`}
        className="inline-block mt-3 bg-gray-800 hover:bg-gray-900 text-white px-4 py-1.5 rounded shadow transition"
      >
        View Details
      </Link>
    </div>
  );
};

export default CampaignCard;
