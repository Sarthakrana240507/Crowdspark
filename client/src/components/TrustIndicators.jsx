const TrustIndicators = ({ campaignId, createdAt, updatedAt }) => {
  return (
    <div className="border-t border-gray-100 mt-4 pt-4">
      <div className="flex flex-wrap gap-2 mb-3">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-full">
          🔒 Secure Donation
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-full">
          🛡️ Trusted Platform
        </span>
      
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500">
        {campaignId && (
          <span>
            Campaign ID: <span className="font-mono font-semibold text-gray-700">{campaignId}</span>
          </span>
        )}
        {createdAt && <span>Created: {new Date(createdAt).toLocaleDateString()}</span>}
        {updatedAt && <span>Last Updated: {new Date(updatedAt).toLocaleDateString()}</span>}
      </div>
    </div>
  );
};

export default TrustIndicators;
