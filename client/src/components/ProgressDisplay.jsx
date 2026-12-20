const ProgressDisplay = ({ raisedAmount, goalAmount, compact = false }) => {
  const percent = goalAmount > 0 ? Math.min((raisedAmount / goalAmount) * 100, 100) : 0;
  const isCompleted = raisedAmount >= goalAmount;

  return (
    <div>
      <div className={`w-full bg-gray-200 rounded-full ${compact ? "h-2.5" : "h-3.5"} overflow-hidden`}>
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            isCompleted ? "bg-green-500" : "bg-blue-500"
          }`}
          style={{ width: `${percent}%` }}
        ></div>
      </div>

      <div className={`flex justify-between items-baseline mt-1.5 ${compact ? "text-sm" : "text-base"}`}>
        <span className="font-semibold text-gray-800">
          ₹{Number(raisedAmount).toLocaleString("en-IN")} raised
        </span>
        <span className={`font-semibold ${isCompleted ? "text-green-600" : "text-blue-600"}`}>
          {percent.toFixed(0)}% Funded
        </span>
      </div>
      <p className="text-xs text-gray-500 mt-0.5">
        Goal: ₹{Number(goalAmount).toLocaleString("en-IN")}
      </p>
    </div>
  );
};

export default ProgressDisplay;
