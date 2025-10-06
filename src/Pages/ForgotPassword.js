import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import AuthApiService from "../api/AuthApiService"; // Adjust path as needed

function ForgotPassword() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Reset Password
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear message when user starts typing
    if (message.text) setMessage({ type: "", text: "" });
  };

  // ✅ Send OTP handler
  const handleSendOtp = async () => {
    if (!formData.email) {
      setMessage({ type: "error", text: "Please enter your email first." });
      return;
    }

    setLoading(true);
    try {
      await AuthApiService.sendForgotPasswordOTP(formData.email);
      setMessage({ 
        type: "success", 
        text: "📩 OTP has been sent to your email!" 
      });
      setOtpSent(true);
      setStep(2);
    } catch (error) {
      setMessage({ 
        type: "error", 
        text: error.message || "Failed to send OTP. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Verify OTP handler
  const handleVerifyOtp = async () => {
    if (!formData.otp) {
      setMessage({ type: "error", text: "Please enter the OTP." });
      return;
    }

    setLoading(true);
    try {
      await AuthApiService.verifyForgotPasswordOTP(formData.email, formData.otp);
      setMessage({ 
        type: "success", 
        text: "✅ OTP verified successfully!" 
      });
      setOtpVerified(true);
      setStep(3);
    } catch (error) {
      setMessage({ 
        type: "error", 
        text: error.message || "Invalid OTP. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Resend OTP handler
  const handleResendOtp = async () => {
    setLoading(true);
    try {
      await AuthApiService.resendForgotPasswordOTP(formData.email);
      setMessage({ 
        type: "success", 
        text: "📩 New OTP has been sent to your email!" 
      });
    } catch (error) {
      setMessage({ 
        type: "error", 
        text: error.message || "Failed to resend OTP. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Reset Password handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match!" });
      return;
    }

    if (formData.password.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters long." });
      return;
    }

    setLoading(true);
    try {
      await AuthApiService.resetPassword(
        formData.email,
        formData.otp,
        formData.password
      );
      
      setMessage({ 
        type: "success", 
        text: "✅ Password reset successfully! Redirecting to login..." 
      });
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate("/login");
      }, 2000);
      
    } catch (error) {
      setMessage({ 
        type: "error", 
        text: error.message || "Failed to reset password. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  const renderMessage = () => {
    if (!message.text) return null;
    
    const bgColor = message.type === "error" ? "bg-red-600" : "bg-green-600";
    
    return (
      <div className={`p-3 rounded-lg text-white text-center mb-4 ${bgColor}`}>
        {message.text}
      </div>
    );
  };

  return (
    <section className="relative flex justify-center items-center min-h-screen overflow-hidden">
      {/* ✅ Background gradient animation */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-700 via-yellow-500 to-yellow-500 animate-gradient-diagonal z-0"></div>

      {/* Main Card */}
      <div className="bg-gray-900 shadow-2xl rounded-2xl p-8 w-full max-w-md transform transition-all duration-500 hover:scale-105 animate-fadeIn z-10">
        {/* Title */}
        <h2 className="text-3xl font-extrabold text-center text-white mb-4 animate-pulse">
          Reset Your Password 🔑
        </h2>
        
        {/* Progress Steps */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center">
            {[1, 2, 3].map((stepNumber) => (
              <React.Fragment key={stepNumber}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step >= stepNumber ? 'bg-yellow-500 text-gray-900' : 'bg-gray-700 text-gray-300'
                } font-semibold`}>
                  {stepNumber}
                </div>
                {stepNumber < 3 && (
                  <div className={`w-12 h-1 mx-2 ${
                    step > stepNumber ? 'bg-yellow-500' : 'bg-gray-700'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <p className="text-center text-gray-300 mb-6 text-sm">
          {step === 1 && "Enter your email to receive OTP"}
          {step === 2 && "Enter the OTP sent to your email"}
          {step === 3 && "Set your new password"}
        </p>

        {/* Message Display */}
        {renderMessage()}

        {/* Reset Password Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Step 1: Email Input */}
          {step === 1 && (
            <div>
              <label className="block text-white text-sm">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full border border-gray-600 rounded-lg px-4 py-2 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                placeholder="Enter your email"
                disabled={loading}
              />
            </div>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <div>
              <label className="block text-white text-sm">OTP</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="otp"
                  value={formData.otp}
                  onChange={handleChange}
                  required
                  className="flex-1 border border-gray-600 rounded-lg px-4 py-2 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                  placeholder="Enter OTP"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  className="px-4 py-2 bg-yellow-500 text-gray-900 rounded-lg font-semibold hover:bg-yellow-600 disabled:opacity-50 transition"
                >
                  {loading ? "Sending..." : "Resend"}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Password Reset */}
          {step === 3 && (
            <>
              {/* New Password */}
              <div className="relative">
                <label className="block text-white text-sm">New Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-600 rounded-lg px-4 py-2 pr-10 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                  placeholder="Enter new password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-gray-400 hover:text-yellow-600"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {/* Confirm Password */}
              <div className="relative">
                <label className="block text-white text-sm">Confirm Password</label>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-600 rounded-lg px-4 py-2 pr-10 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 transition"
                  placeholder="Confirm new password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-9 text-gray-400 hover:text-yellow-600"
                  disabled={loading}
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            {step === 1 && (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="w-full bg-yellow-500 text-gray-900 py-2 rounded-lg shadow-lg hover:bg-yellow-600 disabled:opacity-50 transition font-semibold"
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={loading}
                className="w-full bg-yellow-500 text-gray-900 py-2 rounded-lg shadow-lg hover:bg-yellow-600 disabled:opacity-50 transition font-semibold"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            )}

            {step === 3 && (
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-gray-800 to-yellow-600 text-white py-2 rounded-lg shadow-lg hover:opacity-90 disabled:opacity-50 transition font-semibold"
              >
                {loading ? "Resetting Password..." : "Reset Password"}
              </button>
            )}

            {/* Back Button */}
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                disabled={loading}
                className="w-full bg-gray-700 text-white py-2 rounded-lg hover:bg-gray-600 disabled:opacity-50 transition"
              >
                Back
              </button>
            )}
          </div>
        </form>

        {/* Back to Login */}
        <p className="text-sm text-gray-300 text-center mt-6">
          Remembered your password?{" "}
          <Link
            to="/login"
            className="text-yellow-400 font-semibold hover:underline"
          >
            Back to Login
          </Link>
        </p>
      </div>

      {/* ✅ Animations */}
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fadeIn {
            animation: fadeIn 0.6s ease-in-out;
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.8; }
          }
          .animate-pulse {
            animation: pulse 2s infinite;
          }
          @keyframes gradientDiagonal {
            0% { background-position: 0% 0%; }
            50% { background-position: 100% 100%; }
            100% { background-position: 0% 0%; }
          }
          .animate-gradient-diagonal {
            background-size: 300% 300%;
            animation: gradientDiagonal 15s ease infinite;
          }
        `}
      </style>
    </section>
  );
}

export default ForgotPassword;