import React, { useState, useEffect } from "react";
import {
  User,
  DollarSign,
  PieChart,
  Calendar,
  MessageCircle,
  Video,
  TrendingUp,
  Download,
  Settings,
  LogOut,
  Bell,
  Search,
  Filter,
  Eye,
  Star,
  Clock,
  MapPin,
  Target,
  Menu,
  X,
  FileText,
  Building,
  CreditCard,
  Shield,
  MessageSquare,
  Users,
  BarChart3,
  FileBarChart,
  Key
} from "lucide-react";

const InvestorDashboard = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Enhanced investor data
  const [investor, setInvestor] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+971 50 123 4567",
    location: "Dubai, UAE",
    totalInvested: 150000,
    totalProjects: 3,
    profileCompletion: 85,
    riskAppetite: "Medium",
    preferredSectors: ["Real Estate", "Technology"],
    kycStatus: "Pending"
  });

  // Enhanced investments data with multiple projects
  const [investments, setInvestments] = useState([
    {
      id: 1,
      projectName: "QiTaah",
      amount: 75000,
      date: "2024-03-15",
      sharePercentage: 5,
      currentValue: 82500,
      return: 10,
      status: "Active",
      category: "Technology",
      stage: "Seed",
      meetingLink: "https://meet.google.com/oqd-muyp-ttm",
      description: "AI-driven platform redefining real estate with proprietary Spider Web and Spider Mapping technologies.",
      progress: 75,
      nextProfit: "Oct 15, 2025",
      monthlyProfit: 10000,
      netProfit: 450
    },
    {
      id: 2,
      projectName: "Project B",
      amount: 50000,
      date: "2024-02-10",
      sharePercentage: 4,
      currentValue: 54000,
      return: 8,
      status: "Active",
      category: "Real Estate",
      stage: "Series A",
      meetingLink: "https://meet.google.com/abc-defg-hij",
      description: "Luxury residential development in Downtown Dubai.",
      progress: 90,
      nextProfit: "Nov 1, 2025",
      monthlyProfit: 7500,
      netProfit: 270
    },
    {
      id: 3,
      projectName: "Project C",
      amount: 25000,
      date: "2024-01-20",
      sharePercentage: 3,
      currentValue: 26000,
      return: 4,
      status: "Active",
      category: "Technology",
      stage: "Seed",
      description: "Fintech solution for cross-border payments.",
      progress: 60,
      nextProfit: "Dec 1, 2025",
      monthlyProfit: 5000,
      netProfit: 135
    }
  ]);

  // Financial Documents Data
  const [financialDocuments, setFinancialDocuments] = useState([
    {
      id: 1,
      projectName: "QiTaah",
      documents: [
        { id: 1, type: "Monthly Financial", period: "September 2025", format: "PDF", size: "2.4 MB" },
        { id: 2, type: "Monthly Financial", period: "August 2025", format: "PDF", size: "2.1 MB" },
        { id: 3, type: "Quarterly Financial", period: "Q3 2025", format: "PDF", size: "3.8 MB" },
        { id: 4, type: "Quarterly Financial", period: "Q2 2025", format: "PDF", size: "3.5 MB" },
        { id: 5, type: "Yearly Financial", period: "2024 Annual Report", format: "PDF", size: "8.2 MB" }
      ]
    },
    {
      id: 2,
      projectName: "Project B",
      documents: [
        { id: 1, type: "Monthly Financial", period: "September 2025", format: "PDF", size: "1.8 MB" },
        { id: 2, type: "Monthly Financial", period: "August 2025", format: "PDF", size: "1.7 MB" },
        { id: 3, type: "Quarterly Financial", period: "Q3 2025", format: "PDF", size: "2.9 MB" },
        { id: 4, type: "Yearly Financial", period: "2024 Annual Report", format: "PDF", size: "6.5 MB" }
      ]
    },
    {
      id: 3,
      projectName: "Project C",
      documents: [
        { id: 1, type: "Monthly Financial", period: "September 2025", format: "PDF", size: "1.2 MB" },
        { id: 2, type: "Quarterly Financial", period: "Q3 2025", format: "PDF", size: "2.1 MB" },
        { id: 3, type: "Yearly Financial", period: "2024 Annual Report", format: "PDF", size: "4.8 MB" }
      ]
    }
  ]);

  // Transaction History Data
  const [transactions, setTransactions] = useState([
    {
      id: 1,
      date: "Sep 15, 2025",
      type: "Profit Payout",
      amount: 450,
      project: "QiTaah"
    },
    {
      id: 2,
      date: "Aug 20, 2025",
      type: "Investment",
      amount: -75000,
      project: "QiTaah"
    },
    {
      id: 3,
      date: "Sep 10, 2025",
      type: "Profit Payout",
      amount: 270,
      project: "Project B"
    },
    {
      id: 4,
      date: "Jul 15, 2025",
      type: "Profit Payout",
      amount: 450,
      project: "QiTaah"
    },
    {
      id: 5,
      date: "Jun 20, 2025",
      type: "Investment",
      amount: -50000,
      project: "Project B"
    },
    {
      id: 6,
      date: "Jun 10, 2025",
      type: "Profit Payout",
      amount: 270,
      project: "Project B"
    }
  ]);

  const [activeTab, setActiveTab] = useState("overview");
  const [withdrawalData, setWithdrawalData] = useState({
    project: "",
    amount: 0,
    status: "Not Initiated",
    timer: "N/A"
  });

  const [bankDetails, setBankDetails] = useState({
    bankName: "",
    accountNumber: "",
    iban: "",
    swiftCode: ""
  });

  // KYC State
const [kycData, setKycData] = useState({
  // Existing fields
  passportName: "",
  passportNumber: "",
  issueDate: "",
  expiryDate: "",
  issuedCountry: "",
  passportDoc: null,
  
  // New Bank Account fields
  bankAccountName: "",
  bankAccountNumber: "",
  ibanNumber: "",
  swiftCode: "",
  ifscCode: "",
  bankName: "",
  
  // New Nominee fields
  nomineeName: "",
  nomineeDob: "",
  nomineeMobile: "",
  nomineeEmail: "",
  nomineeHouseNumber: "",
  nomineeStreet: "",
  nomineeCity: "",
  nomineeCountry: "",
  nomineeZipCode: "",
  nomineeIdNumber: "",
  nomineeIdDoc: null
});

  // Contact State
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState("");

  // Profit Calculator State
  const [profitCalculator, setProfitCalculator] = useState({
    projectProfit: "",
    yourShare: "5",
    calculatedProfit: ""
  });

  // Feedback State
  const [feedback, setFeedback] = useState({
    rating: 0,
    comment: "",
    meetingId: ""
  });

  // Password Change State
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordStatus, setPasswordStatus] = useState("");
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  // Messages State
  const [founderMessages] = useState([
    "[Sep 29, 2025, 06:17 PM] QiTaah Founder: Launch delayed to Oct 5 due to licensing.",
    "[Sep 28, 2025, 03:00 PM] Project B Founder: New feature added, expect 10% growth."
  ]);

  const [eternalMessages] = useState([
    "[Sep 29, 2025, 06:17 PM] EternalShares: Welcome! Your dashboard is live.",
    "[Sep 28, 2025, 02:00 PM] EternalShares: New project alert: Project D launching soon."
  ]);

  // Settings State
  const [profileStatus, setProfileStatus] = useState("");

  // Fetch user data - Simulated authentication
  useEffect(() => {
    const timer = setTimeout(() => {
      // Check if user is logged in (simulated)
      const isLoggedIn = localStorage.getItem("isLoggedIn");
      const userData = localStorage.getItem("user");

      if (isLoggedIn && userData) {
        const user = JSON.parse(userData);
        setCurrentUser(user);
        setInvestor(prev => ({
          ...prev,
          name: user.name || "Investor",
          email: user.email || "user@example.com"
        }));
      } else {
        // Redirect to login if not authenticated
        window.location.href = '/login';
      }
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("user");
      window.location.href = '/login';
    } catch (error) {
      console.error("Logout error:", error);
      alert("Logout failed: " + error.message);
    }
  };

  // Password Change Function
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordStatus("");

    // Validation
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordStatus("New passwords do not match.");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordStatus("New password must be at least 6 characters long.");
      return;
    }

    try {
      // Simulate password change - in a real app, this would call your backend API
      console.log("Password change requested:", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      setPasswordStatus("Password updated successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    } catch (error) {
      console.error("Password update error:", error);
      setPasswordStatus("Failed to update password. Please try again.");
    }
  };

  const requestWithdrawal = (project, amount) => {
    if (!bankDetails.bankName) {
      alert('Please add bank details first.');
      return;
    }
    setWithdrawalData({
      project,
      amount,
      status: 'Pending Confirmation (24h hold)',
      timer: '24:00:00'
    });
    setActiveTab("withdrawal");
  };

  const confirmWithdrawal = () => {
    setWithdrawalData(prev => ({
      ...prev,
      status: 'Processing (3-5 Days)'
    }));
    alert('Withdrawal confirmed. Funds transferring.');
  };

  const cancelWithdrawal = () => {
    setWithdrawalData({
      project: "",
      amount: 0,
      status: "Not Initiated",
      timer: "N/A"
    });
    setActiveTab("profits");
  };

  const saveBankDetails = () => {
    alert('Bank details saved securely.');
  };

  const downloadDoc = (docName) => {
    alert(`Downloading ${docName}...`);
  };

  const downloadFinancialDoc = (projectName, docType, period) => {
    alert(`Downloading ${docType} - ${period} for ${projectName}...`);
  };

  const exportAllDocs = () => {
    alert('Exporting all documents as ZIP...');
  };

  const exportFinancialDocs = (projectName) => {
    alert(`Exporting all financial documents for ${projectName} as ZIP...`);
  };

  // KYC Functions
const handleKycSubmit = () => {
  const requiredFields = [
    kycData.passportName,
    kycData.passportNumber,
    kycData.issueDate,
    kycData.expiryDate,
    kycData.issuedCountry,
    kycData.passportDoc,
    kycData.bankAccountName,
    kycData.bankAccountNumber,
    kycData.swiftCode,
    kycData.bankName
  ];

  if (requiredFields.every(field => field)) {
    setKycData(prev => ({ ...prev, status: 'KYC submitted for verification. Approval in 24-48 hours.' }));
    alert('KYC submitted for verification. Approval in 24-48 hours.');
  } else {
    alert('Please fill all required fields and upload passport.');
  }
};

  // Contact Functions
  const handleSendContactMessage = () => {
    if (contactMessage) {
      setContactStatus('Message sent to EternalShares successfully!');
      setContactMessage("");
    } else {
      setContactStatus('Please enter a message.');
    }
  };

  // Settings Functions
  const handleUpdateProfile = () => {
    setProfileStatus('Profile updated!');
  };

  // Profit Calculator Function
  const calculateProfit = () => {
    const projectProfit = parseFloat(profitCalculator.projectProfit) || 0;
    const yourShare = parseFloat(profitCalculator.yourShare) || 0;
    const platformShare = projectProfit * 0.10;
    const platformFee = platformShare * 0.10;
    const netToInvestors = platformShare - platformFee;
    const yourNet = (yourShare / 100) * netToInvestors;

    setProfitCalculator(prev => ({
      ...prev,
      calculatedProfit: `Net Profit: AED ${yourNet.toFixed(2)}`
    }));
  };

  // Load More Transactions
  const loadMoreTransactions = () => {
    alert('Loading more transactions...');
  };

  // View Full Transaction History
  const viewTransactionHistory = () => {
    alert('Showing full transaction history...');
  };

  // Feedback Functions
  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    alert(`Thank you for your ${feedback.rating}-star feedback for ${selectedMeeting?.projectName}!`);
    setFeedback({ rating: 0, comment: "", meetingId: "" });
    setShowFeedbackModal(false);
  };

  // Calculate totals
  const totalReturn = investments.reduce((sum, investment) => sum + investment.return, 0);
  const totalCurrentValue = investments.reduce((sum, investment) => sum + investment.currentValue, 0);
  const totalNetProfit = investments.reduce((sum, investment) => sum + investment.netProfit, 0);

  // Navigation items - Added Meetings
  const navItems = [
    { id: "overview", label: "Overview", icon: PieChart },
    { id: "portfolio", label: "Portfolio", icon: BarChart3 },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "profits", label: "Profits", icon: TrendingUp },
    { id: "withdrawal", label: "Withdrawal", icon: CreditCard },
    { id: "meetings", label: "Meetings", icon: Video },
    { id: "kyc", label: "KYC Update", icon: Shield },
    { id: "contact", label: "Contact Us", icon: MessageSquare },
    { id: "founder-messages", label: "Founder Messages", icon: Users },
    { id: "eternal-messages", label: "EternalShares Messages", icon: Building },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Mobile Header */}
      <header className="lg:hidden bg-white shadow-sm border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-yellow-500 p-2 rounded-lg">
              <Target className="text-white" size={20} />
            </div>
            <h1 className="text-lg font-semibold">Investor Dashboard</h1>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className={`lg:w-64 space-y-6 transition-all duration-300 ${mobileMenuOpen ? 'block' : 'hidden lg:block'
            }`}>
            {/* Profile Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-fade-in">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-yellow-500 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
                  <span className="text-white text-xl font-bold">
                    {investor.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <h2 className="text-lg font-semibold truncate">{investor.name}</h2>
                <p className="text-gray-600 text-sm truncate">{investor.email}</p>
                <div className="flex items-center justify-center mt-2 text-sm text-gray-500">
                  <MapPin size={14} className="mr-1" />
                  {investor.location}
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm">Risk appetite</span>
                  <span className="font-semibold text-sm bg-gray-100 px-2 py-1 rounded">{investor.riskAppetite}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm">Profile completion</span>
                  <span className="font-semibold text-sm">{investor.profileCompletion}%</span>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-2">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-all duration-200 ${activeTab === item.id
                        ? "bg-yellow-50 text-yellow-700 border border-yellow-200 shadow-sm"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent"
                      }`}
                  >
                    <item.icon size={18} />
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </nav>

              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 p-3 rounded-lg text-left text-red-600 hover:bg-red-50 transition-all duration-200 mt-6 border border-transparent hover:border-red-200"
              >
                <LogOut size={18} />
                <span className="font-medium">Logout</span>
              </button>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-fade-in">
              <h3 className="font-semibold mb-4 text-gray-800">Quick Stats</h3>
              <div className="space-y-3">
                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100">
                  <div className="text-yellow-800 font-semibold text-lg">AED {investor.totalInvested.toLocaleString()}</div>
                  <div className="text-sm text-yellow-600">Total Invested</div>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                  <div className="text-blue-800 font-semibold text-lg">{investor.totalProjects} Projects</div>
                  <div className="text-sm text-blue-600">Active Investments</div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                  <div className="text-green-800 font-semibold text-lg">{totalReturn}%</div>
                  <div className="text-sm text-green-600">Total Return</div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Page Header */}
            <div className="mb-8 mt-4">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Investor Dashboard</h1>
              <p className="text-gray-600">Welcome back, {investor.name}</p>
            </div>

            {/* Overview Section */}
            {activeTab === "overview" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Portfolio Overview
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <div className="text-2xl font-bold text-gray-800">AED {totalCurrentValue.toLocaleString()}</div>
                      <div className="text-sm text-gray-600 mt-1">Portfolio Value</div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <div className="text-2xl font-bold text-green-600">{totalReturn}%</div>
                      <div className="text-sm text-gray-600 mt-1">Total Return</div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <div className="text-2xl font-bold text-blue-600">{investor.totalProjects}</div>
                      <div className="text-sm text-gray-600 mt-1">Active Investments</div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {investments.map((investment) => (
                      <div key={investment.id} className="bg-white rounded-xl border border-gray-200 p-4 hover:border-yellow-300 hover:shadow-md transition-all duration-300">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-semibold text-gray-800">{investment.projectName}</h3>
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                            {investment.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <div className="text-sm text-gray-600">Investment</div>
                            <div className="font-semibold text-gray-800">AED {investment.amount.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">Share</div>
                            <div className="font-semibold text-gray-800">{investment.sharePercentage}%</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">Current Value</div>
                            <div className="font-semibold text-green-600">AED {investment.currentValue.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600">Return</div>
                            <div className="font-semibold text-green-600">{investment.return}%</div>
                          </div>
                        </div>

                        <div className="mb-3">
                          <div className="flex justify-between mb-2">
                            <span className="text-sm text-gray-600">Progress</span>
                            <span className="text-sm font-semibold text-gray-800">{investment.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-yellow-500 h-2 rounded-full transition-all duration-1000"
                              style={{ width: `${investment.progress}%` }}
                            ></div>
                          </div>
                        </div>

                        <p className="text-sm text-gray-600 leading-relaxed">{investment.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Portfolio Section */}
            {activeTab === "portfolio" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Investment Portfolio
                  </h2>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left p-4 text-gray-600 font-semibold">Project</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Investment (AED)</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Share %</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Return</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {investments.map((investment) => (
                          <tr key={investment.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="p-4 font-semibold text-gray-800">{investment.projectName}</td>
                            <td className="p-4 text-gray-700">{investment.amount.toLocaleString()}</td>
                            <td className="p-4 text-gray-700">{investment.sharePercentage}%</td>
                            <td className="p-4">
                              <span className={`font-semibold ${investment.return >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {investment.return}%
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex space-x-2">
                                <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 transition-colors">
                                  Details
                                </button>
                                <button className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm hover:bg-green-200 transition-colors">
                                  Contact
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
            )}

            {/* Documents Section */}
            {activeTab === "documents" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">Documents</h2>

                  {/* Investment Agreements */}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">Investment Agreements</h3>
                    <div className="space-y-6">
                      {investments.map((investment) => (
                        <div key={investment.id} className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                          <h4 className="text-lg font-semibold mb-4 text-gray-800">{investment.projectName}</h4>
                          <div className="space-y-2">
                            <button
                              onClick={() => downloadDoc(`${investment.projectName} Agreement.pdf`)}
                              className="w-full text-left px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 flex items-center justify-between"
                            >
                              <span>Investment Agreement</span>
                              <Download size={16} className="text-gray-400" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Financial Reports */}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">Financial Reports</h3>
                    <div className="space-y-6">
                      {financialDocuments.map((project) => (
                        <div key={project.id} className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                          <div className="flex justify-between items-center mb-4">
                            <h4 className="text-lg font-semibold text-gray-800">{project.projectName}</h4>
                            <button
                              onClick={() => exportFinancialDocs(project.projectName)}
                              className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 transition-colors flex items-center space-x-1"
                            >
                              <Download size={14} />
                              <span>Export All</span>
                            </button>
                          </div>

                          {/* Monthly Financials */}
                          <div className="mb-4">
                            <h5 className="font-semibold text-gray-700 mb-3 flex items-center">
                              <FileBarChart size={16} className="mr-2" />
                              Monthly Financials
                            </h5>
                            <div className="space-y-2">
                              {project.documents
                                .filter(doc => doc.type === "Monthly Financial")
                                .map((doc) => (
                                  <div key={doc.id} className="bg-white rounded-lg border border-gray-200 p-3 flex justify-between items-center">
                                    <div>
                                      <div className="font-medium text-gray-800">{doc.period}</div>
                                      <div className="text-sm text-gray-500">{doc.format} • {doc.size}</div>
                                    </div>
                                    <button
                                      onClick={() => downloadFinancialDoc(project.projectName, doc.type, doc.period)}
                                      className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200 transition-colors flex items-center space-x-1"
                                    >
                                      <Download size={14} />
                                      <span>Download</span>
                                    </button>
                                  </div>
                                ))}
                            </div>
                          </div>

                          {/* Quarterly Financials */}
                          <div className="mb-4">
                            <h5 className="font-semibold text-gray-700 mb-3 flex items-center">
                              <FileBarChart size={16} className="mr-2" />
                              Quarterly Financials
                            </h5>
                            <div className="space-y-2">
                              {project.documents
                                .filter(doc => doc.type === "Quarterly Financial")
                                .map((doc) => (
                                  <div key={doc.id} className="bg-white rounded-lg border border-gray-200 p-3 flex justify-between items-center">
                                    <div>
                                      <div className="font-medium text-gray-800">{doc.period}</div>
                                      <div className="text-sm text-gray-500">{doc.format} • {doc.size}</div>
                                    </div>
                                    <button
                                      onClick={() => downloadFinancialDoc(project.projectName, doc.type, doc.period)}
                                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200 transition-colors flex items-center space-x-1"
                                    >
                                      <Download size={14} />
                                      <span>Download</span>
                                    </button>
                                  </div>
                                ))}
                            </div>
                          </div>

                          {/* Yearly Financials */}
                          <div>
                            <h5 className="font-semibold text-gray-700 mb-3 flex items-center">
                              <FileBarChart size={16} className="mr-2" />
                              Yearly Financials
                            </h5>
                            <div className="space-y-2">
                              {project.documents
                                .filter(doc => doc.type === "Yearly Financial")
                                .map((doc) => (
                                  <div key={doc.id} className="bg-white rounded-lg border border-gray-200 p-3 flex justify-between items-center">
                                    <div>
                                      <div className="font-medium text-gray-800">{doc.period}</div>
                                      <div className="text-sm text-gray-500">{doc.format} • {doc.size}</div>
                                    </div>
                                    <button
                                      onClick={() => downloadFinancialDoc(project.projectName, doc.type, doc.period)}
                                      className="px-3 py-1 bg-purple-100 text-purple-700 rounded text-sm hover:bg-purple-200 transition-colors flex items-center space-x-1"
                                    >
                                      <Download size={14} />
                                      <span>Download</span>
                                    </button>
                                  </div>
                                ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={exportAllDocs}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-sm flex items-center justify-center space-x-2"
                    >
                      <Download size={16} />
                      <span>Export All Documents</span>
                    </button>
                    <button
                      onClick={() => alert('Downloading chat history with founders and EternalShares as TXT...')}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors shadow-sm flex items-center justify-center space-x-2"
                    >
                      <Download size={16} />
                      <span>Download Chat History</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Profits Section */}
            {activeTab === "profits" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Profit Tracker
                  </h2>

                  {/* Profit Overview Table */}
                  <div className="overflow-x-auto mb-8">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left p-4 text-gray-600 font-semibold">Project</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Monthly Profit (AED)</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Your Gross Share (AED)</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Platform Fee (10%)</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Your Net Profit (AED)</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Next Profit</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Withdrawal Date</th>
                          <th className="text-left p-4 text-gray-600 font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {investments.map((investment) => (
                          <tr key={investment.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="p-4 font-semibold text-gray-800">{investment.projectName}</td>
                            <td className="p-4 text-gray-700">{investment.monthlyProfit.toLocaleString()}</td>
                            <td className="p-4 text-gray-700">{(investment.monthlyProfit * investment.sharePercentage / 100).toFixed(0)}</td>
                            <td className="p-4 text-gray-700">{((investment.monthlyProfit * investment.sharePercentage / 100) * 0.10).toFixed(0)}</td>
                            <td className="p-4 text-green-600 font-semibold">{investment.netProfit}</td>
                            <td className="p-4">
                              <div className="bg-yellow-100 text-yellow-800 px-3 py-2 rounded-lg text-sm font-semibold">
                                AED {investment.netProfit + 100}
                              </div>
                            </td>
                            <td className="p-4 text-gray-700">
                              {investment.nextProfit}
                            </td>
                            <td className="p-4">
                              <button
                                onClick={() => requestWithdrawal(investment.projectName, investment.netProfit)}
                                className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm hover:bg-green-200 transition-colors"
                              >
                                Withdraw
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Transaction History */}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">Transaction History</h3>
                    <div className="bg-gray-50 rounded-xl border border-gray-200 max-h-80 overflow-y-auto">
                      <table className="w-full">
                        <thead className="sticky top-0 bg-gray-100">
                          <tr className="border-b border-gray-200">
                            <th className="text-left p-4 text-gray-600 font-semibold">Date</th>
                            <th className="text-left p-4 text-gray-600 font-semibold">Type</th>
                            <th className="text-left p-4 text-gray-600 font-semibold">Amount (AED)</th>
                            <th className="text-left p-4 text-gray-600 font-semibold">Project</th>
                          </tr>
                        </thead>
                        <tbody>
                          {transactions.map((transaction) => (
                            <tr key={transaction.id} className="border-b border-gray-100 hover:bg-white transition-colors">
                              <td className="p-4 text-gray-700">{transaction.date}</td>
                              <td className="p-4 text-gray-700">{transaction.type}</td>
                              <td className={`p-4 font-semibold ${transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                {transaction.amount >= 0 ? '+' : ''}{transaction.amount.toLocaleString()}
                              </td>
                              <td className="p-4 text-gray-700">{transaction.project}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 mt-4">
                      <button
                        onClick={loadMoreTransactions}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
                      >
                        Load More
                      </button>
                      <button
                        onClick={viewTransactionHistory}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors shadow-sm"
                      >
                        View Full History
                      </button>
                    </div>
                  </div>

                  {/* Profit Calculator */}
                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Profit Calculator</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm text-gray-600 mb-2">Project Profit (AED)</label>
                        <input
                          type="number"
                          value={profitCalculator.projectProfit}
                          onChange={(e) => setProfitCalculator(prev => ({ ...prev, projectProfit: e.target.value }))}
                          className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                          placeholder="Enter amount"
                          min="0"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-2">Your Share %</label>
                        <input
                          type="number"
                          value={profitCalculator.yourShare}
                          onChange={(e) => setProfitCalculator(prev => ({ ...prev, yourShare: e.target.value }))}
                          className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                          placeholder="Share percentage"
                          min="0"
                          max="100"
                        />
                      </div>
                    </div>
                    <button
                      onClick={calculateProfit}
                      className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm mb-4"
                    >
                      Calculate Profit
                    </button>

                    {profitCalculator.calculatedProfit && (
                      <p className="text-lg font-semibold text-green-600 bg-green-50 p-3 rounded-lg border border-green-200">
                        {profitCalculator.calculatedProfit}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Withdrawal Section */}
            {activeTab === "withdrawal" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Withdrawal Process
                  </h2>

                  <div className="space-y-6">
                    {/* Bank Details */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-gray-800">Step 1: Bank Details</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">Bank Name</label>
                          <input
                            type="text"
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            placeholder="e.g., Emirates NBD"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">Account Number</label>
                          <input
                            type="text"
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            placeholder="123456789"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">IBAN</label>
                          <input
                            type="text"
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            placeholder="AE07 0331 2345 6789 0123 456"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">Swift Code</label>
                          <input
                            type="text"
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            placeholder="EBILAEAD"
                          />
                        </div>
                      </div>
                      <button
                        onClick={saveBankDetails}
                        className="mt-4 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm"
                      >
                        Save Bank Details
                      </button>
                    </div>

                    {/* Current Request */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-gray-800">Step 2: Current Request</h3>
                      <div className="space-y-3">
                        <p className="text-gray-700">Project: <span className="text-gray-800 font-semibold">{withdrawalData.project || "N/A"}</span></p>
                        <p className="text-gray-700">Amount: <span className="text-gray-800 font-semibold">AED {withdrawalData.amount}</span></p>
                        <p className="text-gray-700">Status: <span className="text-yellow-600 font-semibold">{withdrawalData.status}</span></p>
                        <p className="text-gray-700">Time Remaining: <span className="text-green-600 font-semibold">{withdrawalData.timer}</span></p>
                      </div>

                      {withdrawalData.project && (
                        <div className="flex space-x-3 mt-4">
                          <button
                            onClick={confirmWithdrawal}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors shadow-sm"
                          >
                            Confirm & Process
                          </button>
                          <button
                            onClick={cancelWithdrawal}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      )}

                      <p className="text-sm text-gray-500 mt-4">
                        <em>Process: Save bank → Request → Confirm (24h hold) → Process (3-5 days) → Transfer. Min AED 100.</em>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Meetings Section */}
            {activeTab === "meetings" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">Scheduled Meetings</h2>

                  <div className="space-y-4">
                    {investments.filter(inv => inv.meetingLink).map((investment) => (
                      <div key={investment.id} className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3 gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-base text-gray-800 truncate">{investment.projectName} - Progress Update</h3>
                            <p className="text-xs text-gray-500 mt-1">Attendee: {investor.name}</p>
                          </div>
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium whitespace-nowrap self-start">
                            Upcoming
                          </span>
                        </div>
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center space-x-2 text-xs text-gray-600">
                            <Video size={14} />
                            <span>Google Meet</span>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <a
                              href={investment.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 text-center transition-colors font-medium"
                            >
                              Join Meeting
                            </a>
                            <button
                              onClick={() => {
                                setSelectedMeeting(investment);
                                setShowFeedbackModal(true);
                              }}
                              className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors font-medium"
                            >
                              Give Feedback
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">Meeting History</h2>
                  <div className="text-center py-8 text-gray-500">
                    <Video size={40} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-sm">No past meetings yet</p>
                  </div>
                </div>
              </div>
            )}

            {/* KYC Update Section */}
            {activeTab === "kyc" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">KYC Verification</h2>

                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">Status: Pending</h3>
                    <p className="text-gray-600 mb-6">Complete your KYC verification by providing the required details.</p>

                    <div className="space-y-8">
                      {/* Personal Information Section */}
                      <div>
                        <h4 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Personal Information</h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">Passport Upload:</label>
                            <input
                              type="file"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              required
                              onChange={(e) => setKycData(prev => ({ ...prev, passportDoc: e.target.files[0] }))}
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">Name:</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="Full Name"
                              required
                              value={kycData.passportName}
                              onChange={(e) => setKycData(prev => ({ ...prev, passportName: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">Passport Number:</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="e.g., A12345678"
                              required
                              value={kycData.passportNumber}
                              onChange={(e) => setKycData(prev => ({ ...prev, passportNumber: e.target.value }))}
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">Issue Date:</label>
                              <input
                                type="date"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                required
                                value={kycData.issueDate}
                                onChange={(e) => setKycData(prev => ({ ...prev, issueDate: e.target.value }))}
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">Expiry Date:</label>
                              <input
                                type="date"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                required
                                value={kycData.expiryDate}
                                onChange={(e) => setKycData(prev => ({ ...prev, expiryDate: e.target.value }))}
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">Issued Country:</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="e.g., UAE"
                              required
                              value={kycData.issuedCountry}
                              onChange={(e) => setKycData(prev => ({ ...prev, issuedCountry: e.target.value }))}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Bank Account Details Section */}
                      <div>
                        <h4 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Bank Account Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">Bank Account Name:</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="Account Holder Name"
                              required
                              value={kycData.bankAccountName}
                              onChange={(e) => setKycData(prev => ({ ...prev, bankAccountName: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">Bank Account Number:</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="123456789"
                              required
                              value={kycData.bankAccountNumber}
                              onChange={(e) => setKycData(prev => ({ ...prev, bankAccountNumber: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">IBAN Number:</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="AE07 0331 2345 6789 0123 456"
                              value={kycData.ibanNumber}
                              onChange={(e) => setKycData(prev => ({ ...prev, ibanNumber: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">SWIFT Code:</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="EBILAEAD"
                              required
                              value={kycData.swiftCode}
                              onChange={(e) => setKycData(prev => ({ ...prev, swiftCode: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">IFSC Code:</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="SBIN0000123"
                              value={kycData.ifscCode}
                              onChange={(e) => setKycData(prev => ({ ...prev, ifscCode: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">Bank Name:</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="e.g., Emirates NBD"
                              required
                              value={kycData.bankName}
                              onChange={(e) => setKycData(prev => ({ ...prev, bankName: e.target.value }))}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Nominee Details Section */}
                      <div>
                        <h4 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Nominee Details</h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">Nominee Name:</label>
                              <input
                                type="text"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                placeholder="Full Name of Nominee"
                                value={kycData.nomineeName}
                                onChange={(e) => setKycData(prev => ({ ...prev, nomineeName: e.target.value }))}
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">Nominee Date of Birth:</label>
                              <input
                                type="date"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                value={kycData.nomineeDob}
                                onChange={(e) => setKycData(prev => ({ ...prev, nomineeDob: e.target.value }))}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">Nominee Mobile Number:</label>
                              <input
                                type="tel"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                placeholder="+971 50 123 4567"
                                value={kycData.nomineeMobile}
                                onChange={(e) => setKycData(prev => ({ ...prev, nomineeMobile: e.target.value }))}
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">Nominee Email ID:</label>
                              <input
                                type="email"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                placeholder="nominee@example.com"
                                value={kycData.nomineeEmail}
                                onChange={(e) => setKycData(prev => ({ ...prev, nomineeEmail: e.target.value }))}
                              />
                            </div>
                          </div>

                          {/* Nominee Address */}
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">Nominee Address</label>
                            <div className="space-y-3 bg-white p-4 rounded-lg border border-gray-200">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-xs text-gray-500 mb-1">House Name/Number:</label>
                                  <input
                                    type="text"
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                    placeholder="House No./Name"
                                    value={kycData.nomineeHouseNumber}
                                    onChange={(e) => setKycData(prev => ({ ...prev, nomineeHouseNumber: e.target.value }))}
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs text-gray-500 mb-1">Street Name:</label>
                                  <input
                                    type="text"
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                    placeholder="Street Name"
                                    value={kycData.nomineeStreet}
                                    onChange={(e) => setKycData(prev => ({ ...prev, nomineeStreet: e.target.value }))}
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                  <label className="block text-xs text-gray-500 mb-1">City:</label>
                                  <input
                                    type="text"
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                    placeholder="City"
                                    value={kycData.nomineeCity}
                                    onChange={(e) => setKycData(prev => ({ ...prev, nomineeCity: e.target.value }))}
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs text-gray-500 mb-1">Country:</label>
                                  <input
                                    type="text"
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                    placeholder="Country"
                                    value={kycData.nomineeCountry}
                                    onChange={(e) => setKycData(prev => ({ ...prev, nomineeCountry: e.target.value }))}
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs text-gray-500 mb-1">Zip/Post Code:</label>
                                  <input
                                    type="text"
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                    placeholder="12345"
                                    value={kycData.nomineeZipCode}
                                    onChange={(e) => setKycData(prev => ({ ...prev, nomineeZipCode: e.target.value }))}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">Nominee ID Card Number:</label>
                              <input
                                type="text"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                placeholder="ID Card Number"
                                value={kycData.nomineeIdNumber}
                                onChange={(e) => setKycData(prev => ({ ...prev, nomineeIdNumber: e.target.value }))}
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">Nominee ID Card Upload:</label>
                              <input
                                type="file"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                onChange={(e) => setKycData(prev => ({ ...prev, nomineeIdDoc: e.target.files[0] }))}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={handleKycSubmit}
                        className="w-full px-4 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm font-semibold"
                      >
                        Submit KYC Verification
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Contact Us Section */}
            {activeTab === "contact" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">Contact EternalShares</h2>

                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                    <textarea
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      rows={6}
                      className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 resize-none"
                      placeholder="Type your message to EternalShares..."
                    />

                    <button
                      onClick={handleSendContactMessage}
                      className="mt-4 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm"
                    >
                      Send Message
                    </button>

                    {contactStatus && (
                      <p className={`mt-3 text-sm ${contactStatus.includes('successfully') ? 'text-green-600' : 'text-red-600'}`}>
                        {contactStatus}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Founder Messages Section */}
            {activeTab === "founder-messages" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">Messages from Founders</h2>

                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {founderMessages.map((message, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                          <p className="text-gray-700 text-sm leading-relaxed">{message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* EternalShares Messages Section */}
            {activeTab === "eternal-messages" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">Messages from EternalShares</h2>

                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {eternalMessages.map((message, index) => (
                        <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                          <p className="text-gray-700 text-sm leading-relaxed">{message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Settings Section */}
            {activeTab === "settings" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">Settings</h2>

                  <div className="space-y-6">
                    {/* Profile Settings */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
                        <User size={20} className="mr-2" />
                        Profile Settings
                      </h3>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">Profile Photo:</label>
                          <input
                            type="file"
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                          />
                        </div>

                        <button
                          onClick={handleUpdateProfile}
                          className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm"
                        >
                          Update Profile
                        </button>

                        {profileStatus && (
                          <p className="text-green-600 text-sm mt-2">{profileStatus}</p>
                        )}
                      </div>
                    </div>

                    {/* Change Password */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
                        <Key size={20} className="mr-2" />
                        Change Password
                      </h3>

                      <form onSubmit={handlePasswordChange} className="space-y-4">
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">Current Password</label>
                          <div className="relative">
                            <input
                              type={showPassword.current ? "text" : "password"}
                              value={passwordData.currentPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 pr-10"
                              placeholder="Enter current password"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm text-gray-600 mb-2">New Password</label>
                          <div className="relative">
                            <input
                              type={showPassword.new ? "text" : "password"}
                              value={passwordData.newPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 pr-10"
                              placeholder="Enter new password"
                              required
                              minLength={6}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm text-gray-600 mb-2">Confirm New Password</label>
                          <div className="relative">
                            <input
                              type={showPassword.confirm ? "text" : "password"}
                              value={passwordData.confirmPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 pr-10"
                              placeholder="Confirm new password"
                              required
                              minLength={6}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm"
                        >
                          Change Password
                        </button>

                        {passwordStatus && (
                          <p className={`text-sm mt-2 ${passwordStatus.includes('successfully') ? 'text-green-600' : 'text-red-600'
                            }`}>
                            {passwordStatus}
                          </p>
                        )}
                      </form>
                    </div>

                    {/* Logout */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-gray-800">Account</h3>
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-sm flex items-center justify-center space-x-2"
                      >
                        <LogOut size={16} />
                        <span>Delete Account</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-xl p-5 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Meeting Feedback</h3>
            <p className="text-gray-600 text-sm mb-3">How was your meeting with {selectedMeeting?.projectName}?</p>
            <p className="text-xs text-gray-500 mb-4">From: {investor.name}</p>

            <form onSubmit={handleFeedbackSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-700">Rating</label>
                <div className="flex space-x-1 justify-center sm:justify-start">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFeedback({ ...feedback, rating: star })}
                      className="text-2xl focus:outline-none transition-transform hover:scale-110"
                    >
                      {star <= feedback.rating ? '★' : '☆'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-700">Comments</label>
                <textarea
                  value={feedback.comment}
                  onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-sm resize-none"
                  placeholder="Share your thoughts about the meeting..."
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => setShowFeedbackModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm font-medium"
                >
                  Submit Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add custom styles for animations */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default InvestorDashboard;