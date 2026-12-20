const CONFIG = {
  active: {
    label: "Active",
    classes: "bg-blue-50 text-blue-700 border border-blue-300",
  },
  completed: {
    label: "🎉 Target Achieved",
    classes: "bg-green-50 text-green-700 border border-green-300",
  },
  expired: {
    label: "Expired",
    classes: "bg-gray-100 text-gray-600 border border-gray-300",
  },
  pending: {
    label: "Under Verification",
    classes: "bg-yellow-50 text-yellow-700 border border-yellow-300",
  },
  rejected: {
    label: "Rejected",
    classes: "bg-red-50 text-red-700 border border-red-300",
  },
};

const StatusBadge = ({ status }) => {
  const config = CONFIG[status] || CONFIG.active;

  return (
    <span
      className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full ${config.classes}`}
    >
      {config.label}
    </span>
  );
};

export default StatusBadge;
