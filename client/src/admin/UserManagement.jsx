import React, { useEffect, useState } from "react";
import API from "../services/api";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = () => {
    setLoading(true);

    if (!localStorage.getItem("token")) {
      setError("No token found. Please log in.");
      setLoading(false);
      return;
    }

    API
      .get("/admin/users")
      .then((res) => {
        setUsers(res.data);
        setError("");
      })
      .catch((err) => {
        console.error("User fetch error:", err);
        setError("Failed to fetch users.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const deleteUser = (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this user?");
    if (!confirmDelete) return;

    API
      .delete(`/admin/users/${id}`)
      .then(() => fetchUsers())
      .catch((err) => {
        console.error("User deletion error:", err);
        alert("Failed to delete user.");
      });
  };

  const unlockUser = (id) => {
    API
      .patch(`/admin/users/${id}/unlock`, {})
      .then(() => fetchUsers())
      .catch((err) => {
        console.error("User unlock error:", err);
        alert("Failed to unlock user.");
      });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const isLocked = (u) => u.lockUntil && new Date(u.lockUntil) > new Date();

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">👥 User Management</h2>

      {loading ? (
        <p>Loading users...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <table className="w-full text-left border border-gray-200 rounded">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border-b">Name</th>
              <th className="p-2 border-b">Email</th>
              <th className="p-2 border-b">Role</th>
              <th className="p-2 border-b">Login Status</th>
              <th className="p-2 border-b">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t">
                <td className="p-2">{u.name}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2 capitalize">{u.role}</td>
                <td className="p-2">
                  {isLocked(u) ? (
                    <span className="text-red-600 text-sm font-medium">
                      🔒 Locked until {new Date(u.lockUntil).toLocaleTimeString()}
                    </span>
                  ) : (
                    <span className="text-green-600 text-sm">Active</span>
                  )}
                </td>
                <td className="p-2 space-x-2">
                  {isLocked(u) && (
                    <button
                      onClick={() => unlockUser(u._id)}
                      className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 text-sm"
                    >
                      Unlock
                    </button>
                  )}
                  <button
                    onClick={() => deleteUser(u._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default UserManagement;
