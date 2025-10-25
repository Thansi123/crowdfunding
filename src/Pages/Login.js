import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Eye, EyeOff, LogIn } from "lucide-react";
import AuthApiService from "../api/AuthApiService";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "founder",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    
    console.log("🆕 LOGIN ATTEMPT STARTED");
    console.log("🔍 Cookies before login:", document.cookie);
    
    try {
      const response = await AuthApiService.login({
        email: formData.email,
        password: formData.password,
      });

      console.log("✅ Login API response:", response);
      console.log("🔍 Cookies after login:", document.cookie);

      // Attempt to fetch profile to resolve authoritative role
      let resolvedRole = formData.role;
      try {
        const profile = await AuthApiService.getProfileByEmail(formData.email);
        const backendRole = profile?.data?.user_type || profile?.user_type || response?.data?.user_type || response?.user_type;
        if (backendRole && typeof backendRole === 'string') {
          resolvedRole = backendRole.toLowerCase();
        }
      } catch (roleErr) {
        console.warn('⚠️ Could not fetch profile for role, using selected role:', roleErr?.message);
      }

      // Store authentication data
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("user", JSON.stringify({
        name: formData.email.split('@')[0],
        email: formData.email,
        role: resolvedRole
      }));

      // Store the complete API response for debugging
      localStorage.setItem("loginResponse", JSON.stringify(response));

      console.log('🔍 DEBUG - Checking localStorage after login:');
      console.log('isLoggedIn:', localStorage.getItem('isLoggedIn'));
      console.log('user:', localStorage.getItem('user'));
      console.log('loginResponse:', localStorage.getItem('loginResponse'));
      console.log("🔍 Final cookies:", document.cookie);

      setIsLoading(false);

      // Redirect based on resolved role
      if (resolvedRole === "founder") {
        navigate("/founderDashboard", { replace: true });
      } else {
        const from = location.state?.from?.pathname || "/dashboard";
        navigate(from, { replace: true });
      }

    } catch (error) {
      console.error("❌ Login failed:", error);
      setError(error.message || "Login failed. Please check your credentials and try again.");
      setIsLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-gray-900 via-yellow-900 to-yellow-800 pt-24 pb-8 px-4 sm:px-6 lg:px-8">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-yellow-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-600 rounded-full blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-yellow-400 rounded-full blur-3xl opacity-10 animate-pulse delay-500"></div>
      </div>

      <div className="max-w-md mx-auto relative">
        {/* Login Card */}
        <div className="bg-gray-900 bg-opacity-80 rounded-3xl p-8 backdrop-blur-sm border border-gray-700 shadow-2xl transform transition-all duration-500 hover:scale-105">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full mb-4 shadow-lg">
              <LogIn className="text-white w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome Back 👋
            </h1>
            <p className="text-gray-300 text-lg">
              Sign in to your EternalShares account
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-2xl">
              <p className="text-red-400 text-center">{error}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full border border-gray-600 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 bg-gray-800 text-white placeholder-gray-400"
                placeholder="Enter your email"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-600 rounded-2xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 bg-gray-800 text-white placeholder-gray-400"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-gray-400 hover:text-yellow-500 transition-colors duration-300"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {/* Forgot Password */}
              <p className="text-sm text-right mt-2">
                <Link
                  to="/forgot-password"
                  className="text-yellow-400 hover:text-yellow-300 transition-colors duration-300"
                >
                  Forgot Password?
                </Link>
              </p>
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Login As
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full border border-gray-600 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 bg-gray-800 text-white"
                required
              >
                <option value="founder">Founder</option>
                <option value="investor">Investor</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-500 hover:from-yellow-600 hover:to-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Signing In...
                </div>
              ) : (
                "Login"
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="text-center mt-6">
            <p className="text-gray-300">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-yellow-400 font-semibold hover:text-yellow-300 transition-colors duration-300 underline"
              >
                Create Account
              </Link>
            </p>
          </div>

          {/* Admin Login Link */}
          <div className="text-center mt-4">
            <p className="text-gray-400 text-sm">
              Are you an admin?{" "}
              <Link
                to="/admin-login"
                className="text-yellow-400 hover:text-yellow-300 transition-colors duration-300"
              >
                Admin Portal
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;