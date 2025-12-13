import { Link } from "react-router-dom";

const CampaignCard = ({ campaign }) => {
  const {
    _id,
    title,
    goalAmount,
    raisedAmount,
    imageURL,
    category = "General",
    deadline,
  } = campaign;

  const progress = Math.min((raisedAmount / goalAmount) * 100, 100);

  return (
    <div className="bg-white shadow-md rounded-lg p-4">
      <p className="text-sm text-gray-600 font-semibold mb-1">{category}</p>

      <img
        src={imageURL}
        alt={title}
        className="w-full h-48 object-cover rounded"
      />

      <h3 className="text-xl font-semibold mt-2 text-blue-900">{title}</h3>

      <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
        <div
          className="bg-green-500 h-2.5 rounded-full"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <p className="text-sm mt-1">
        ₹{raisedAmount} raised of ₹{goalAmount}
      </p>

      <p className="text-sm text-gray-500 mt-1">
        Deadline: {new Date(deadline).toLocaleDateString()}
      </p>

      <Link
        to={`/campaigns/${_id}`} 
        className="inline-block mt-3 bg-gray-800 hover:bg-gray-900 text-white px-4 py-1 rounded shadow transition"
      >
        View Details
      </Link>
    </div>
  );
};

export default CampaignCard;
