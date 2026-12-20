import { useEffect, useState } from "react";
import { fetchContactQueries } from "../services/contactService";

const ContactQueries = () => {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchContactQueries()
      .then((res) => setQueries(res.data))
      .catch((err) => {
        console.error("Contact queries fetch error:", err);
        setError("Failed to fetch contact queries.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">✉️ Contact Queries</h2>

      {loading ? (
        <p>Loading queries...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : queries.length === 0 ? (
        <p className="text-gray-500">No contact queries submitted yet.</p>
      ) : (
        <div className="space-y-3">
          {queries.map((q) => (
            <div
              key={q._id}
              className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm"
            >
              <div
                className="flex justify-between items-start cursor-pointer"
                onClick={() => setExpandedId(expandedId === q._id ? null : q._id)}
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    {q.name} <span className="text-gray-400 font-normal">— {q.email}</span>
                  </p>
                  <p className="text-sm text-blue-800 font-medium mt-0.5">
                    {q.subject || "General Inquiry"}
                  </p>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap ml-4">
                  {new Date(q.createdAt).toLocaleString()}
                </span>
              </div>

              {expandedId === q._id && (
                <p className="text-sm text-gray-600 mt-3 border-t border-gray-100 pt-3 whitespace-pre-wrap">
                  {q.message}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContactQueries;
