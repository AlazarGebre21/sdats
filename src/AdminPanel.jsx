// src/AdminPanel.jsx
import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { Save, UserPlus, ShieldAlert, Trash2 } from "lucide-react";

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Enum options for dropdowns
  const roles = ["admin", "commander", "logistics", "soldier"];
  const depts = ["Infantry", "Intel", "Logistics", "Cyber", "HQ"];

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    // Fetch profiles. Note: In a real app, you'd join with auth.users to get emails,
    // but for this simulated project, we rely on the username/email stored in profiles.
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) console.error("Error fetching users:", error);
    else setUsers(data);
    setLoading(false);
  };

  const updateUser = async (userId, field, value) => {
    // Optimistic UI update (update screen immediately)
    setUsers(
      users.map((u) => (u.id === userId ? { ...u, [field]: value } : u))
    );

    // Send update to DB
    const { error } = await supabase
      .from("profiles")
      .update({ [field]: value })
      .eq("id", userId);

    if (error) alert(`Failed to update: ${error.message}`);
  };

  const deleteUser = async (userId) => {
    if (!confirm("Are you sure? This will revoke all access immediately."))
      return;

    // Note: This only deletes the Profile.
    // In a real app, you also need to delete from auth.users using a server function.
    const { error } = await supabase.from("profiles").delete().eq("id", userId);

    if (error) alert(error.message);
    else fetchUsers(); // Refresh list
  };

  if (loading) return <div className="p-8">Loading Personnel Database...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center">
        <ShieldAlert className="mr-3 text-red-600" />
        Admin Control Center
      </h1>
      <p className="text-gray-600 mb-8">
        Manage Personnel Access, Security Clearance, and Roles.
      </p>

      {/* User Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="p-4">Personnel Name</th>
              <th className="p-4">Role (RBAC)</th>
              <th className="p-4">Clearance (MAC)</th>
              <th className="p-4">Department (ABAC)</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user.id}
                className="border-b hover:bg-gray-50 transition"
              >
                <td className="p-4 font-medium text-gray-900">
                  {user.username || "Unknown User"}
                  <div className="text-xs text-gray-400 font-mono">
                    {user.id.slice(0, 8)}...
                  </div>
                </td>

                {/* Role Selector */}
                <td className="p-4">
                  <select
                    value={user.role}
                    onChange={(e) =>
                      updateUser(user.id, "role", e.target.value)
                    }
                    className="bg-gray-100 border rounded px-2 py-1 text-sm font-bold text-blue-800"
                  >
                    {roles.map((r) => (
                      <option key={r} value={r}>
                        {r.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </td>

                {/* Clearance Level Selector */}
                <td className="p-4">
                  <select
                    value={user.clearance_level}
                    onChange={(e) =>
                      updateUser(
                        user.id,
                        "clearance_level",
                        parseInt(e.target.value)
                      )
                    }
                    className={`border rounded px-2 py-1 text-sm font-bold text-white ${
                      user.clearance_level === 4
                        ? "bg-red-600"
                        : user.clearance_level === 3
                        ? "bg-orange-500"
                        : "bg-green-600"
                    }`}
                  >
                    <option value={1}>1 - PUBLIC</option>
                    <option value={2}>2 - INTERNAL</option>
                    <option value={3}>3 - CONFIDENTIAL</option>
                    <option value={4}>4 - TOP SECRET</option>
                  </select>
                </td>

                {/* Department Selector */}
                <td className="p-4">
                  <select
                    value={user.department || ""}
                    onChange={(e) =>
                      updateUser(user.id, "department", e.target.value)
                    }
                    className="bg-gray-100 border rounded px-2 py-1 text-sm"
                  >
                    <option value="">Select Dept...</option>
                    {depts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </td>

                {/* Status Toggle */}
                <td className="p-4">
                  <button
                    onClick={() =>
                      updateUser(
                        user.id,
                        "status",
                        user.status === "active" ? "suspended" : "active"
                      )
                    }
                    className={`text-xs px-2 py-1 rounded font-bold ${
                      user.status === "active"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {user.status?.toUpperCase() || "UNKNOWN"}
                  </button>
                </td>

                {/* Delete Button */}
                <td className="p-4 text-center">
                  <button
                    onClick={() => deleteUser(user.id)}
                    className="text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
