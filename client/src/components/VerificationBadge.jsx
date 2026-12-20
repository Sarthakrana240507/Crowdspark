const CONFIG = {
  verified: {
    label: "Verified Campaign",
    icon: "✅",
    classes: "bg-green-50 text-green-700 border border-green-300",
    tooltip: "This campaign has been reviewed and verified by CrowdSpark.",
  },
  under_verification: {
    label: "Under Verification",
    icon: "🟡",
    classes: "bg-yellow-50 text-yellow-700 border border-yellow-300",
    tooltip: "This campaign is currently being reviewed by CrowdSpark.",
  },
  not_verified: {
    label: "Not Verified",
    icon: "🔴",
    classes: "bg-red-50 text-red-700 border border-red-300",
    tooltip: "This campaign has not yet been verified by CrowdSpark.",
  },
};

/**
 * Shows the campaign's trust badge. Pass `detailed` for the larger version
 * used on the Campaign Detail page (adds "Verified by CrowdSpark" caption).
 */
const VerificationBadge = ({ status, detailed = false }) => {
  const config = CONFIG[status] || CONFIG.not_verified;

  return (
    <div className="inline-flex flex-col" title={config.tooltip}>
      <span
        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${config.classes} cursor-default`}
      >
        <span>{config.icon}</span>
        {config.label}
      </span>
      {detailed && status === "verified" && (
        <span className="text-xs text-green-700 mt-1 font-medium">
          Verified by CrowdSpark
        </span>
      )}
    </div>
  );
};

export default VerificationBadge;
