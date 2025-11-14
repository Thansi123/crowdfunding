import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Shield } from "lucide-react";
import AuthApiService from "../api/AuthApiService";

function AdminLogin() {
  // ✅ Change back to username
  const [formData, setFormData] = useState({email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      console.log("🔐 Admin login submitted:", {
        ...formData,
        password: "***"
      });

      // Call the admin login API
      const response = await AuthApiService.adminLogin(formData);
      
      console.log("✅ Admin login successful, navigating to admin panel...");
      navigate("/admin-panel");
      
    } catch (error) {
      console.error("❌ Admin login failed:", error);
      setError(error.message || "Admin login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="flex justify-center items-center min-h-screen bg-gradient-to-r from-gray-800 via-yellow-600 to-gray-800 animate-gradient px-4">
      <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md transform transition duration-500 hover:scale-105">
        <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-2 flex items-center justify-center gap-2">
          <Shield size={28} className="text-yellow-600" />
          Admin Login
        </h2>
        <p className="text-center text-gray-500 mb-6 text-sm">
          Secure access to the admin panel 🔐
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ✅ Change name to "username" */}
          <div>
            <label className="block text-gray-700 text-sm mb-1">Username</label>
            <input
              type="text"
              name="email"  // ← CHANGE THIS
              value={formData.email}  // ← AND THIS
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:opacity-50"
              placeholder="platform@admin.com"  // Better placeholder
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:opacity-50"
                placeholder="Admin password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-gray-500 hover:text-yellow-600 disabled:opacity-50"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-gray-800 to-yellow-600 text-white py-2 rounded-lg shadow-lg hover:opacity-90 hover:scale-105 transition transform disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Logging in...
              </div>
            ) : (
              "Login as Admin"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          <button
            onClick={() => navigate("/login")}
            className="text-yellow-600 font-semibold hover:underline disabled:opacity-50"
            disabled={isLoading}
          >
            Back to Login
          </button>
        </p>
      </div>
    </section>
  );
}

export default AdminLogin;