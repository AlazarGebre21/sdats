// src/AdminApprovals.jsx
import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { Check, X, FileText } from "lucide-react";

export default function AdminApprovals() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [viewingImage, setViewingImage] = useState(null); // For modal

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("status", "pending"); // Only get pending users
    setPendingUsers(data || []);
  };

  const approveUser = async (userId) => {
    const { error } = await supabase
      .from("profiles")
      .update({ status: "active" }) // Activate them
      .eq("id", userId);

    if (error) alert("Error approving: " + error.message);
    else {
      alert("User Approved!");
      fetchPending(); // Refresh list
    }
  };

  const rejectUser = async (userId) => {
    if (!confirm("Reject this applicant permanently?")) return;
    // In a real app, you might delete them or set status='rejected'
    await supabase
      .from("profiles")
      .update({ status: "rejected" })
      .eq("id", userId);
    fetchPending();
  };

  const viewIdCard = async (path) => {
    // Generate a temporary signed URL to view the private image
    const { data } = await supabase.storage
      .from("id-cards")
      .createSignedUrl(path, 60); // Valid for 60 seconds

    setViewingImage(data.signedUrl);
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">
        Pending Approvals
      </h1>

      <div className="grid gap-4">
        {pendingUsers.length === 0 && <p>No pending applications.</p>}

        {pendingUsers.map((user) => (
          <div
            key={user.id}
            className="bg-white p-6 rounded shadow flex justify-between items-center border-l-4 border-yellow-400"
          >
            <div>
              <h3 className="font-bold text-lg">{user.full_name}</h3>
              <p className="text-gray-600">ID: {user.military_id_number}</p>
              <p className="text-gray-500 text-sm">
                Applied: {new Date(user.created_at).toLocaleDateString()}
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => viewIdCard(user.id_card_url)}
                className="flex items-center text-blue-600 hover:underline"
              >
                <FileText className="w-4 h-4 mr-1" /> View ID Card
              </button>

              <button
                onClick={() => approveUser(user.id)}
                className="bg-green-600 text-white px-4 py-2 rounded flex items-center hover:bg-green-700"
              >
                <Check className="w-4 h-4 mr-2" /> Approve
              </button>

              <button
                onClick={() => rejectUser(user.id)}
                className="bg-red-600 text-white px-4 py-2 rounded flex items-center hover:bg-red-700"
              >
                <X className="w-4 h-4 mr-2" /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Image Modal */}
      {viewingImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4"
          onClick={() => setViewingImage(null)}
        >
          <img
            src={viewingImage}
            alt="ID Card"
            className="max-h-full max-w-full rounded border-4 border-white"
          />
        </div>
      )}
    </div>
  );
}
