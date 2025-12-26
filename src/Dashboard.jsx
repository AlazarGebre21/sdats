// src/Dashboard.jsx
import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { useAuth } from "./AuthContext";
import { Shield, Share2, Lock, Eye, Plus } from "lucide-react";

export default function Dashboard() {
  const { user, profile } = useAuth(); // Get RBAC/MAC info
  const [assets, setAssets] = useState([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    // SECURITY NOTE: We do NOT need to filter by role here.
    // The Database RLS policies automatically filter the data.
    const { data, error } = await supabase
      .from("assets")
      .select("*, profiles(username)"); // Join to see owner name
    if (error) console.error(error);
    else setAssets(data);
  };

  // RBAC: Only Logistics can create assets
  const createAsset = async () => {
    const name = prompt("Enter Asset Name (e.g., T-72 Tank):");
    const classification = prompt("Enter Classification Level (1-4):");
    if (!name) return;

    const { error } = await supabase.from("assets").insert({
      name,
      classification_level: parseInt(classification),
      owner_id: user.id,
      department_tag: profile.department,
    });

    if (error) alert("Error: " + error.message);
    else {
      alert("Asset Logged.");
      fetchAssets();
    }
  };

  // DAC: Share Functionality
  const shareAsset = async (emailToShare) => {
    // 1. Get User ID from email (Simplified for demo)
    const { data: users } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", emailToShare)
      .single();

    if (!users) return alert("User not found!");

    // 2. Grant Permission
    const { error } = await supabase.from("asset_permissions").insert({
      asset_id: selectedAsset.id,
      granted_to: users.id,
      permission_level: "read",
    });

    if (error) alert(error.message);
    else alert(`Access granted to ${emailToShare}`);
    setShowShareModal(false);
  };

  if (profile?.status === "pending") {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100 flex-col">
        <div className="bg-yellow-100 p-8 rounded border border-yellow-400 text-center max-w-md">
          <h1 className="text-2xl font-bold text-yellow-800 mb-4">
            Application Under Review
          </h1>
          <p className="text-yellow-700">
            Your account has been created, but your Military ID is currently
            being reviewed by an Administrator.
          </p>
          <p className="mt-4 font-bold">Please check back later.</p>
          <button
            onClick={() => supabase.auth.signOut()}
            className="mt-6 text-red-600 underline"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Mission Control</h1>
          <p className="text-gray-600">
            Welcome, {profile?.username} | Rank: {profile?.role?.toUpperCase()}{" "}
            | Clearance: L{profile?.clearance_level}
          </p>
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="text-red-600 font-bold"
        >
          Sign Out
        </button>
      </div>

      {/* RBAC Action Bar */}
      {profile?.role === "logistics" && (
        <button
          onClick={createAsset}
          className="mb-6 flex items-center bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          <Plus className="w-4 h-4 mr-2" /> Log New Asset
        </button>
      )}

      {/* Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assets.map((asset) => (
          <div
            key={asset.id}
            className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500 relative"
          >
            {/* MAC Indicator */}
            <div className="absolute top-4 right-4 flex items-center space-x-2">
              {asset.classification_level === 4 ? (
                <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded font-bold border border-red-200">
                  TOP SECRET
                </span>
              ) : (
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded border border-blue-200">
                  CONFIDENTIAL
                </span>
              )}
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-2">
              {asset.name}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Owner: {asset.profiles?.username || "Unknown"}
            </p>

            {/* ABAC Visual Tag */}
            <div className="mb-4">
              <span className="text-xs font-mono bg-gray-200 px-2 py-1 rounded">
                DEPT: {asset.department_tag || "GENERAL"}
              </span>
            </div>

            {/* DAC Actions (Only allow Owner to share) */}
            <div className="flex space-x-2 mt-4 border-t pt-4">
              <button className="flex-1 flex items-center justify-center text-sm text-gray-600 hover:text-blue-600">
                <Eye className="w-4 h-4 mr-1" /> View
              </button>

              {/* Only show Share button if I own this asset */}
              {asset.owner_id === user.id && (
                <button
                  onClick={() => {
                    setSelectedAsset(asset);
                    setShowShareModal(true);
                  }}
                  className="flex-1 flex items-center justify-center text-sm text-gray-600 hover:text-green-600"
                >
                  <Share2 className="w-4 h-4 mr-1" /> Share
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* DAC Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded w-96">
            <h3 className="font-bold mb-4">Grant Access (DAC)</h3>
            <p className="text-sm mb-4">
              Granting access to: {selectedAsset?.name}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                shareAsset(e.target.username.value);
              }}
            >
              <input
                name="username"
                placeholder="Enter Username/Email"
                className="w-full border p-2 mb-4"
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className="px-4 py-2 text-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                  Grant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
