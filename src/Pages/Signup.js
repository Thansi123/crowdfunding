import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Upload, Camera, Trash2, Eye, EyeOff, User, Mail, Phone, 
  Calendar, MapPin, Flag, Lock, FileText, Rocket, Shield, 
  Globe, TrendingUp, Users 
} from "lucide-react";

// Country list
const countries = [
  { name: "United Arab Emirates", code: "+971" },
  { name: "India", code: "+91" },
  { name: "United States", code: "+1" },
  { name: "United Kingdom", code: "+44" },
  { name: "Canada", code: "+1" },
  { name: "Germany", code: "+49" },
  { name: "Australia", code: "+61" },
  { name: "Saudi Arabia", code: "+966" },
  { name: "Qatar", code: "+974" },
  { name: "Oman", code: "+968" },
  { name: "Pakistan", code: "+92" },
  { name: "Bangladesh", code: "+880" },
  { name: "Nepal", code: "+977" },
  { name: "Sri Lanka", code: "+94" },
  { name: "China", code: "+86" },
  { name: "Japan", code: "+81" },
  { name: "South Korea", code: "+82" },
  { name: "Singapore", code: "+65" },
  { name: "Malaysia", code: "+60" },
  { name: "Indonesia", code: "+62" },
  { name: "Philippines", code: "+63" },
  { name: "Thailand", code: "+66" },
  { name: "Vietnam", code: "+84" },
  { name: "Egypt", code: "+20" },
  { name: "South Africa", code: "+27" },
  { name: "Kenya", code: "+254" },
  { name: "Nigeria", code: "+234" },
  { name: "Turkey", code: "+90" },
  { name: "Russia", code: "+7" },
  { name: "France", code: "+33" },
  { name: "Italy", code: "+39" },
  { name: "Spain", code: "+34" },
  { name: "Brazil", code: "+55" },
  { name: "Mexico", code: "+52" },
  { name: "Argentina", code: "+54" },
  { name: "Chile", code: "+56" },
  { name: "Colombia", code: "+57" },
  { name: "New Zealand", code: "+64" },
];

function Signup() {
  const [formData, setFormData] = useState({
    userType: "Founder",
    fullName: "",
    dob: "",
    gender: "Male",
    nationality: "",
    country: "United Arab Emirates",
    countryCode: "+971",
    mobile: "",
    confirmMobile: "",
    email: "",
    residentType: "UAE Resident",
    password: "",
    confirmPassword: "",
    profilePhoto: null,
    passportFile: null,
    passportNumber: "",
    passportExpiry: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (files) {
      setFormData({ ...formData, [name]: files[0] });
    } else if (name === "userType") {
      // Only allow changing to Investor
      if (value === "Investor") {
        setFormData({
          ...formData,
          userType: value,
          country: "",
          countryCode: "",
        });
      }
    } else if (name === "country") {
      const selectedCountry = countries.find((c) => c.name === value);
      setFormData({
        ...formData,
        country: value,
        countryCode: selectedCountry ? selectedCountry.code : "",
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const validate = () => {
    let newErrors = {};
    if (formData.password !== formData.confirmPassword)
      newErrors.password = "Passwords do not match";
    if (formData.mobile !== formData.confirmMobile)
      newErrors.mobile = "Mobile numbers do not match";
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }
    console.log("Signup Payload:", formData);
    alert("Signup successful!");
  };

  const benefits = [
    { icon: <Rocket className="w-6 h-6" />, title: "Launch Projects", desc: "Showcase your innovative ideas to global investors" },
    { icon: <TrendingUp className="w-6 h-6" />, title: "Smart Investing", desc: "Access curated investment opportunities" },
    { icon: <Globe className="w-6 h-6" />, title: "Global Network", desc: "Connect with founders and investors worldwide" },
    { icon: <Shield className="w-6 h-6" />, title: "Secure Platform", desc: "Bank-level security for all transactions" },
    { icon: <Users className="w-6 h-6" />, title: "Growth Tools", desc: "Analytics and insights to track your progress" },
  ];

  return (
    <section className="min-h-screen bg-gradient-to-br from-gray-900 via-yellow-900 to-yellow-800 pt-24 pb-8 px-4 sm:px-6 lg:px-8">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-yellow-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-600 rounded-full blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-yellow-400 rounded-full blur-3xl opacity-10 animate-pulse delay-500"></div>
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* Header with Perfect Spacing */}
        <div className={`text-center mb-12 transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}>
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full mb-6 shadow-2xl animate-bounce-slow">
            <User className="text-white w-10 h-10" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
            Join EternalShares
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto leading-relaxed">
            Start your investment journey with us. Create your account in just a few steps.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Side - Benefits */}
          <div className="lg:col-span-1">
            <div className={`bg-gray-800 bg-opacity-60 rounded-3xl p-8 backdrop-blur-sm border border-gray-700 shadow-2xl transition-all duration-700 delay-300 ${
              isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'
            }`}>
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <span className="text-yellow-400">✨</span>
                Why Join Us?
              </h3>
              
              <div className="space-y-6">
                {benefits.map((benefit, index) => (
                  <div 
                    key={index}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-gray-700 bg-opacity-50 border border-gray-600 hover:border-yellow-500 transition-all duration-300 hover:scale-105 group"
                  >
                    <div className="text-yellow-400 group-hover:scale-110 transition-transform duration-300">
                      {benefit.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-white text-lg mb-1">{benefit.title}</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Stats */}
              <div className="mt-10 grid grid-cols-2 gap-4 text-center">
                <div className="bg-yellow-500 bg-opacity-20 rounded-2xl p-4 border border-yellow-500 border-opacity-30 hover:border-opacity-60 transition-all duration-300">
                  <div className="text-3xl font-bold text-yellow-400 mb-1">500+</div>
                  <div className="text-sm text-gray-300">Active Projects</div>
                </div>
                <div className="bg-yellow-500 bg-opacity-20 rounded-2xl p-4 border border-yellow-500 border-opacity-30 hover:border-opacity-60 transition-all duration-300">
                  <div className="text-3xl font-bold text-yellow-400 mb-1">10K+</div>
                  <div className="text-sm text-gray-300">Investors</div>
                </div>
              </div>

              {/* Trust Badge */}
              <div className="mt-8 p-4 bg-green-500 bg-opacity-20 rounded-2xl border border-green-500 border-opacity-30">
                <div className="flex items-center gap-3">
                  <Shield className="text-green-400 w-5 h-5" />
                  <div>
                    <p className="text-green-400 font-semibold text-sm">Verified Platform</p>
                    <p className="text-green-300 text-xs">UAE Licensed & Regulated</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Form */}
          <div className="lg:col-span-2">
            <div className={`bg-gray-900 bg-opacity-80 rounded-3xl p-6 md:p-8 backdrop-blur-sm border border-gray-700 shadow-2xl transition-all duration-700 delay-500 ${
              isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <h2 className="text-3xl font-bold text-white">Create Your Account</h2>
                <div className="flex items-center gap-2 bg-green-500 bg-opacity-20 px-4 py-2 rounded-full border border-green-500 border-opacity-30">
                  <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
                  <span className="text-white font-medium text-sm">Investor</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Profile Photo */}
                <div className="text-center">
                  <label className="block text-sm font-medium text-gray-200 mb-4">
                    Profile Photo
                  </label>
                  {formData.profilePhoto ? (
                    <div className="flex flex-col items-center space-y-4">
                      <div className="relative">
                        <img
                          src={URL.createObjectURL(formData.profilePhoto)}
                          alt="Profile"
                          className="w-32 h-32 rounded-full object-cover border-4 border-yellow-500 shadow-2xl animate-scale-in"
                        />
                        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex gap-2">
                          <label className="cursor-pointer bg-yellow-600 text-white p-3 rounded-full shadow-lg hover:bg-yellow-700 transition-all duration-300 hover:scale-110">
                            <Camera size={18} />
                            <input
                              type="file"
                              name="profilePhoto"
                              accept="image/*"
                              hidden
                              onChange={handleChange}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, profilePhoto: null })}
                            className="bg-gray-700 text-white p-3 rounded-full shadow-lg hover:bg-gray-800 transition-all duration-300 hover:scale-110"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label className="cursor-pointer inline-flex flex-col items-center gap-3 p-8 border-2 border-dashed border-gray-600 rounded-3xl hover:border-yellow-500 transition-all duration-300 hover:scale-105 group">
                      <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center group-hover:bg-yellow-500 group-hover:scale-110 transition-all duration-300">
                        <Upload className="text-yellow-400 group-hover:text-white transition-colors duration-300" size={28} />
                      </div>
                      <div className="text-center">
                        <span className="text-white font-medium text-lg">Upload Photo</span>
                        <p className="text-gray-400 text-sm mt-2">PNG, JPG up to 5MB</p>
                      </div>
                      <input
                        type="file"
                        name="profilePhoto"
                        accept="image/*"
                        hidden
                        onChange={handleChange}
                      />
                    </label>
                  )}
                </div>

                {/* User Type & Basic Info */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="animate-fade-in-up" style={{ animationDelay: '600ms' }}>
                    <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
                      <User size={18} />
                      User Type
                    </label>
                    <select
                      name="userType"
                      value={formData.userType}
                      onChange={handleChange}
                      className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                    >
                      <option value="Founder" disabled>Founder (Contact Support)</option>
                      <option value="Investor">Investor</option>
                    </select>
                    <p className="text-yellow-400 text-sm mt-2">
                      For Founder registration, please contact our support team
                    </p>
                  </div>

                  <div className="animate-fade-in-up" style={{ animationDelay: '700ms' }}>
                    <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
                      <User size={18} />
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="animate-fade-in-up" style={{ animationDelay: '800ms' }}>
                    <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
                      <Calendar size={18} />
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      required
                      className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                    />
                  </div>

                  <div className="animate-fade-in-up" style={{ animationDelay: '900ms' }}>
                    <label className="block text-sm font-medium text-gray-200 mb-3">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-gray-800 bg-opacity-50 rounded-3xl p-6 animate-fade-in-up" style={{ animationDelay: '1000ms' }}>
                  <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
                    <Phone size={20} />
                    Contact Information
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-3">
                        Nationality
                      </label>
                      <input
                        type="text"
                        name="nationality"
                        value={formData.nationality}
                        onChange={handleChange}
                        className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                        placeholder="Your nationality"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-3">
                        Resident Type
                      </label>
                      <select
                        name="residentType"
                        value={formData.residentType}
                        onChange={handleChange}
                        className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                      >
                        <option value="UAE Resident">UAE Resident</option>
                        <option value="Tourist/Visitor">Tourist/Visitor</option>
                      </select>
                    </div>

                    <div className="md:col-span-2 grid grid-cols-3 gap-6">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
                          <MapPin size={18} />
                          Country
                        </label>
                        <select
                          name="country"
                          value={formData.country}
                          onChange={handleChange}
                          disabled={formData.userType === "Founder"}
                          className={`w-full border border-gray-600 rounded-2xl p-4 focus:ring-2 focus:ring-yellow-500 bg-gray-800 text-white transition-all duration-300 ${
                            formData.userType === "Founder" ? "opacity-60 cursor-not-allowed" : ""
                          }`}
                        >
                          <option value="">Select Country</option>
                          {countries.map((c, i) => (
                            <option key={i} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
                          <Flag size={18} />
                          Code
                        </label>
                        <input
                          type="text"
                          name="countryCode"
                          value={formData.countryCode}
                          readOnly
                          className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-gray-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-3">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                        placeholder="Enter mobile number"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-3">
                        Confirm Mobile
                      </label>
                      <input
                        type="tel"
                        name="confirmMobile"
                        value={formData.confirmMobile}
                        onChange={handleChange}
                        className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                        placeholder="Confirm mobile number"
                      />
                      {errors.mobile && <p className="text-red-400 text-sm mt-2">{errors.mobile}</p>}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
                        <Mail size={18} />
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>
                </div>

                {/* Passport Information */}
                <div className="bg-gray-800 bg-opacity-50 rounded-3xl p-6 animate-fade-in-up" style={{ animationDelay: '1100ms' }}>
                  <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
                    <FileText size={20} />
                    Passport Information
                  </h3>
                  
                  <div className="space-y-6">
                    {/* Passport Upload */}
                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-4">
                        Upload Passport Copy
                      </label>
                      {formData.passportFile ? (
                        <div className="flex items-center justify-between bg-gray-700 rounded-2xl p-5 border border-gray-600">
                          <div className="flex items-center gap-4">
                            <FileText className="text-yellow-400" size={24} />
                            <div>
                              <p className="text-white font-medium">{formData.passportFile.name}</p>
                              <p className="text-gray-400 text-sm">Successfully uploaded</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, passportFile: null })}
                            className="text-red-400 hover:text-red-300 transition-colors duration-300 hover:scale-110"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      ) : (
                        <label className="cursor-pointer flex flex-col items-center gap-4 p-8 border-2 border-dashed border-gray-600 rounded-2xl hover:border-yellow-500 transition-all duration-300 hover:scale-105 group">
                          <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center group-hover:bg-yellow-500 group-hover:scale-110 transition-all duration-300">
                            <Upload className="text-yellow-400 group-hover:text-white transition-colors duration-300" size={24} />
                          </div>
                          <div className="text-center">
                            <span className="text-white font-medium text-lg">Upload Passport Copy</span>
                            <p className="text-gray-400 text-sm mt-2">PDF, JPG, PNG up to 10MB</p>
                          </div>
                          <input
                            type="file"
                            name="passportFile"
                            accept="application/pdf,image/*"
                            hidden
                            onChange={handleChange}
                          />
                        </label>
                      )}
                    </div>

                    {/* Passport Details */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-200 mb-3">
                          Passport Number
                        </label>
                        <input
                          type="text"
                          name="passportNumber"
                          value={formData.passportNumber}
                          onChange={handleChange}
                          className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                          placeholder="Enter passport number"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-200 mb-3">
                          Passport Expiry Date
                        </label>
                        <input
                          type="date"
                          name="passportExpiry"
                          value={formData.passportExpiry}
                          onChange={handleChange}
                          className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Security Section */}
                <div className="bg-gray-800 bg-opacity-50 rounded-3xl p-6 animate-fade-in-up" style={{ animationDelay: '1200ms' }}>
                  <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
                    <Lock size={20} />
                    Security & Password
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-200 mb-3">
                        Password
                      </label>
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full border border-gray-600 rounded-2xl p-4 pr-12 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                        placeholder="Create password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-12 text-gray-400 hover:text-yellow-500 transition-colors duration-300"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>

                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-200 mb-3">
                        Confirm Password
                      </label>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="w-full border border-gray-600 rounded-2xl p-4 pr-12 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                        placeholder="Confirm password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-12 text-gray-400 hover:text-yellow-500 transition-colors duration-300"
                      >
                        {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                      {errors.password && <p className="text-red-400 text-sm mt-2">{errors.password}</p>}
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="animate-fade-in-up" style={{ animationDelay: '1300ms' }}>
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white py-5 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-500 hover:from-yellow-600 hover:to-yellow-700"
                  >
                    {formData.userType === "Founder" ? "Contact Support for Founder Access" : "Create Investor Account"}
                  </button>
                </div>

                {/* Login Link */}
                <div className="text-center animate-fade-in-up" style={{ animationDelay: '1400ms' }}>
                  <p className="text-gray-300 text-lg">
                    Already have an account?{" "}
                    <Link to="/login" className="text-yellow-400 font-semibold hover:text-yellow-300 transition-colors duration-300 underline">
                      Sign In
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes bounceSlow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }
        .animate-scale-in {
          animation: scaleIn 0.5s ease-out forwards;
        }
        .animate-bounce-slow {
          animation: bounceSlow 2s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}

export default Signup;