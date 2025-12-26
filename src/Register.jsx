// src/Register.jsx
import { useState } from "react";
import { supabase } from "./supabaseClient";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    militaryId: "",
  });
  const [file, setFile] = useState(null);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!file) return alert("You must upload a Military ID.");
    setLoading(true);

    try {
      // 1. Sign Up the User (Auth)
      const {
        data: { user },
        error: signUpError,
      } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (signUpError) throw signUpError;

      // 2. Upload the ID Card Image
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}.${fileExt}`; // Name file after User ID
      const { error: uploadError } = await supabase.storage
        .from("id-cards")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // 3. Update the Profile with details
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          full_name: formData.fullName,
          military_id_number: formData.militaryId,
          id_card_url: fileName,
          status: "pending", // Explicitly set pending
          role: "soldier", // Default role
          clearance_level: 1, // Default clearance
        })
        .eq("id", user.id);

      if (profileError) throw profileError;

      alert(
        "Registration Successful! Your application is pending Admin approval."
      );
      navigate("/login");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
      <form
        onSubmit={handleRegister}
        className="w-96 bg-gray-800 p-8 rounded shadow-lg border border-gray-700"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-400">
          NEW RECRUIT REGISTRATION
        </h2>

        <input
          type="text"
          placeholder="Full Name"
          required
          className="w-full p-2 mb-4 bg-gray-700 rounded border border-gray-600"
          onChange={(e) =>
            setFormData({ ...formData, fullName: e.target.value })
          }
        />

        <input
          type="text"
          placeholder="Military Service ID"
          required
          className="w-full p-2 mb-4 bg-gray-700 rounded border border-gray-600"
          onChange={(e) =>
            setFormData({ ...formData, militaryId: e.target.value })
          }
        />

        <input
          type="email"
          placeholder="Email"
          required
          className="w-full p-2 mb-4 bg-gray-700 rounded border border-gray-600"
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />

        <input
          type="password"
          placeholder="Password"
          required
          className="w-full p-2 mb-4 bg-gray-700 rounded border border-gray-600"
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
        />

        <div className="mb-6">
          <label className="block text-sm mb-2 text-gray-400">
            Upload Military ID (Image)
          </label>
          <input
            type="file"
            accept="image/*"
            required
            className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-blue-600 file:text-white"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </div>

        <button
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-500 p-2 rounded font-bold"
        >
          {loading ? "Submitting Application..." : "SUBMIT FOR REVIEW"}
        </button>

        <div className="mt-4 text-center text-sm">
          <Link to="/login" className="text-blue-400 hover:underline">
            Already have an account?
          </Link>
        </div>
      </form>
    </div>
  );
}
