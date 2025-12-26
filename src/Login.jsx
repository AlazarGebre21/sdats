// src/Login.jsx
import { useState } from "react";
import { supabase } from "./supabaseClient";
import { Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) alert(error.message);
    setLoading(false);
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-900 text-white">
      <form
        onSubmit={handleLogin}
        className="w-96 bg-gray-800 p-8 rounded shadow-lg border border-gray-700"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-400">
          DEFENSE SYSTEM LOGIN
        </h2>

        <label className="block mb-2 text-sm">Military Email</label>
        <input
          type="email"
          className="w-full p-2 mb-4 bg-gray-700 rounded border border-gray-600"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label className="block mb-2 text-sm">Password</label>
        <input
          type="password"
          className="w-full p-2 mb-6 bg-gray-700 rounded border border-gray-600"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-500 p-2 rounded font-bold"
        >
          {loading ? "AUTHENTICATING..." : "ACCESS SYSTEM"}
        </button>

        <div className="mt-4 text-center text-sm">
          <Link to="/register" className="text-blue-400 hover:underline">
            Don't have an account?
          </Link>
        </div>
      </form>
    </div>
  );
}
