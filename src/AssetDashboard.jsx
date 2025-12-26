import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function AssetDashboard() {
  const [assets, setAssets] = useState([]);

  useEffect(() => {
    fetchAssets();
  }, []);

  async function fetchAssets() {
    // This simple query automatically applies MAC, DAC, and RBAC policies!
    const { data, error } = await supabase.from("assets").select("*");

    if (error) console.log("Error:", error);
    else setAssets(data);
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Military Asset Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {assets.map((asset) => (
          <div key={asset.id} className="border p-4 rounded shadow">
            <h2 className="font-bold">{asset.name}</h2>
            <p>Classification Level: {asset.classification_level}</p>
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
              {asset.department_tag}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AssetDashboard;
