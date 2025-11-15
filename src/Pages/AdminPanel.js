// src/Pages/AdminPanel.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { 
  FiHome, FiUsers, FiFolder, FiCheckSquare, FiFileText, 
  FiTrendingUp, FiMessageSquare, FiImage, 
  FiSettings, FiAward, FiCalendar, FiBarChart2, FiSearch, 
  FiBell, FiUser, FiMenu, FiX, FiEye, FiDownload, FiArrowUpRight,
  FiFilter, FiPlus, FiActivity, FiLogOut,FiUpload
} from "react-icons/fi";
import AedIcon from "../components/AedIcon";
import AuthApiService from "../api/AuthApiService";

import AuthApiService from "../api/AuthApiService";
const AdminPanel = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [showLogoutDropdown, setShowLogoutDropdown] = useState(false);
  const navigate = useNavigate();

  // Admin auth guard + simulated loading
  useEffect(() => {
    const isAdminLoggedIn = sessionStorage.getItem("isAdminLoggedIn") === "true";
    const adminUser = sessionStorage.getItem("adminUser");

    if (!isAdminLoggedIn || !adminUser) {
      console.warn("⚠️ Unauthorized access to AdminPanel - redirecting to /admin-login");
      navigate("/admin-login", { replace: true });
      return;
    }

    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, [navigate]);

  // Logout function
  const handleLogout = async () => {
    try {
      console.log("Logging out admin...");
      await AuthApiService.adminLogout();
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      // Clear local admin state
      localStorage.removeItem('adminToken');
      navigate("/admin-login", { replace: true });
    }
  };

  
  const statsData = [
    { title: 'Total Users', value: '2,847', change: '+12%', icon: <FiUsers /> },
    { title: 'Active Projects', value: '156', change: '+8%', icon: <FiFolder /> },
    { title: 'Total Revenue', value: 'AED 245K', change: '+23%', icon: <FiTrendingUp /> },
    { title: 'Pending Tasks', value: '23', change: '-5%', icon: <FiCheckSquare /> },
  ];

 
  const projectsData = [
    {
      id: 1,
      title: "Wavely - AI-Powered Personalized Soundscapes",
      target: "AED 250,000",
      raised: "AED 30,122",
      progress: 12,
      rating: "4.8/5",
      status: "active",
      category: "Technology"
    },
    {
      id: 2,
      title: "Green Energy Solar Solutions",
      target: "AED 50,000,000",
      raised: "AED 0",
      progress: 0,
      rating: "Not rated",
      status: "pending",
      category: "Energy"
    },
    {
      id: 3,
      title: "Urban Farming Initiative",
      target: "AED 1,200,000",
      raised: "AED 850,000",
      progress: 71,
      rating: "4.9/5",
      status: "active",
      category: "Agriculture"
    }
  ];

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <FiHome /> },
    { id: "users", label: "Users Management", icon: <FiUsers /> },
    { id: "projects", label: "Projects Management", icon: <FiFolder /> },
    { id: "approvals", label: "Approvals", icon: <FiCheckSquare />, badge: 5 },
    { id: "kyc-aml", label: "KYC & AML", icon: <FiFileText />, badge: 2 },
    { id: "documents", label: "Documents", icon: <FiFileText /> },
    { id: "profits", label: "Profit Tracker", icon: <FiTrendingUp /> },
    { id: "investments", label: "Investments", icon: <AedIcon className="w-4 h-4" /> },
    { id: "chats", label: "Chats & Feedback", icon: <FiMessageSquare /> },
    { id: "gallery", label: "Gallery", icon: <FiImage /> },
    { id: "logs", label: "Logs & Stats", icon: <FiBarChart2 /> },
    { id: "showcase", label: "Investors Showcase", icon: <FiAward /> },
    { id: "meetings", label: "Meetings", icon: <FiCalendar /> },
    { id: "settings", label: "Settings", icon: <FiSettings /> },
  ];

  // Users Management Data
  const usersData = [
    {
      email: 'example@founder.com',
      fullName: 'John Doe',
      userType: 'Founder',
      projects: 'Project A',
      status: 'Active',
      transactions: 5,
      lastLogin: '2025-10-27 10:00',
      emailVerified: 'Yes',
      mobileVerified: 'Yes'
    },
    {
      email: 'investor@example.com',
      fullName: 'Jane Smith',
      userType: 'Investor',
      projects: 'Project B, Project C',
      status: 'Active',
      transactions: 8,
      lastLogin: '2025-10-28 09:30',
      emailVerified: 'Yes',
      mobileVerified: 'No'
    }
  ];

  // Projects Management Data
  const adminProjectsData = [
    {
      id: '123',
      name: 'Project A',
      stage: 'Seed',
      amountRaising: '100000 AED',
      amountRaised: '50000 AED',
      investors: 10,
      status: 'Pending'
    },
    {
      id: '124',
      name: 'Project B',
      stage: 'Pre-Seed',
      amountRaising: '50000 AED',
      amountRaised: '25000 AED',
      investors: 5,
      status: 'Approved'
    }
  ];

  // Dashboard Stats from original admin panel
  const dashboardStats = [
    { 
      title: 'No. of Founders', 
      value: '9', 
      subtitle: 'Default starting',
      icon: <FiUsers />,
      color: 'yellow'
    },
    { 
      title: 'No. of Investors', 
      value: '27', 
      subtitle: 'Default starting',
      icon: <FiUsers />,
      color: 'yellow'
    },
    { 
      title: 'Total Amount Raised', 
      value: '8,300 AED', 
      subtitle: 'Default starting',
      icon: <AedIcon className="w-4 h-4" />,
      color: 'yellow'
    },
    { 
      title: 'Total Projects', 
      value: '9', 
      subtitle: 'Across all stages',
      icon: <FiFolder />,
      color: 'yellow'
    }
  ];

  const projectStages = [
    { stage: 'Ideation', count: 3 },
    { stage: 'Pre-Seed', count: 5 },
    { stage: 'Seed', count: 1 },
    { stage: 'Series A', count: 0 },
    { stage: 'Series B', count: 0 },
    { stage: 'Series C', count: 0 },
    { stage: 'IPO', count: 0 }
  ];

  const recentActivities = [
    { 
      action: 'New user signup', 
      details: 'investor@example.com (Investor)',
      time: '2025-10-28 12:10 AM'
    },
    { 
      action: 'Project submission', 
      details: 'Project 123 submitted for approval',
      time: '2025-10-27 11:45 PM'
    },
    { 
      action: 'KYC submission', 
      details: 'KYC submitted by user@example.com',
      time: '2025-10-27 10:30 PM'
    }
  ];

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  // Users Management Component
  const UsersManagement = () => {
    const [filters, setFilters] = useState({
      userType: '',
      status: ''
    });

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                <FiUsers className="mr-3 text-yellow-600" />
                Users Management
              </h2>
              <p className="text-gray-600 mt-2">
                View and manage all users, their projects, status, transactions, login dates, etc.
              </p>
            </div>
          </div>

          {/* Filter Section */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiFilter className="mr-2" />
                Filter Users
              </h3>
              <div className="flex gap-3">
                <button className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center">
                  <FiPlus className="mr-2" />
                  Add User
                </button>
                <button className="border border-gray-300 hover:border-gray-400 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center">
                  <FiDownload className="mr-2" />
                  Export
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">User Type:</label>
                <select 
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  value={filters.userType}
                  onChange={(e) => setFilters({...filters, userType: e.target.value})}
                >
                  <option value="">All</option>
                  <option>Founder</option>
                  <option>Investor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status:</label>
                <select 
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                >
                  <option value="">All</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>
              <div className="flex items-end">
                <button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white p-3 rounded-lg font-medium transition-colors">
                  Apply Filters
                </button>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Full Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Projects</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transactions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email Verified</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobile Verified</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {usersData.map((user, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.fullName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.userType === 'Founder' ? 'bg-yellow-100 text-yellow-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {user.userType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.projects}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.transactions}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.lastLogin}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.emailVerified === 'Yes' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {user.emailVerified}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.mobileVerified === 'Yes' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {user.mobileVerified}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button className="text-yellow-600 hover:text-yellow-900 bg-yellow-50 hover:bg-yellow-100 px-3 py-1 rounded-lg transition-colors">
                          View
                        </button>
                        <button className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-lg transition-colors">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Projects Management Component
  const ProjectsManagement = () => {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                <FiFolder className="mr-3 text-yellow-600" />
                Projects Management
              </h2>
              <p className="text-gray-600 mt-2">
                List and manage projects, including details, stages, shareholders, etc.
              </p>
            </div>
          </div>

          {/* Projects Table */}
          <div className="overflow-x-auto mb-8">
            <table className="w-full table-auto">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stage</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Raising</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Raised</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No. of Investors</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {adminProjectsData.map((project, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{project.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{project.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        {project.stage}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {typeof project.amountRaising === 'string' && /\bAED\b/.test(project.amountRaising)
                        ? (() => {
                            const cleaned = project.amountRaising.replace(/\s*AED\s*/g, '').trim();
                            return <span className="inline-flex items-center"><AedIcon /> {cleaned}</span>;
                          })()
                        : project.amountRaising}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {typeof project.amountRaised === 'string' && /\bAED\b/.test(project.amountRaised)
                        ? (() => {
                            const cleaned = project.amountRaised.replace(/\s*AED\s*/g, '').trim();
                            return <span className="inline-flex items-center"><AedIcon /> {cleaned}</span>;
                          })()
                        : project.amountRaised}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{project.investors}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        project.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {project.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button className="text-yellow-600 hover:text-yellow-900 bg-yellow-50 hover:bg-yellow-100 px-3 py-1 rounded-lg transition-colors">
                          View
                        </button>
                        <button className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-lg transition-colors">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Additional Features */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Project to Dashboard</h3>
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Project ID:</label>
                  <input type="text" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500" />
                </div>
                <button type="submit" className="w-full bg-yellow-600 hover:bg-yellow-700 text-white p-3 rounded-lg font-medium transition-colors">
                  Add to Dashboard
                </button>
              </form>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Set Investment Limits</h3>
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Project ID:</label>
                  <input type="text" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Min Amount:</label>
                    <input type="number" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Max Amount:</label>
                    <input type="number" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-yellow-600 hover:bg-yellow-700 text-white p-3 rounded-lg font-medium transition-colors">
                  Set Limits
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const GalleryManagement = () => {
    const [uploading, setUploading] = useState(false);
    const [galleryData, setGalleryData] = useState({
      season: "",
      episode: "",
      event_name: "",
      images: []
    });

    const handleInputChange = (field, value) => {
      setGalleryData(prev => ({
        ...prev,
        [field]: value
      }));
    };

    const handleImageSelect = (event) => {
      const files = Array.from(event.target.files);
      
      // Validate file count (max 5)
      if (files.length > 5) {
        alert("Maximum 5 images allowed per upload");
        return;
      }

      // Validate file types
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      const invalidFiles = files.filter(file => !validTypes.includes(file.type));
      
      if (invalidFiles.length > 0) {
        alert("Please select only image files (JPEG, PNG, GIF, WebP)");
        return;
      }

      setGalleryData(prev => ({
        ...prev,
        images: files
      }));
    };

    const handleUpload = async () => {
      // Validation
      if (!galleryData.season.trim()) {
        alert("Please enter season");
        return;
      }
      if (!galleryData.episode.trim()) {
        alert("Please enter episode");
        return;
      }
      if (!galleryData.event_name.trim()) {
        alert("Please enter event name");
        return;
      }
      if (galleryData.images.length === 0) {
        alert("Please select at least one image");
        return;
      }

      try {
        setUploading(true);
        const response = await AuthApiService.uploadGalleryPhotos(galleryData);
        
        if (response.status === true) {
          alert("Gallery photos uploaded successfully!");
          // Reset form
          setGalleryData({
            season: "",
            episode: "",
            event_name: "",
            images: []
          });
          // Clear file input
          document.querySelector('input[type="file"]').value = "";
        }
      } catch (error) {
        console.error("Upload failed:", error);
        alert("Upload failed: " + error.message);
      } finally {
        setUploading(false);
      }
    };

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                <FiImage className="mr-3 text-yellow-600" />
                Gallery Management
              </h2>
              <p className="text-gray-600 mt-2">
                Upload event photos by season and episode (Max 5 images per upload)
              </p>
            </div>
          </div>

          {/* Upload Form */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Upload New Photos</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Season *
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="e.g., Season 1, Winter 2024"
                  value={galleryData.season}
                  onChange={(e) => handleInputChange("season", e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Episode *
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="e.g., Episode 1, Launch Event"
                  value={galleryData.episode}
                  onChange={(e) => handleInputChange("episode", e.target.value)}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Name *
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="e.g., Product Launch, Investor Meet"
                  value={galleryData.event_name}
                  onChange={(e) => handleInputChange("event_name", e.target.value)}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Images * (Max 5 images)
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  onChange={handleImageSelect}
                />
                <p className="text-sm text-gray-500 mt-2">
                  Selected files: {galleryData.images.length} / 5
                  {galleryData.images.map((file, index) => (
                    <span key={index} className="block text-xs text-gray-600">
                      • {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  ))}
                </p>
              </div>
            </div>

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center"
            >
              {uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <FiUpload className="mr-2" />
                  Upload Photos
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };


  // Dashboard Component
  const Dashboard = () => {
    return (
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome back, Admin! 👋</h1>
          <p className="text-gray-600">Here's what's happening with your platform today.</p>
        </div>

        {/* Stats Grid - Professional Admin Panel Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {dashboardStats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${
                  stat.color === 'yellow' ? 'bg-yellow-100 text-yellow-600' :
                  'bg-yellow-100 text-yellow-600'
                }`}>
                  {stat.icon}
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-1">
                {typeof stat.value === 'string' && /\bAED\b/.test(stat.value)
                  ? (
                    (() => {
                      const cleaned = stat.value.replace(/\s*AED\s*/g, '').replace(/^,|,$/g, '');
                      return <span className="inline-flex items-center"><AedIcon /> {cleaned}</span>;
                    })()
                  )
                  : stat.value}
              </h3>
              <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
              <p className="text-gray-500 text-xs mt-1">{stat.subtitle}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Project Stages Table */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Project Stages</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stage</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Count</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {projectStages.map((stage, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 text-sm text-gray-900">{stage.stage}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{stage.count}</td>
                      <td className="px-4 py-3">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(stage.count / 9) * 100}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{activity.action}</p>
                    <p className="text-sm text-gray-600">{activity.details}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active Projects Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">Active Projects</h2>
            <button className="text-yellow-600 hover:text-yellow-700 font-medium text-sm flex items-center">
              View All <FiArrowUpRight className="ml-1" />
            </button>
          </div>

          <div className="space-y-6">
            {projectsData.map((project) => (
              <div key={project.id} className="border border-gray-200 rounded-lg p-6 hover:border-yellow-300 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">{project.title}</h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>
                        Target: <strong>
                          {typeof project.target === 'string' && /\bAED\b/.test(project.target)
                            ? (() => {
                                const cleaned = project.target.replace(/\s*AED\s*/g, '').trim();
                                return <span className="inline-flex items-center"><AedIcon /> {cleaned}</span>;
                              })()
                            : project.target}
                        </strong>
                      </span>
                      <span>
                        Raised: <strong>
                          {typeof project.raised === 'string' && /\bAED\b/.test(project.raised)
                            ? (() => {
                                const cleaned = project.raised.replace(/\s*AED\s*/g, '').trim();
                                return <span className="inline-flex items-center"><AedIcon /> {cleaned}</span>;
                              })()
                            : project.raised}
                        </strong>
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        project.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {project.status}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">{project.category}</span>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>Rated: {project.rating}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      Details
                    </button>
                    <button className="px-4 py-2 text-sm bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
                      Manage
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-yellow-500 hover:bg-yellow-50 transition-colors group">
              <FiUsers className="text-gray-400 group-hover:text-yellow-600 text-xl mb-2" />
              <span className="text-sm font-medium text-gray-600 group-hover:text-yellow-700">Add User</span>
            </button>
            <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-yellow-500 hover:bg-yellow-50 transition-colors group">
              <FiFolder className="text-gray-400 group-hover:text-yellow-600 text-xl mb-2" />
              <span className="text-sm font-medium text-gray-600 group-hover:text-yellow-700">Create Project</span>
            </button>
            <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-yellow-500 hover:bg-yellow-50 transition-colors group">
              <FiCheckSquare className="text-gray-400 group-hover:text-yellow-600 text-xl mb-2" />
              <span className="text-sm font-medium text-gray-600 group-hover:text-yellow-700">Review</span>
            </button>
            <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-yellow-500 hover:bg-yellow-50 transition-colors group">
              <FiBarChart2 className="text-gray-400 group-hover:text-yellow-600 text-xl mb-2" />
              <span className="text-sm font-medium text-gray-600 group-hover:text-yellow-700">Reports</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Default Section Component for other sections
  const DefaultSection = () => {
    const currentSection = menuItems.find(item => item.id === activeSection);
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            {currentSection?.icon}
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {currentSection?.label}
          </h2>
          <p className="text-gray-600 mb-6">
            This section is under development. Full functionality coming soon.
          </p>
          <div className="flex gap-3 justify-center">
            <button className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center">
              <FiEye className="mr-2" />
              View Data
            </button>
            <button className="border border-gray-300 hover:border-gray-400 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors flex items-center">
              <FiDownload className="mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 fixed w-full z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left Section */}
            <div className="flex items-center space-x-4">
              <button 
                onClick={toggleSidebar}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
              </button>
              <div className="flex items-center space-x-3">
                <div className="bg-yellow-600 p-2 rounded-lg">
                  <FiTrendingUp className="text-white text-xl" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">EternalShares</h1>
                  <p className="text-sm text-gray-600">Admin Panel</p>
                </div>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-4">
              <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <FiBell className="text-gray-600" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  3
                </span>
              </button>
              
              {/* User Profile with Logout Dropdown */}
              <div className="relative">
                <div 
                  className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() => setShowLogoutDropdown(!showLogoutDropdown)}
                >
                  <div className="w-8 h-8 bg-yellow-600 rounded-full flex items-center justify-center">
                    <FiUser className="text-white text-sm" />
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-gray-800">Admin User</p>
                    <p className="text-xs text-gray-600">Super Admin</p>
                  </div>
                </div>

                {/* Logout Dropdown */}
                {showLogoutDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-800">Admin User</p>
                      <p className="text-xs text-gray-500">admin@eternalshares.com</p>
                    </div>
                    <button 
                      className="w-full flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                      onClick={handleLogout}
                    >
                      <FiLogOut className="mr-3" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Click outside to close dropdown */}
      {showLogoutDropdown && (
        <div 
          className="fixed inset-0 z-40"
          onClick={() => setShowLogoutDropdown(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex pt-16">
        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 bg-white shadow-sm border-r border-gray-200
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:mt-0 mt-16
        `}>
          {/* Sidebar Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              {/* Optional: Add sidebar header content here */}
            </div>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200
                  ${activeSection === item.id 
                    ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                  }
                `}
              >
                <div className={`
                  p-2 rounded-lg
                  ${activeSection === item.id ? 'bg-yellow-600 text-white' : 'bg-gray-100 text-gray-600'}
                `}>
                  {item.icon}
                </div>
                <span className="flex-1 text-left font-medium text-sm">{item.label}</span>
                {item.badge && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={toggleSidebar}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-6 lg:p-8 min-h-screen bg-gray-50/50 lg:ml-0">
          {/* Render Active Section */}
          {activeSection === "dashboard" && <Dashboard />}
          {activeSection === "users" && <UsersManagement />}
          {activeSection === "projects" && <ProjectsManagement />}
          {activeSection === "gallery" && <GalleryManagement />} 
          {!["dashboard", "users", "projects", "gallery"].includes(activeSection) && <DefaultSection />}
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;