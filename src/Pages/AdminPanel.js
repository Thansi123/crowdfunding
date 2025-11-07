// src/Pages/AdminPanel.js
import React, { useState, useEffect } from "react";
import { 
  FiHome, FiUsers, FiFolder, FiCheckSquare, FiFileText, 
  FiDollarSign, FiTrendingUp, FiMessageSquare, FiImage, 
  FiSettings, FiAward, FiCalendar, FiBarChart2, FiSearch, 
  FiBell, FiUser, FiMenu, FiX, FiEye, FiDownload 
} from "react-icons/fi";

const AdminPanel = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [loading, setLoading] = useState(true);

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Mock data
  const statsData = [
    { title: 'Total Users', value: '2,847', change: '+12%', icon: <FiUsers />, color: 'bg-blue-500' },
    { title: 'Active Projects', value: '156', change: '+8%', icon: <FiFolder />, color: 'bg-green-500' },
    { title: 'Total Revenue', value: '$245K', change: '+23%', icon: <FiTrendingUp />, color: 'bg-yellow-500' },
    { title: 'Pending Approvals', value: '23', change: '-5%', icon: <FiCheckSquare />, color: 'bg-red-500' },
  ];

  const recentActivities = [
    { user: 'John Smith', action: 'created new project', time: '2 min ago', type: 'success' },
    { user: 'Sarah Wilson', action: 'completed KYC verification', time: '1 hour ago', type: 'info' },
    { user: 'Mike Johnson', action: 'invested $50,000', time: '3 hours ago', type: 'success' },
    { user: 'Emma Davis', action: 'submitted documents', time: '5 hours ago', type: 'warning' },
  ];

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: <FiHome />, badge: null },
    { id: "users", label: "Users Management", icon: <FiUsers />, badge: null },
    { id: "projects", label: "Projects Management", icon: <FiFolder />, badge: null },
    { id: "approvals", label: "Approvals", icon: <FiCheckSquare />, badge: 5 },
    { id: "kyc-aml", label: "KYC & AML", icon: <FiFileText />, badge: 2 },
    { id: "documents", label: "Documents", icon: <FiFileText />, badge: null },
    { id: "profits", label: "Profit Tracker", icon: <FiDollarSign />, badge: null },
    { id: "investments", label: "Investments", icon: <FiTrendingUp />, badge: null },
    { id: "chats", label: "Chats & Feedback", icon: <FiMessageSquare />, badge: null },
    { id: "gallery", label: "Gallery", icon: <FiImage />, badge: null },
    { id: "logs", label: "Logs & Stats", icon: <FiBarChart2 />, badge: null },
    { id: "settings", label: "Settings", icon: <FiSettings />, badge: null },
    { id: "showcase", label: "Showcase", icon: <FiAward />, badge: null },
    { id: "meetings", label: "Meetings", icon: <FiCalendar />, badge: null },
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-lg border-b border-gray-200 fixed w-full z-50">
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
                <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 p-2 rounded-lg">
                  <FiTrendingUp className="text-white text-xl" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800">EternalShares</h1>
                  <p className="text-sm text-gray-600">Admin Panel</p>
                </div>
              </div>
            </div>

            {/* Center Section - Search */}
            <div className="hidden md:flex items-center flex-1 max-w-2xl mx-8">
              <div className="relative w-full">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users, projects, transactions..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-colors"
                />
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
              <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center">
                  <FiUser className="text-white text-sm" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-800">Admin User</p>
                  <p className="text-xs text-gray-600">Super Admin</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex pt-16">
        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 bg-white shadow-xl border-r border-gray-200
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          {/* Improved Sidebar Header */}
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg flex items-center justify-center">
                <FiMenu className="text-white text-sm" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">Admin Menu</h2>
                <p className="text-xs text-gray-500 mt-1">Management Panel</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-2">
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
                    ? 'bg-yellow-50 text-yellow-700 border border-yellow-200 shadow-sm' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                  }
                `}
              >
                <div className={`
                  p-2 rounded-lg
                  ${activeSection === item.id ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-600'}
                `}>
                  {item.icon}
                </div>
                <span className="flex-1 text-left font-medium">{item.label}</span>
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
        <main className="flex-1 p-6 lg:p-8 min-h-screen bg-gray-50/50">
          {/* Dashboard Content */}
          {activeSection === "dashboard" && (
            <div className="space-y-6">
              {/* Welcome Header */}
              <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-2xl p-8 text-white shadow-lg">
                <h1 className="text-3xl font-bold mb-2">Welcome back, Admin! 👋</h1>
                <p className="text-yellow-100 text-lg">Here's what's happening with your platform today.</p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statsData.map((stat, index) => (
                  <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-lg ${stat.color} text-white`}>
                        {stat.icon}
                      </div>
                      <span className={`text-sm font-medium ${
                        stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {stat.change}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-1">{stat.value}</h3>
                    <p className="text-gray-600 text-sm">{stat.title}</p>
                  </div>
                ))}
              </div>

              {/* Charts and Activity Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Chart Placeholder */}
                <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-800">Revenue Overview</h3>
                    <button className="text-sm text-yellow-600 hover:text-yellow-700 font-medium">
                      View Report
                    </button>
                  </div>
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <FiTrendingUp className="text-gray-400 text-4xl mx-auto mb-2" />
                      <p className="text-gray-500">Revenue chart will be displayed here</p>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
                    <button className="text-sm text-yellow-600 hover:text-yellow-700 font-medium">
                      View All
                    </button>
                  </div>
                  <div className="space-y-4">
                    {recentActivities.map((activity, index) => (
                      <div key={index} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          activity.type === 'success' ? 'bg-green-100 text-green-600' :
                          activity.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          <FiUser />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800">
                            <span className="font-semibold">{activity.user}</span> {activity.action}
                          </p>
                          <p className="text-xs text-gray-500">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Quick Actions</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-yellow-500 hover:bg-yellow-50 transition-colors group">
                    <FiUsers className="text-gray-400 group-hover:text-yellow-600 text-xl mb-2" />
                    <span className="text-sm font-medium text-gray-600 group-hover:text-yellow-700">Add User</span>
                  </button>
                  <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-yellow-500 hover:bg-yellow-50 transition-colors group">
                    <FiFolder className="text-gray-400 group-hover:text-yellow-600 text-xl mb-2" />
                    <span className="text-sm font-medium text-gray-600 group-hover:text-yellow-700">Create Project</span>
                  </button>
                  <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-yellow-500 hover:bg-yellow-50 transition-colors group">
                    <FiCheckSquare className="text-gray-400 group-hover:text-yellow-600 text-xl mb-2" />
                    <span className="text-sm font-medium text-gray-600 group-hover:text-yellow-700">Review</span>
                  </button>
                  <button className="flex flex-col items-center p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-yellow-500 hover:bg-yellow-50 transition-colors group">
                    <FiBarChart2 className="text-gray-400 group-hover:text-yellow-600 text-xl mb-2" />
                    <span className="text-sm font-medium text-gray-600 group-hover:text-yellow-700">Reports</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Other Sections */}
          {activeSection !== "dashboard" && (
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {menuItems.find(item => item.id === activeSection)?.icon}
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  {menuItems.find(item => item.id === activeSection)?.label}
                </h2>
                <p className="text-gray-600 mb-6">
                  This section is under development. Full functionality coming soon.
                </p>
                <div className="flex gap-3 justify-center">
                  <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                    <FiEye className="inline mr-2" />
                    View Data
                  </button>
                  <button className="border border-gray-300 hover:border-gray-400 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors">
                    <FiDownload className="inline mr-2" />
                    Export
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;