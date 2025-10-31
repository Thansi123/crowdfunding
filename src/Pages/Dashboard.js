import React, { useState, useEffect } from "react";
import { Globe, RefreshCw } from "lucide-react";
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
  Key,
} from "lucide-react";
import AuthApiService from "../api/AuthApiService";
// Add this with your other imports
import StripePaymentWrapper from "../components/StripePayment";
import QuickStats from "./QuickStats";

const InvestorDashboard = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [historyModal, setHistoryModal] = useState({ show: false, data: [] });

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
    kycStatus: "Pending",
    profilePicture: null,
  });

  const [projectDetails, setProjectDetails] = useState({
    loading: false,
    data: null,
    error: "",
    selectedProjectId: "",
  });
  // Add these state variables RIGHT AFTER the investor state
  const [profileData, setProfileData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [profilePhoto, setProfilePhoto] = useState(null);
  // Add this with your other state variables
  const [projectManagement, setProjectManagement] = useState({
    projectId: "",
    loading: false,
    message: "",
    success: false,
  });

  // Add this with your other state variables
  const [dashboardData, setDashboardData] = useState({
    loading: false,
    data: null,
    error: "",
  });

  const [investmentsData, setInvestmentsData] = useState({
    loading: false,
    data: null,
    error: "",
    lastUpdated: null,
  });

  // Add this with your other state variables
  const [paymentData, setPaymentData] = useState({
    projectId: "",
    amount: "",
    sharePercentage: "",
    loading: false,
    message: "",
    success: false,
    showSwitchToAdditional: false,
  });

  // Add this with your other state variables
  const [paymentModal, setPaymentModal] = useState({
    show: false,
    projectId: "",
    amount: "",
    projectName: "",
  });

  const [meetingJoin, setMeetingJoin] = useState({
    loading: false,
    message: "",
    success: false,
    projectId: "",
  });
  // Add this with your other state variables
  const [meetingHistory, setMeetingHistory] = useState({
    loading: false,
    data: null,
    error: "",
    lastUpdated: null,
  });

  const [investmentType, setInvestmentType] = useState("initial");

  // Enhanced investments data with multiple projects
  const [investments, setInvestments] = useState([]);

  // Financial Documents Data
  const [financialDocuments, setFinancialDocuments] = useState([
    {
      id: 1,
      projectName: "QiTaah",
      documents: [
        {
          id: 1,
          type: "Monthly Financial",
          period: "September 2025",
          format: "PDF",
          size: "2.4 MB",
        },
        {
          id: 2,
          type: "Monthly Financial",
          period: "August 2025",
          format: "PDF",
          size: "2.1 MB",
        },
        {
          id: 3,
          type: "Quarterly Financial",
          period: "Q3 2025",
          format: "PDF",
          size: "3.8 MB",
        },
        {
          id: 4,
          type: "Quarterly Financial",
          period: "Q2 2025",
          format: "PDF",
          size: "3.5 MB",
        },
        {
          id: 5,
          type: "Yearly Financial",
          period: "2024 Annual Report",
          format: "PDF",
          size: "8.2 MB",
        },
      ],
    },
    {
      id: 2,
      projectName: "Project B",
      documents: [
        {
          id: 1,
          type: "Monthly Financial",
          period: "September 2025",
          format: "PDF",
          size: "1.8 MB",
        },
        {
          id: 2,
          type: "Monthly Financial",
          period: "August 2025",
          format: "PDF",
          size: "1.7 MB",
        },
        {
          id: 3,
          type: "Quarterly Financial",
          period: "Q3 2025",
          format: "PDF",
          size: "2.9 MB",
        },
        {
          id: 4,
          type: "Yearly Financial",
          period: "2024 Annual Report",
          format: "PDF",
          size: "6.5 MB",
        },
      ],
    },
    {
      id: 3,
      projectName: "Project C",
      documents: [
        {
          id: 1,
          type: "Monthly Financial",
          period: "September 2025",
          format: "PDF",
          size: "1.2 MB",
        },
        {
          id: 2,
          type: "Quarterly Financial",
          period: "Q3 2025",
          format: "PDF",
          size: "2.1 MB",
        },
        {
          id: 3,
          type: "Yearly Financial",
          period: "2024 Annual Report",
          format: "PDF",
          size: "4.8 MB",
        },
      ],
    },
  ]);

  // Transaction History Data
  const [transactions, setTransactions] = useState([
    {
      id: 1,
      date: "Sep 15, 2025",
      type: "Profit Payout",
      amount: 450,
      project: "QiTaah",
    },
    {
      id: 2,
      date: "Aug 20, 2025",
      type: "Investment",
      amount: -75000,
      project: "QiTaah",
    },
    {
      id: 3,
      date: "Sep 10, 2025",
      type: "Profit Payout",
      amount: 270,
      project: "Project B",
    },
    {
      id: 4,
      date: "Jul 15, 2025",
      type: "Profit Payout",
      amount: 450,
      project: "QiTaah",
    },
    {
      id: 5,
      date: "Jun 20, 2025",
      type: "Investment",
      amount: -50000,
      project: "Project B",
    },
    {
      id: 6,
      date: "Jun 10, 2025",
      type: "Profit Payout",
      amount: 270,
      project: "Project B",
    },
  ]);

  const [activeTab, setActiveTab] = useState("overview");
  const [withdrawalData, setWithdrawalData] = useState({
    project: "",
    amount: 0,
    status: "Not Initiated",
    timer: "N/A",
  });

  const [bankDetails, setBankDetails] = useState({
    bankName: "",
    accountNumber: "",
    iban: "",
    swiftCode: "",
  });

  // KYC State - Updated to match API requirements
  const [kycData, setKycData] = useState({
    // User email (should be pre-filled with registered email)
    email: investor.email,

    // Passport Information
    passportNumber: "",
    passportExpiry: "", // Format: DD/MM/YYYY
    passportDoc: null,

    // Banking Information
    bankAccountName: "",
    bankAccountNumber: "",
    bankName: "",
    ibanNumber: "",
    swiftCode: "",
    ifscCode: "",

    // Nominee Information
    nomineeName: "",
    nomineeDob: "", // Format: DD/MM/YYYY
    nomineeMobile: "",
    nomineeEmail: "",
    nomineeAddress: "",
    nomineeIdNumber: "",
    nomineeIdDoc: null,
  });

  // KYC Submission Status
  const [kycStatus, setKycStatus] = useState({
    loading: false,
    message: "",
    success: false,
  });
  // Contact State
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState("");

  // Profit Calculator State
  const [profitCalculator, setProfitCalculator] = useState({
    projectProfit: "",
    yourShare: "5",
    calculatedProfit: "",
  });

  // Feedback State
  const [feedback, setFeedback] = useState({
    rating: 0,
    comment: "",
    meetingId: "",
  });

  // Password Change State - Updated
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordStatus, setPasswordStatus] = useState({
    message: "",
    type: "", // "success" or "error"
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Add this with your other state variables, around line 30-40

  // Delete Account State
  const [deleteAccountData, setDeleteAccountData] = useState({
    email: "",
    password: "",
  });
  const [deleteStatus, setDeleteStatus] = useState({
    message: "",
    type: "", // "success" or "error"
    loading: false,
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPasswordDelete, setShowPasswordDelete] = useState(false);

  // Add this with your other state variables
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);

  // Messages State
  const [founderMessages] = useState([
    "[Sep 29, 2025, 06:17 PM] QiTaah Founder: Launch delayed to Oct 5 due to licensing.",
    "[Sep 28, 2025, 03:00 PM] Project B Founder: New feature added, expect 10% growth.",
  ]);

  const [eternalMessages] = useState([
    "[Sep 29, 2025, 06:17 PM] EternalShares: Welcome! Your dashboard is live.",
    "[Sep 28, 2025, 02:00 PM] EternalShares: New project alert: Project D launching soon.",
  ]);

  // Settings State
  const [profileStatus, setProfileStatus] = useState("");

  // Update your existing useEffect to include meeting history
  // Fetch user data - Simulated authentication
  useEffect(() => {
    const timer = setTimeout(() => {
      const isLoggedIn = localStorage.getItem("isLoggedIn");
      const userData = localStorage.getItem("user");

      if (isLoggedIn && userData) {
        const user = JSON.parse(userData);
        console.log("👤 User data from localStorage:", user);

        setCurrentUser(user);

        // ✅ Use ACTUAL user data instead of mock data
        setInvestor((prev) => ({
          ...prev,
          name: user.full_name || user.name || "Investor",
          email: user.email || "user@example.com",
          // Only keep mock data for fields that don't come from API
          totalInvested: prev.totalInvested,
          totalProjects: prev.totalProjects,
          profileCompletion: prev.profileCompletion,
          riskAppetite: prev.riskAppetite,
          preferredSectors: prev.preferredSectors,
          kycStatus: prev.kycStatus,
        }));

        // ✅ Fetch ALL data immediately after setting user
        console.log("🔄 Fetching dashboard data automatically...");
        fetchUserProfile();
        fetchInvestorDashboard();
        fetchInvestorInvestments();
        fetchMeetingHistory(); // If you added this
      } else {
        window.location.href = "/login";
      }
      setLoading(false);
    }, 500); // Reduced from 1000ms to 500ms for faster loading

    return () => clearTimeout(timer);
  }, []);

  // Auto-refresh data every 5 minutes
  useEffect(() => {
    if (!currentUser) return; // Only refresh if user is logged in

    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing dashboard data...");
      fetchInvestorDashboard();
      fetchInvestorInvestments();
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, [currentUser]);

  // Add this with your other useEffect hooks - around line 200-250
  useEffect(() => {
    // Refresh data when user switches to portfolio-related tabs
    if (activeTab === "overview" || activeTab === "portfolio") {
      const lastUpdate = investmentsData.lastUpdated;
      const now = new Date();

      // Only refresh if data is older than 30 seconds
      if (!lastUpdate || now - lastUpdate > 30000) {
        console.log("🔄 Auto-refreshing data on tab switch...");
        fetchInvestorInvestments();
        fetchInvestorDashboard();
      }
    }
  }, [activeTab]);

  // Add this with your other useEffect hooks
  useEffect(() => {
    console.log("🔍 DEBUG - Current investments state:", {
      investments: investments,
      investmentsCount: investments.length,
      investmentsData: investmentsData,
    });
  }, [investments, investmentsData]);

  // Add this temporary function to check storage
  const checkStorage = () => {
    console.log("=== CHECKING STORAGE ===");
    console.log("isLoggedIn:", localStorage.getItem("isLoggedIn"));

    const userData = localStorage.getItem("user");
    console.log("user data:", userData);

    if (userData) {
      const user = JSON.parse(userData);
      console.log("User email:", user.email);
      console.log("User name:", user.name);
    }

    console.log("=== END CHECK ===");
  };

  // Call it once when component loads
  useEffect(() => {
    checkStorage();
  }, []);

  // Add this to check what profile picture data exists
  useEffect(() => {
    if (profileData && profileData.data) {
      console.log("🔍 CHECKING PROFILE PICTURE DATA:");
      console.log(
        "Profile picture field:",
        profileData.data.profile_picture_url
      );
      console.log("Full API response:", profileData.data);
    }
  }, [profileData]);

  // Add this with your other handler methods
  const handleGetProjectDetails = async (projectId = null) => {
    const targetProjectId = projectId || projectDetails.selectedProjectId;

    if (!targetProjectId.trim()) {
      setProjectDetails((prev) => ({
        ...prev,
        error: "Please enter a project ID",
        success: false,
      }));
      return;
    }

    setProjectDetails((prev) => ({
      ...prev,
      loading: true,
      error: "",
      data: null,
    }));

    try {
      console.log("🔄 Fetching project details:", targetProjectId);

      const response = await AuthApiService.getInvestorProject(targetProjectId);

      console.log("✅ Project details fetched successfully:", response);

      setProjectDetails((prev) => ({
        ...prev,
        loading: false,
        data: response,
        error: "",
        selectedProjectId: targetProjectId,
      }));
    } catch (error) {
      console.error("❌ Failed to fetch project details:", error);

      setProjectDetails((prev) => ({
        ...prev,
        loading: false,
        error: error.message,
        data: null,
      }));
    }
  };

  const handleLogout = async () => {
    if (logoutLoading) return;
    setLogoutLoading(true);

    try {
      console.log("🚪 Logging out via API...");

      // Clear localStorage FIRST
      localStorage.clear();
      sessionStorage.clear();

      // Then call server logout
      const response = await AuthApiService.logout();
      console.log("✅ Logout API successful:", response);
    } catch (error) {
      console.error("❌ Logout API error:", error);
    } finally {
      // Force redirect regardless
      window.location.href = "/login";
    }
  };
  const checkTokenBeforeLogout = () => {
    const token = localStorage.getItem("token");
    console.log("🔍 CURRENT TOKEN:", token);
    console.log("🔍 ALL STORAGE:", {
      isLoggedIn: localStorage.getItem("isLoggedIn"),
      token: token,
      user: localStorage.getItem("user"),
    });

    // Then call logout
    handleLogout();
  };
  const fetchUserProfile = async () => {
    // ✅ FIX: Get email from logged-in user, not hardcoded
    const userData = localStorage.getItem("user");
    const userEmail = userData ? JSON.parse(userData).email : null;

    if (!userEmail) {
      console.error("❌ No user email found in localStorage");
      setProfileError("Please log in again");
      return;
    }

    setProfileLoading(true);
    setProfileError("");

    try {
      console.log("🔄 Fetching user profile for:", userEmail);

      const response = await AuthApiService.getProfileByEmail(userEmail);

      console.log("✅ Profile API response:", response);

      if (response) {
        setProfileData(response);

        if (response.data) {
          const profilePicture = response.data.profile_picture_url;

          const fullProfilePicture =
            profilePicture && profilePicture.startsWith("/")
              ? `https://eternalshares.7x7ae.com${profilePicture}`
              : profilePicture;

          setInvestor((prev) => ({
            ...prev,
            name: response.data.full_name || prev.name,
            email: response.data.email || userEmail,
            phone: response.data.mobile
              ? `+${response.data.country_phone_code} ${response.data.mobile}`
              : prev.phone,
            profilePicture: fullProfilePicture || prev.profilePicture,
          }));
        }

        setProfileError("");
      } else {
        throw new Error("Empty response from server");
      }
    } catch (error) {
      console.error("❌ Error fetching profile:", error);
      setProfileError(error.message);

      if (error.message.includes("No user found with email:")) {
        setProfileError("Profile not found");
      } else {
        alert(`Profile loading failed: ${error.message}`);
      }
    } finally {
      setProfileLoading(false);
    }
  };

  // Add this with your other handler methods like handleLogout, handleUpdateProfile, etc.
  const fetchInvestorInvestments = async () => {
    setInvestmentsData((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      console.log("🔄 Fetching investments data...");
      const response = await AuthApiService.getInvestorInvestments();
      console.log("✅ Investments API response:", response);

      setInvestmentsData({
        loading: false,
        data: response,
        error: "",
        lastUpdated: new Date(),
      });

      // 🔥 FIX: Properly handle the API response structure
      let newInvestments = [];

      if (response.investments && response.investments.length > 0) {
        newInvestments = response.investments.map((investment, index) => {
          // Calculate total amount (initial + additional investments)
          const additionalTotal =
            investment.additional_investments?.reduce(
              (sum, add) => sum + add.amount,
              0
            ) || 0;
          const totalAmount = investment.initial_amount + additionalTotal;

          return {
            id: investment.project_id || `project-${index}`,
            projectName: `Project ${
              investment.project_id?.substring(0, 8) || "Unknown"
            }`,
            amount: totalAmount, // Total invested amount
            date:
              investment.initial_date || new Date().toISOString().split("T")[0],
            sharePercentage: investment.total_share || 0,
            currentValue: totalAmount, // Same as amount for now
            return: 0, // You might need to calculate this
            status: "Active",
            category: "General",
            stage: "Seed",
            meetingLink: "",
            description: `Investment in project `,
            progress: 100, // Assuming completed investment
            nextProfit: "To be determined",
            monthlyProfit: 0,
            netProfit: 0,
            additionalInvestments: investment.additional_investments || [],
            projectId: investment.project_id,
            initialAmount: investment.initial_amount,
            totalAmount: totalAmount,
          };
        });

        console.log("📊 Processed investments:", newInvestments);
      }

      // Update investments array
      setInvestments(newInvestments);

      // Update investor stats
      const totalInvested = newInvestments.reduce(
        (sum, inv) => sum + inv.amount,
        0
      );
      const totalProjects = newInvestments.length;

      setInvestor((prev) => ({
        ...prev,
        totalInvested: totalInvested,
        totalProjects: totalProjects,
      }));
    } catch (error) {
      console.error("❌ Failed to fetch investments:", error);
      setInvestmentsData({
        loading: false,
        data: null,
        error: error.message,
        lastUpdated: null,
      });
      setInvestments([]);
    }
  };

  // Add this with your other handler functions like handleLogout, handleUpdateProfile, etc.
  const fetchMeetingHistory = async () => {
    setMeetingHistory((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      console.log("🔄 Fetching meeting history...");

      const response = await AuthApiService.getMeetingHistory();

      console.log("✅ Meeting history API response:", response);

      setMeetingHistory({
        loading: false,
        data: response,
        error: "",
        lastUpdated: new Date(),
      });
    } catch (error) {
      console.error("❌ Failed to fetch meeting history:", error);

      setMeetingHistory({
        loading: false,
        data: null,
        error: error.message,
        lastUpdated: null,
      });
    }
  };

  const handleProfilePhotoUpload = async (file) => {
    // 🔥 ADD THIS DEBUG AT THE START OF THE FUNCTION
    console.log("🔄 Photo Upload - Current Auth Status:");
    console.log("Token:", localStorage.getItem("token"));
    console.log("User:", localStorage.getItem("user"));

    setProfileStatus("uploading");

    try {
      // Validate file type
      const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "application/pdf",
      ];
      if (!allowedTypes.includes(file.type)) {
        throw new Error(
          "Invalid file type. Allowed: JPEG, JPG, PNG, WEBP, PDF"
        );
      }

      // Validate file size (5MB limit)
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (file.size > maxSize) {
        throw new Error("File size too large. Maximum size is 5MB.");
      }

      console.log("🖼️ Uploading profile photo...", file);

      // Create a preview URL for immediate display
      const previewUrl = URL.createObjectURL(file);
      setInvestor((prev) => ({ ...prev, profilePicture: previewUrl }));

      // Call the API to upload the photo
      const response = await AuthApiService.uploadProfilePhoto(file);

      console.log("✅ Profile photo uploaded successfully:", response);

      // Update with the actual URL from API response if available
      if (response.profile_picture_url) {
        setInvestor((prev) => ({
          ...prev,
          profilePicture: response.profile_picture_url,
        }));
        setProfileStatus("Photo uploaded successfully!");
        alert("Profile photo updated successfully!");
      } else {
        setProfileStatus("Photo uploaded successfully!");
        alert("Profile photo updated successfully!");
      }

      // Clear status after 5 seconds
      setTimeout(() => {
        setProfileStatus("");
      }, 5000);
    } catch (error) {
      console.error("❌ Profile photo upload failed:", error);

      // Remove the preview if upload failed
      setInvestor((prev) => ({ ...prev, profilePicture: null }));

      let errorMessage = error.message;
      if (
        error.message.includes("Invalid file") ||
        error.message.includes("Bad extension")
      ) {
        errorMessage =
          "Invalid file type. Allowed formats: JPEG, JPG, PNG, WEBP, PDF";
      } else if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        errorMessage =
          "Network connection failed. Please check your internet connection.";
      }

      setProfileStatus(`Error: ${errorMessage}`);
      alert(`Upload failed: ${errorMessage}`);
    }
  };

  // Update Profile Handler (for other profile information)
  const handleUpdateProfile = async () => {
    setProfileStatus("updating");

    try {
      // Call API to update profile information, including location
      console.log("Updating profile information via API:", investor);
      await AuthApiService.updateProfile({
        full_name: investor.name,
        country: investor.location,
      });

      setProfileStatus("Profile updated successfully!");

      // Clear status after 5 seconds
      setTimeout(() => {
        setProfileStatus("");
      }, 5000);
    } catch (error) {
      console.error("Profile update failed:", error);
      setProfileStatus("Error updating profile. Please try again.");
    }
  };

  // Add this with your other handler functions like handleLogout, handleUpdateProfile, etc.
  const handleAddProjectToDashboard = async () => {
    if (!projectManagement.projectId.trim()) {
      setProjectManagement((prev) => ({
        ...prev,
        message: "Please enter a project ID",
        success: false,
      }));
      return;
    }

    setProjectManagement((prev) => ({ ...prev, loading: true, message: "" }));

    try {
      console.log(
        "🔄 Adding project to dashboard:",
        projectManagement.projectId
      );

      const response = await AuthApiService.addProjectToInvestorDashboard(
        projectManagement.projectId
      );

      console.log("✅ Project added successfully:", response);

      setProjectManagement((prev) => ({
        ...prev,
        loading: false,
        message: "Project successfully added to your dashboard!",
        success: true,
        projectId: "",
      }));
    } catch (error) {
      console.error("❌ Failed to add project:", error);

      setProjectManagement((prev) => ({
        ...prev,
        loading: false,
        message: error.message,
        success: false,
      }));
    }
  };

  // Add this with your other handler functions
  // Add this with your other handler functions like handleLogout, handleUpdateProfile, etc.
  // (around line 200-300 in your component)

  // Update your handleConfirmPayment function
  const handleConfirmPayment = async (e) => {
    e.preventDefault();

    if (!paymentData.projectId.trim() || !paymentData.amount.trim()) {
      setPaymentData((prev) => ({
        ...prev,
        message: "Please enter both project ID and amount",
        success: false,
      }));
      return;
    }

    const amount = parseFloat(paymentData.amount);
    if (isNaN(amount) || amount <= 0) {
      setPaymentData((prev) => ({
        ...prev,
        message: "Please enter a valid amount",
        success: false,
      }));
      return;
    }

    setPaymentData((prev) => ({ ...prev, loading: true, message: "" }));

    try {
      console.log("🔄 Confirming payment...");

      const response = await AuthApiService.confirmPayment(
        {
          projectId: paymentData.projectId,
          amount: paymentData.amount,
          sharePercentage: paymentData.sharePercentage,
        },
        investmentType === "additional"
      ); // Pass true for additional investments

      console.log("✅ Payment confirmed successfully:", response);

      setPaymentData((prev) => ({
        ...prev,
        loading: false,
        message: `Payment ${
          investmentType === "initial" ? "confirmed" : "added"
        } successfully!`,
        success: true,
        projectId: "",
        amount: "",
        sharePercentage: "",
      }));

      // Refresh dashboard data to show updated investments
      fetchInvestorDashboard();
      fetchInvestorInvestments();
    } catch (error) {
      console.error("❌ Payment confirmation failed:", error);

      // If it's an "already exists" error, suggest switching to additional investment
      if (
        error.message.includes("already have an investment") &&
        investmentType === "initial"
      ) {
        setPaymentData((prev) => ({
          ...prev,
          loading: false,
          message: `${error.message} Would you like to add to your existing investment?`,
          success: false,
          showSwitchToAdditional: true,
        }));
      } else {
        setPaymentData((prev) => ({
          ...prev,
          loading: false,
          message: error.message,
          success: false,
        }));
      }
    }
  };

  const handlePaymentSuccess = async (result) => {
    console.log("✅ Payment Successful!", result);

    // Close modal immediately
    setPaymentModal({
      show: false,
      projectId: "",
      amount: "",
      projectName: "",
    });

    // Show success message
    alert(
      `Payment of AED ${paymentModal.amount} successful! Your portfolio will update automatically.`
    );

    try {
      // Wait 3 seconds for backend to process the payment
      await new Promise((resolve) => setTimeout(resolve, 3000));

      console.log("🔄 Auto-refreshing portfolio data...");

      // Refresh both data sources
      await Promise.all([fetchInvestorInvestments(), fetchInvestorDashboard()]);

      console.log("✅ Portfolio auto-refreshed successfully");
    } catch (error) {
      console.error("❌ Error refreshing portfolio:", error);
    }
  };

  const handleJoinMeeting = async (projectId, projectName) => {
    setMeetingJoin((prev) => ({ ...prev, loading: true, message: "" }));

    try {
      console.log("🎥 Joining meeting for project:", projectId, projectName);

      // Get user email from localStorage
      const userData = localStorage.getItem("user");
      const userEmail = userData ? JSON.parse(userData).email : "";

      if (!userEmail) {
        throw new Error("User email not found. Please log in again.");
      }

      const meetingData = {
        email: userEmail,
        jinhei: true, // As shown in API documentation
        projectId: projectId, // This maps to KOMSGA4d field
      };

      const response = await AuthApiService.joinGoogleMeeting(meetingData);

      console.log("✅ Meeting join recorded:", response);

      setMeetingJoin((prev) => ({
        ...prev,
        loading: false,
        message: `Meeting join recorded for ${projectName}`,
        success: true,
      }));

      // Clear success message after 5 seconds
      setTimeout(() => {
        setMeetingJoin((prev) => ({ ...prev, message: "", success: false }));
      }, 5000);
    } catch (error) {
      console.error("❌ Failed to record meeting join:", error);

      setMeetingJoin((prev) => ({
        ...prev,
        loading: false,
        message: error.message,
        success: false,
      }));
    }
  };

  // Add this function to switch to additional investment mode
  const switchToAdditionalInvestment = () => {
    setInvestmentType("additional");
    setPaymentData((prev) => ({
      ...prev,
      message:
        'Now in "Add to Existing Investment" mode. Enter the additional amount.',
      showSwitchToAdditional: false,
    }));
  };

  const fetchInvestorDashboard = async () => {
    setDashboardData((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      console.log("🔄 Auto-fetching dashboard data...");
      const response = await AuthApiService.getInvestorDashboard();
      console.log("✅ Dashboard API response:", response);

      setDashboardData({
        loading: false,
        data: response,
        error: "",
      });

      // Update investments with REAL data from API
      if (response.projects && response.projects.length > 0) {
        const formattedInvestments = response.projects.map((project) => {
          const totalRaised = parseFloat(project.total_amount_raised) || 0;
          const totalRaising = parseFloat(project.total_amount_raising) || 0;
          const progress =
            totalRaising > 0
              ? Math.round((totalRaised / totalRaising) * 100)
              : 0;

          return {
            id: project.project_id,
            projectName: project.project_name || "Unnamed Project",
            amount: totalRaised,
            date:
              project.investment_date || new Date().toISOString().split("T")[0],
            sharePercentage: project.share_percentage || 0,
            currentValue: project.current_value || totalRaised,
            return: project.return_percentage || 0,
            status: project.status || "Active",
            category: project.category || "General",
            stage: project.stage || "Seed",
            meetingLink: project.meeting_link || "",
            description:
              project.description || `Project raising ${totalRaising}`,
            progress: progress,
            nextProfit: project.next_profit_date || "",
            monthlyProfit: project.monthly_profit || 0,
            netProfit: project.net_profit || 0,
            projectLogo: null,
            totalAmountRaised: totalRaised,
            totalAmountRaising: totalRaising,
          };
        });

        console.log("📊 Setting REAL investments data:", formattedInvestments);
        setInvestments(formattedInvestments); // This sets REAL data

        // Update investor stats with REAL data
        const totalInvested = formattedInvestments.reduce(
          (sum, inv) => sum + inv.amount,
          0
        );
        const totalProjects = formattedInvestments.length;

        setInvestor((prev) => ({
          ...prev,
          totalInvested: totalInvested,
          totalProjects: totalProjects,
        }));
      } else {
        // If no projects, do not clear investments
        console.log(
          " No projects found in API response (preserving existing investments list)"
        );
      }
    } catch (error) {
      console.error("❌ Failed to fetch dashboard data:", error);
      setDashboardData({
        loading: false,
        data: null,
        error: error.message,
      });
      // Do not clear investments on dashboard fetch error
    }
  };

  const testAPI = async () => {
    try {
      const result = await AuthApiService.testInvestorDashboardDirectly();
      console.log("🎯 TEST RESULT:", result);
    } catch (error) {
      console.error("🎯 TEST FAILED:", error);
    }
  };
  // Password Change Function - Updated with API integration
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordStatus({ message: "", type: "" });

    try {
      // Validation
      if (
        !passwordData.currentPassword ||
        !passwordData.newPassword ||
        !passwordData.confirmPassword
      ) {
        throw new Error("Please fill in all password fields.");
      }

      if (passwordData.newPassword !== passwordData.confirmPassword) {
        throw new Error("New passwords do not match.");
      }

      if (passwordData.newPassword.length < 6) {
        throw new Error("New password must be at least 6 characters long.");
      }

      if (passwordData.newPassword === passwordData.currentPassword) {
        throw new Error("New password cannot be the same as current password.");
      }

      console.log("🔄 Changing password via API...");

      // Call the API
      const response = await AuthApiService.changePasswordNew(
        investor.email, // Use the investor's email
        passwordData.currentPassword,
        passwordData.newPassword
      );

      console.log("✅ Password change successful:", response);

      setPasswordStatus({
        message: "Password updated successfully!",
        type: "success",
      });

      // Reset form
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      // Clear success message after 5 seconds
      setTimeout(() => {
        setPasswordStatus({ message: "", type: "" });
      }, 5000);
    } catch (error) {
      console.error("❌ Password update error:", error);

      let errorMessage = error.message;

      // Handle specific error cases
      if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        errorMessage =
          "Network connection failed. Please check your internet connection.";
      } else if (
        error.message.includes("502") ||
        error.message.includes("Bad Gateway")
      ) {
        errorMessage =
          "Server is temporarily unavailable. Please try again later.";
      }

      setPasswordStatus({
        message: errorMessage,
        type: "error",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // Add this with your other handler functions like handleLogout, handleUpdateProfile, etc.

  // Add this function to handle account deletion
  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleteStatus({ message: "", type: "", loading: true });

    try {
      // Validation
      if (!deleteAccountData.email || !deleteAccountData.password) {
        throw new Error("Please enter both email and password.");
      }

      if (deleteAccountData.email !== investor.email) {
        throw new Error("Email does not match your registered email address.");
      }

      console.log("🗑️ Deleting account via API...");

      // Call the API - You'll need to add this method to your AuthApiService
      const response = await AuthApiService.deleteAccount(
        deleteAccountData.email,
        deleteAccountData.password
      );

      console.log("✅ Account deletion successful:", response);

      setDeleteStatus({
        message: "Account deleted successfully. Redirecting to login...",
        type: "success",
      });

      // Clear local storage and redirect after success
      setTimeout(() => {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }, 3000);
    } catch (error) {
      console.error("❌ Account deletion error:", error);

      let errorMessage = error.message;

      // Handle specific error cases
      if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        errorMessage =
          "Network connection failed. Please check your internet connection.";
      } else if (
        error.message.includes("401") ||
        error.message.includes("Unauthorized")
      ) {
        errorMessage =
          "Invalid email or password. Please check your credentials.";
      } else if (error.message.includes("404")) {
        errorMessage = "Account not found or already deleted.";
      }

      setDeleteStatus({
        message: errorMessage,
        type: "error",
        loading: false,
      });
    }
  };

  const requestWithdrawal = (project, amount) => {
    if (!bankDetails.bankName) {
      alert("Please add bank details first.");
      return;
    }
    setWithdrawalData({
      project,
      amount,
      status: "Pending Confirmation (24h hold)",
      timer: "24:00:00",
    });
    setActiveTab("withdrawal");
  };

  const confirmWithdrawal = () => {
    setWithdrawalData((prev) => ({
      ...prev,
      status: "Processing (3-5 Days)",
    }));
    alert("Withdrawal confirmed. Funds transferring.");
  };

  const cancelWithdrawal = () => {
    setWithdrawalData({
      project: "",
      amount: 0,
      status: "Not Initiated",
      timer: "N/A",
    });
    setActiveTab("profits");
  };

  const saveBankDetails = () => {
    alert("Bank details saved securely.");
  };

  const downloadDoc = (docName) => {
    alert(`Downloading ${docName}...`);
  };

  const downloadFinancialDoc = (projectName, docType, period) => {
    alert(`Downloading ${docType} - ${period} for ${projectName}...`);
  };

  const exportAllDocs = () => {
    alert("Exporting all documents as ZIP...");
  };

  const exportFinancialDocs = (projectName) => {
    alert(`Exporting all financial documents for ${projectName} as ZIP...`);
  };

  // KYC Functions
  // KYC Functions
  const handleKycSubmit = async () => {
    setKycStatus({ loading: true, message: "", success: false });

    try {
      // Validate required fields
      const requiredFields = [
        kycData.passportNumber,
        kycData.passportExpiry,
        kycData.passportDoc,
        kycData.bankAccountName,
        kycData.bankAccountNumber,
        kycData.bankName,
        kycData.swiftCode,
        kycData.nomineeName,
        kycData.nomineeDob,
        kycData.nomineeIdNumber,
        kycData.nomineeIdDoc,
      ];

      if (requiredFields.some((field) => !field)) {
        throw new Error(
          "Please fill all required fields and upload all required documents."
        );
      }

      // Validate file types for passport document
      if (kycData.passportDoc) {
        const passportExt = kycData.passportDoc.name
          .split(".")
          .pop()
          .toLowerCase();
        const allowedPassportTypes = ["pdf", "jpg", "jpeg", "webp"];
        if (!allowedPassportTypes.includes(passportExt)) {
          throw new Error(
            "Passport document must be PDF, JPG, JPEG, or WEBP format."
          );
        }
      }

      // Validate file types for nominee ID document
      if (kycData.nomineeIdDoc) {
        const nomineeExt = kycData.nomineeIdDoc.name
          .split(".")
          .pop()
          .toLowerCase();
        const allowedNomineeTypes = ["pdf", "jpg", "jpeg", "webp"];
        if (!allowedNomineeTypes.includes(nomineeExt)) {
          throw new Error(
            "Nominee ID document must be PDF, JPG, JPEG, or WEBP format."
          );
        }
      }

      // Format dates to match API requirements
      const formattedKycData = {
        ...kycData,
        email: investor.email, // Ensure we use the registered email
        // Dates are already in DD/MM/YYYY format from the form
      };

      console.log("🔄 Submitting KYC verification...", formattedKycData);

      // Call the API
      const response = await AuthApiService.submitKYCVerification(
        formattedKycData
      );

      setKycStatus({
        loading: false,
        message: "KYC submitted for verification. Approval in 24-48 hours.",
        success: true,
      });

      // Update investor KYC status
      setInvestor((prev) => ({
        ...prev,
        kycStatus: "Under Review",
      }));

      alert("KYC submitted for verification. Approval in 24-48 hours.");
    } catch (error) {
      console.error("❌ KYC submission error:", error);
      setKycStatus({
        loading: false,
        message: error.message || "Failed to submit KYC. Please try again.",
        success: false,
      });
      alert(error.message || "Failed to submit KYC. Please try again.");
    }
  };

  // Contact Functions
  const handleSendContactMessage = () => {
    if (contactMessage) {
      setContactStatus("Message sent to EternalShares successfully!");
      setContactMessage("");
    } else {
      setContactStatus("Please enter a message.");
    }
  };

  // Settings Functions

  // Profit Calculator Function
  const calculateProfit = () => {
    const projectProfit = parseFloat(profitCalculator.projectProfit) || 0;
    const yourShare = parseFloat(profitCalculator.yourShare) || 0;
    const platformShare = projectProfit * 0.1;
    const platformFee = platformShare * 0.1;
    const netToInvestors = platformShare - platformFee;
    const yourNet = (yourShare / 100) * netToInvestors;

    setProfitCalculator((prev) => ({
      ...prev,
      calculatedProfit: `Net Profit: AED ${yourNet.toFixed(2)}`,
    }));
  };

  // Load More Transactions
  const loadMoreTransactions = () => {
    alert("Loading more transactions...");
  };

  // View Full Transaction History
  const viewTransactionHistory = () => {
    alert("Showing full transaction history...");
  };

  // Feedback Functions
  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    alert(
      `Thank you for your ${feedback.rating}-star feedback for ${selectedMeeting?.projectName}!`
    );
    setFeedback({ rating: 0, comment: "", meetingId: "" });
    setShowFeedbackModal(false);
  };

  // Calculate totals
  const totalReturn = investments.reduce(
    (sum, investment) => sum + investment.return,
    0
  );
  const totalCurrentValue = investments.reduce(
    (sum, investment) => sum + investment.currentValue,
    0
  );
  const totalNetProfit = investments.reduce(
    (sum, investment) => sum + investment.netProfit,
    0
  );

  // Navigation items - Added Meetings
  const navItems = [
    { id: "profile", label: "Profile", icon: User },
    { id: "overview", label: "Overview", icon: PieChart },
    { id: "portfolio", label: "Portfolio", icon: BarChart3 },
    { id: "investments", label: "Make Investment", icon: DollarSign },
    { id: "profits", label: "Profits", icon: TrendingUp },
    { id: "withdrawal", label: "Withdrawal", icon: CreditCard },
    { id: "meetings", label: "Meetings", icon: Video },
    { id: "kyc", label: "KYC Update", icon: Shield },
    { id: "founder-messages", label: "Founder Messages", icon: Users },
    { id: "eternal-messages", label: "EternalShares Messages", icon: Building },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "contact", label: "Contact Us", icon: MessageSquare },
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
    <div className="min-h-screen bg-gray-50 pt-16 mt-6">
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
          <div
            className={`lg:w-64 space-y-6 transition-all duration-300 ${
              mobileMenuOpen ? "block" : "hidden lg:block"
            }`}
          >
            {/* Profile Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-fade-in">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-yellow-500 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg overflow-hidden">
                  {investor.profilePicture ? (
                    <img
                      src={investor.profilePicture}
                      alt="Profile"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Fallback to initials if image fails to load
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <span className="text-white text-xl font-bold">
                      {investor.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-semibold truncate">
                  {investor.name}
                </h2>
               
                <div className="flex items-center justify-center mt-2 text-sm text-gray-500">
                  <MapPin size={14} className="mr-1" />
                  {investor.location}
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
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-all duration-200 ${
                      activeTab === item.id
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
                disabled={logoutLoading}
                className="w-full flex items-center space-x-3 p-3 rounded-lg text-left text-red-600 hover:bg-red-50 transition-all duration-200 mt-6 border border-transparent hover:border-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {logoutLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                    <span className="font-medium">Logging out...</span>
                  </>
                ) : (
                  <>
                    <LogOut size={18} />
                    <span className="font-medium">Logout</span>
                  </>
                )}
              </button>
            </div>

            {/* Quick Stats */}

            <div>
              <QuickStats
                investments={investments}
                refreshTrigger={investmentsData.lastUpdated}
              />
            </div>
          </div>
          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Page Header */}

            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  Investor Dashboard
                </h1>
                <p className="text-gray-600">Welcome back, {investor.name}</p>
                {investmentsData.lastUpdated && (
                  <p className="text-sm text-gray-500">
                    Last updated: {investmentsData.lastUpdated.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
            {activeTab === "profile" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 text-gray-800">
                    Profile Information
                  </h2>

                  {profileLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading profile...</p>
                    </div>
                  ) : profileError ? (
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
                      <p className="font-semibold">Error loading profile:</p>
                      <p className="text-sm">{profileError}</p>
                      <button
                        onClick={fetchUserProfile}
                        className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : profileData && profileData.data ? (
                    <div className="space-y-6">
                      {/* Profile Picture */}
                      <div className="flex justify-center mb-6">
                        <div className="w-32 h-32 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg overflow-hidden">
                          {profileData.data.profile_picture_url ? (
                            <img
                              src={`${process.env.REACT_APP_BACKEND_URL}${profileData.data.profile_picture_url}`}
                              alt="Profile"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = "none";
                              }}
                            />
                          ) : (
                            <span className="text-white text-3xl font-bold">
                              {profileData.data.full_name
                                ?.split(" ")
                                .map((n) => n[0])
                                .join("") || "U"}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Profile Details Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Full Name
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.full_name || "Not provided"}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Email
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.email}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Gender
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.gender || "Not provided"}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Age
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.age || "Not provided"}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Date of Birth
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.birthday || "Not provided"}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Mobile
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.mobile || "Not provided"}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Nationality
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.nationality || "Not provided"}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Residency Type
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.residency_type || "Not provided"}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            User Type
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.user_type || "Not provided"}
                          </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Last Login
                          </label>
                          <p className="text-gray-800 font-semibold">
                            {profileData.data.last_login
                              ? new Date(
                                  profileData.data.last_login
                                ).toLocaleString()
                              : "Not available"}
                          </p>
                        </div>
                      </div>

                      {/* Passport Information */}
                      {profileData.data.passport_no && (
                        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                          <h3 className="text-lg font-semibold text-blue-800 mb-3">
                            Passport Information
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-blue-700 mb-1">
                                Passport Number
                              </label>
                              <p className="text-gray-800 font-semibold">
                                {profileData.data.passport_no}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-blue-700 mb-1">
                                Passport Expiry
                              </label>
                              <p className="text-gray-800 font-semibold">
                                {profileData.data.passport_expiry}
                              </p>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-blue-700 mb-1">
                                Days Until Expiry
                              </label>
                              <p
                                className={`font-semibold ${
                                  profileData.data.passport_expiring_in < 180
                                    ? "text-red-600"
                                    : "text-green-600"
                                }`}
                              >
                                {profileData.data.passport_expiring_in} days
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Member Since */}
                      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                        <p className="text-sm text-gray-600">Member Since</p>
                        <p className="text-lg font-bold text-yellow-800">
                          {profileData.data.created_at
                            ? new Date(
                                profileData.data.created_at
                              ).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })
                            : "Not available"}
                        </p>
                      </div>

                      {/* Refresh Button */}
                      <button
                        onClick={fetchUserProfile}
                        disabled={profileLoading}
                        className="w-full px-4 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        {profileLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Refreshing...
                          </>
                        ) : (
                          <>
                            <RefreshCw size={16} className="mr-2" />
                            Refresh Profile Data
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <User size={40} className="mx-auto mb-2 text-gray-300" />
                      <p>No profile data available</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "overview" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Investment Overview
                  </h2>

                  {dashboardData.loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading projects...</p>
                    </div>
                  ) : !dashboardData.data?.projects ||
                    dashboardData.data.projects.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
                      <PieChart
                        size={40}
                        className="mx-auto mb-3 text-gray-300"
                      />
                      <p className="text-gray-600">
                        No projects in your portfolio
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {dashboardData.data.projects.map((project) => {
                        const totalRaised =
                          parseFloat(project.total_amount_raised) || 0;
                        const totalRaising =
                          parseFloat(project.total_amount_raising) || 0;
                        const progress =
                          totalRaising > 0
                            ? Math.round((totalRaised / totalRaising) * 100)
                            : 0;

                        return (
                          <div
                            key={project.project_id}
                            onClick={() => {
                              handleGetProjectDetails(project.project_id);
                              setShowProjectModal(true);
                            }}
                            className="bg-white rounded-xl border-2 border-gray-200 hover:border-yellow-400 transition-all duration-300 overflow-hidden shadow-sm hover:shadow-lg cursor-pointer"
                          >
                            {/* Project Header */}
                            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 border-b border-yellow-200">
                              <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center overflow-hidden border-2 border-yellow-300 mx-auto mb-3">
                                {project.project_logo ? (
                                  <img
                                    src={`${process.env.REACT_APP_BACKEND_URL}/api/${project.project_logo}`}
                                    alt={project.project_name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.target.style.display = "none";
                                      e.target.nextElementSibling.style.display =
                                        "flex";
                                    }}
                                  />
                                ) : null}
                                <div
                                  className="w-16 h-16 bg-yellow-500 rounded-xl flex items-center justify-center"
                                  style={{
                                    display: project.project_logo
                                      ? "none"
                                      : "flex",
                                  }}
                                >
                                  <span className="text-white text-lg font-bold">
                                    {(project.project_name || "P")
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")
                                      .substring(0, 2)}
                                  </span>
                                </div>
                              </div>
                              <h3 className="text-lg font-bold text-center text-gray-800 mb-1">
                                {project.project_name || "Unnamed Project"}
                              </h3>
                              <p className="text-sm text-center text-gray-600">
                                Target: AED {totalRaising.toLocaleString()}
                              </p>
                            </div>

                            {/* Project Stats */}
                            <div className="p-4 bg-gray-50">
                              <div className="grid grid-cols-2 gap-3 mb-3">
                                <div className="bg-white rounded-lg p-2 text-center border border-gray-200">
                                  <div className="text-xs text-gray-600">
                                    Raised
                                  </div>
                                  <div className="text-sm font-bold text-green-600">
                                    AED {totalRaised.toLocaleString()}
                                  </div>
                                </div>
                                <div className="bg-white rounded-lg p-2 text-center border border-gray-200">
                                  <div className="text-xs text-gray-600">
                                    Progress
                                  </div>
                                  <div className="text-sm font-bold text-blue-600">
                                    {progress}%
                                  </div>
                                </div>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-yellow-500 h-2 rounded-full transition-all"
                                  style={{ width: `${progress}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Project Details Modal */}
                {/* Project Details Modal */}
                {showProjectModal &&
                  projectDetails.data &&
                  projectDetails.data.project && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                      <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center z-10">
                          <h3 className="text-xl font-semibold text-gray-800">
                            {projectDetails.data.project.title ||
                              "Project Details"}
                          </h3>
                          <button
                            onClick={() => setShowProjectModal(false)}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            <X size={24} />
                          </button>
                        </div>

                        <div className="p-6">
                          {/* Project Header */}
                          <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl p-6 text-white mb-6">
                            <div className="flex items-center gap-4 mb-4">
                              {projectDetails.data.project.logo_path && (
                                <img
                                  src={`${process.env.REACT_APP_BACKEND_URL}/api/${projectDetails.data.project.logo_path}`}
                                  alt="Logo"
                                  className="w-16 h-16 rounded-lg bg-white object-cover"
                                  onError={(e) => {
                                    e.target.style.display = "none";
                                  }}
                                />
                              )}
                              <div className="flex-1">
                                <h2 className="text-2xl font-bold mb-1">
                                  {projectDetails.data.project.title}
                                </h2>
                                {projectDetails.data.project.subtitle && (
                                  <p className="text-yellow-100 text-lg">
                                    {projectDetails.data.project.subtitle}
                                  </p>
                                )}
                              </div>
                            </div>

                            {projectDetails.data.project.description && (
                              <p className="text-white/90 text-sm leading-relaxed">
                                {projectDetails.data.project.description}
                              </p>
                            )}
                          </div>

                          {/* Basic Information Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                              <div className="flex items-center gap-2 mb-2">
                                <DollarSign
                                  className="text-yellow-600"
                                  size={20}
                                />
                                <h4 className="font-semibold text-yellow-800">
                                  Financial Details
                                </h4>
                              </div>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    Fundraising Goal:
                                  </span>
                                  <span className="font-semibold text-gray-800">
                                    AED{" "}
                                    {projectDetails.data.project.fund_raising_amount?.toLocaleString() ||
                                      "0"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    Share Value:
                                  </span>
                                  <span className="font-semibold text-gray-800">
                                    AED{" "}
                                    {projectDetails.data.project.share_value?.toLocaleString() ||
                                      "0"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    Profit Sharing:
                                  </span>
                                  <span className="font-semibold text-gray-800 capitalize">
                                    {projectDetails.data.project.profit_sharing?.toLowerCase() ||
                                      "N/A"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                              <div className="flex items-center gap-2 mb-2">
                                <Target className="text-blue-600" size={20} />
                                <h4 className="font-semibold text-blue-800">
                                  Project Info
                                </h4>
                              </div>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Stage:</span>
                                  <span className="font-semibold text-gray-800">
                                    {projectDetails.data.project
                                      .stage_of_project || "N/A"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    Location:
                                  </span>
                                  <span className="font-semibold text-gray-800">
                                    {projectDetails.data.project.location ||
                                      "N/A"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">
                                    Raising For:
                                  </span>
                                  <span className="font-semibold text-gray-800">
                                    {projectDetails.data.project
                                      .money_raising_for || "N/A"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Fund Breakdown */}
                          {projectDetails.data.project.fund_breakdown &&
                            projectDetails.data.project.fund_breakdown.length >
                              0 && (
                              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 mb-6">
                                <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                  <PieChart
                                    size={18}
                                    className="text-green-600"
                                  />
                                  Fund Breakdown
                                </h4>
                                <div className="space-y-2">
                                  {projectDetails.data.project.fund_breakdown.map(
                                    (stage, index) => (
                                      <div
                                        key={index}
                                        className="bg-white rounded p-3 border border-gray-200"
                                      >
                                        <div className="flex justify-between items-center">
                                          <span className="font-medium text-gray-700">
                                            {stage.stage}
                                          </span>
                                          <span className="font-bold text-yellow-600">
                                            {stage.amount
                                              ? `AED ${stage.amount}`
                                              : "TBD"}
                                          </span>
                                        </div>
                                        {stage.time_interval && (
                                          <p className="text-xs text-gray-500 mt-1">
                                            {stage.time_interval}
                                          </p>
                                        )}
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                          {/* Social Links */}
                          {/* Social Links */}
                          {(projectDetails.data.project.facebook_profile ||
                            projectDetails.data.project.instagram_profile ||
                            projectDetails.data.project.linkedin_profile ||
                            projectDetails.data.project.company_website) && (
                            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mb-6">
                              <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <Globe size={18} className="text-blue-600" />
                                Links & Social Media
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {projectDetails.data.project
                                  .facebook_profile && (
                                  <a
                                    href={
                                      projectDetails.data.project
                                        .facebook_profile
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                                  >
                                    Facebook
                                  </a>
                                )}
                                {projectDetails.data.project
                                  .instagram_profile && (
                                  <a
                                    href={
                                      projectDetails.data.project
                                        .instagram_profile
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-2 bg-pink-600 text-white rounded-lg text-sm hover:bg-pink-700 transition-colors"
                                  >
                                    Instagram
                                  </a>
                                )}
                                {projectDetails.data.project
                                  .linkedin_profile && (
                                  <a
                                    href={
                                      projectDetails.data.project
                                        .linkedin_profile
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-2 bg-blue-700 text-white rounded-lg text-sm hover:bg-blue-800 transition-colors"
                                  >
                                    LinkedIn
                                  </a>
                                )}
                                {projectDetails.data.project
                                  .company_website && (
                                  <a
                                    href={
                                      projectDetails.data.project
                                        .company_website
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-2 bg-gray-700 text-white rounded-lg text-sm hover:bg-gray-800 transition-colors flex items-center gap-1"
                                  >
                                    <Globe size={14} />
                                    Website
                                  </a>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Empty State */}
                          {!projectDetails.data.project.fund_breakdown
                            ?.length &&
                            !projectDetails.data.project.facebook_profile &&
                            !projectDetails.data.project.instagram_profile &&
                            !projectDetails.data.project.linkedin_profile &&
                            !projectDetails.data.project.company_website && (
                              <div className="text-center py-8 text-gray-500">
                                <FileText
                                  size={40}
                                  className="mx-auto mb-2 text-gray-300"
                                />
                                <p>
                                  No additional details available for this
                                  project
                                </p>
                              </div>
                            )}

                          {/* Close Button */}
                          <button
                            onClick={() => setShowProjectModal(false)}
                            className="w-full mt-6 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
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
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Project
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Investment (AED)
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Share %
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Return
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {investments.map((investment) => (
                          <tr
                            onClick={() =>
                              handleGetProjectDetails(investment.id)
                            }
                            key={investment.id}
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                          >
                            <td className="p-4 font-semibold text-gray-800">
                              {investment.projectName}
                            </td>
                            <td className="p-4 text-gray-700">
                              {investment.amount.toLocaleString()}
                            </td>
                            <td className="p-4 text-gray-700">
                              {investment.sharePercentage}%
                            </td>
                            <td className="p-4">
                              <span
                                className={`font-semibold ${
                                  investment.return >= 0
                                    ? "text-green-600"
                                    : "text-red-600"
                                }`}
                              >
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

                {/* Project Details Viewer */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
                  {/* Loading State */}
                  {projectDetails.loading && (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                      <p className="text-gray-600 mt-2">
                        Loading project details...
                      </p>
                    </div>
                  )}

                  {/* Error Message */}
                  {projectDetails.error && (
                    <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-200">
                      <p className="text-sm">{projectDetails.error}</p>
                    </div>
                  )}

                  {/* Project Data Display */}
                  {projectDetails.data && (
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm mt-4">
                      {/* Header - Golden Yellow Theme */}
                      <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-t-xl p-6 text-white">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-2xl mb-2">
                              {projectDetails.data.project?.title ||
                                "Project Details"}
                            </h4>
                            <p className="text-yellow-100 text-lg opacity-90">
                              {projectDetails.data.project?.subtitle ||
                                "Complete Project Information"}
                            </p>
                          </div>
                          <div className="bg-white bg-opacity-20 rounded-lg px-3 py-1 text-sm font-medium">
                            {projectDetails.data.project?.stage_of_project ||
                              "Active"}
                          </div>
                        </div>
                      </div>

                      <div className="p-6 space-y-6">
                        {/* Basic Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                              <h5 className="font-semibold text-yellow-800 mb-3 flex items-center">
                                <Building className="w-4 h-4 mr-2" />
                                Basic Information
                              </h5>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-yellow-700">
                                    Category:
                                  </span>
                                  <span className="font-medium text-gray-800">
                                    {projectDetails.data.project?.category ||
                                      "Not specified"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-yellow-700">
                                    Location:
                                  </span>
                                  <span className="font-medium text-gray-800">
                                    {projectDetails.data.project?.location ||
                                      "UAE"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-yellow-700">
                                    Bank Location:
                                  </span>
                                  <span className="font-medium text-gray-800">
                                    {projectDetails.data.project
                                      ?.bank_location || "UAE"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-yellow-700">
                                    Stage:
                                  </span>
                                  <span className="font-medium text-gray-800 capitalize">
                                    {projectDetails.data.project?.stage_of_project?.toLowerCase() ||
                                      "Not specified"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Financial Information */}
                            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                              <h5 className="font-semibold text-yellow-800 mb-3 flex items-center">
                                <DollarSign className="w-4 h-4 mr-2" />
                                Financial Details
                              </h5>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-yellow-700">
                                    Fundraising Goal:
                                  </span>
                                  <span className="font-medium text-gray-800">
                                    AED{" "}
                                    {projectDetails.data.project?.fund_raising_amount?.toLocaleString() ||
                                      "0"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-yellow-700">
                                    Share Value:
                                  </span>
                                  <span className="font-medium text-gray-800">
                                    AED{" "}
                                    {projectDetails.data.project?.share_value?.toLocaleString() ||
                                      "0"}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-yellow-700">
                                    Crowdfunding Share:
                                  </span>
                                  <span className="font-medium text-gray-800">
                                    {projectDetails.data.project
                                      ?.crowdfunding_share || "0"}
                                    %
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-yellow-700">
                                    Profit Sharing:
                                  </span>
                                  <span className="font-medium text-gray-800 capitalize">
                                    {projectDetails.data.project?.profit_sharing?.toLowerCase() ||
                                      "Not specified"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-4">
                            {/* Project Description */}
                            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                              <h5 className="font-semibold text-yellow-800 mb-3 flex items-center">
                                <FileText className="w-4 h-4 mr-2" />
                                Description
                              </h5>
                              <p className="text-sm text-gray-700 leading-relaxed">
                                {projectDetails.data.project?.description ||
                                  "No description available."}
                              </p>
                            </div>

                            {/* Social Links */}
                            {(projectDetails.data.project?.facebook_profile ||
                              projectDetails.data.project?.instagram_profile ||
                              projectDetails.data.project
                                ?.linkedin_profile) && (
                              <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                                <h5 className="font-semibold text-yellow-800 mb-3 flex items-center">
                                  <Users className="w-4 h-4 mr-2" />
                                  Social Links
                                </h5>
                                <div className="space-y-2 text-sm">
                                  {projectDetails.data.project
                                    ?.facebook_profile && (
                                    <div className="flex items-center">
                                      <span className="text-yellow-700 font-medium mr-2">
                                        Facebook:
                                      </span>
                                      <a
                                        href={
                                          projectDetails.data.project
                                            .facebook_profile
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-gray-600 hover:text-yellow-600 truncate"
                                      >
                                        {
                                          projectDetails.data.project
                                            .facebook_profile
                                        }
                                      </a>
                                    </div>
                                  )}
                                  {projectDetails.data.project
                                    ?.instagram_profile && (
                                    <div className="flex items-center">
                                      <span className="text-yellow-700 font-medium mr-2">
                                        Instagram:
                                      </span>
                                      <a
                                        href={
                                          projectDetails.data.project
                                            .instagram_profile
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-gray-600 hover:text-yellow-600 truncate"
                                      >
                                        {
                                          projectDetails.data.project
                                            .instagram_profile
                                        }
                                      </a>
                                    </div>
                                  )}
                                  {projectDetails.data.project
                                    ?.linkedin_profile && (
                                    <div className="flex items-center">
                                      <span className="text-yellow-700 font-medium mr-2">
                                        LinkedIn:
                                      </span>
                                      <a
                                        href={
                                          projectDetails.data.project
                                            .linkedin_profile
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-gray-600 hover:text-yellow-600 truncate"
                                      >
                                        {
                                          projectDetails.data.project
                                            .linkedin_profile
                                        }
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Lists Section */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Advantages */}
                          {projectDetails.data.project?.advantages?.length >
                            0 && (
                            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                              <h5 className="font-semibold text-yellow-800 mb-3 flex items-center">
                                <TrendingUp className="w-4 h-4 mr-2" />
                                Advantages (
                                {projectDetails.data.project.advantages.length})
                              </h5>
                              <ul className="space-y-2">
                                {projectDetails.data.project.advantages.map(
                                  (advantage, index) => (
                                    <li
                                      key={index}
                                      className="flex items-start text-sm"
                                    >
                                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                                      <span className="text-yellow-700">
                                        {advantage}
                                      </span>
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
                          )}

                          {/* Challenges */}
                          {projectDetails.data.project?.challenges?.length >
                            0 && (
                            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                              <h5 className="font-semibold text-yellow-800 mb-3 flex items-center">
                                <Target className="w-4 h-4 mr-2" />
                                Challenges (
                                {projectDetails.data.project.challenges.length})
                              </h5>
                              <ul className="space-y-2">
                                {projectDetails.data.project.challenges.map(
                                  (challenge, index) => (
                                    <li
                                      key={index}
                                      className="flex items-start text-sm"
                                    >
                                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                                      <span className="text-yellow-700">
                                        {challenge}
                                      </span>
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
                          )}

                          {/* Disadvantages */}
                          {projectDetails.data.project?.disadvantages?.length >
                            0 && (
                            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                              <h5 className="font-semibold text-yellow-800 mb-3 flex items-center">
                                <X className="w-4 h-4 mr-2" />
                                Considerations (
                                {
                                  projectDetails.data.project.disadvantages
                                    .length
                                }
                                )
                              </h5>
                              <ul className="space-y-2">
                                {projectDetails.data.project.disadvantages.map(
                                  (disadvantage, index) => (
                                    <li
                                      key={index}
                                      className="flex items-start text-sm"
                                    >
                                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                                      <span className="text-yellow-700">
                                        {disadvantage}
                                      </span>
                                    </li>
                                  )
                                )}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Fund Breakdown */}
                        {projectDetails.data.project?.fund_breakdown?.length >
                          0 && (
                          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                            <h5 className="font-semibold text-yellow-800 mb-4 flex items-center">
                              <PieChart className="w-4 h-4 mr-2" />
                              Fund Breakdown
                            </h5>
                            <div className="space-y-3">
                              {projectDetails.data.project.fund_breakdown.map(
                                (stage, index) => (
                                  <div
                                    key={index}
                                    className="bg-white rounded-lg p-3 border border-yellow-100"
                                  >
                                    <div className="flex justify-between items-center mb-2">
                                      <span className="font-medium text-yellow-700">
                                        {stage.stage}
                                      </span>
                                      <span className="font-bold text-yellow-800">
                                        AED {stage.amount}
                                      </span>
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      Timeline:{" "}
                                      {stage.time_interval ||
                                        "To be determined"}
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                {/* ⬇️ PASTE THE QUICK ADD PROJECT SECTION RIGHT HERE ⬇️ */}
                {/* Quick Add Project Section */}

                {/* ⬆️ END OF PASTE SECTION ⬆️ */}
              </div>
            )}

            {/* Document Session */}

            {activeTab === "documents" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Documents
                  </h2>

                  {/* Investment Agreements */}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">
                      Investment Agreements
                    </h3>
                    <div className="space-y-6">
                      {investments.map((investment) => (
                        <div
                          key={investment.id}
                          className="bg-gray-50 rounded-xl border border-gray-200 p-6"
                        >
                          <h4 className="text-lg font-semibold mb-4 text-gray-800">
                            {investment.projectName}
                          </h4>
                          <div className="space-y-2">
                            <button
                              onClick={() =>
                                downloadDoc(
                                  `${investment.projectName} Agreement.pdf`
                                )
                              }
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

                  {/* Dubai Court Agreements - NEW SECTION */}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">
                      Dubai Court Agreements
                    </h3>
                    <div className="space-y-6">
                      {investments.map((investment) => (
                        <div
                          key={investment.id}
                          className="bg-gray-50 rounded-xl border border-gray-200 p-6"
                        >
                          <h4 className="text-lg font-semibold mb-4 text-gray-800">
                            {investment.projectName}
                          </h4>
                          <div className="space-y-2">
                            <button
                              onClick={() =>
                                downloadDoc(
                                  `${investment.projectName} - Dubai Court Agreement.pdf`
                                )
                              }
                              className="w-full text-left px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 flex items-center justify-between"
                            >
                              <span>Dubai Court Agreement</span>
                              <Download size={16} className="text-gray-400" />
                            </button>
                            <button
                              onClick={() =>
                                downloadDoc(
                                  `${investment.projectName} - Dubai Court Attestation.pdf`
                                )
                              }
                              className="w-full text-left px-4 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 flex items-center justify-between"
                            >
                              <span>Dubai Court Attestation</span>
                              <Download size={16} className="text-gray-400" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Financial Reports */}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">
                      Financial Reports
                    </h3>
                    <div className="space-y-6">
                      {financialDocuments.map((project) => (
                        <div
                          key={project.id}
                          className="bg-gray-50 rounded-xl border border-gray-200 p-6"
                        >
                          <div className="flex justify-between items-center mb-4">
                            <h4 className="text-lg font-semibold text-gray-800">
                              {project.projectName}
                            </h4>
                            <button
                              onClick={() =>
                                exportFinancialDocs(project.projectName)
                              }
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
                                .filter(
                                  (doc) => doc.type === "Monthly Financial"
                                )
                                .map((doc) => (
                                  <div
                                    key={doc.id}
                                    className="bg-white rounded-lg border border-gray-200 p-3 flex justify-between items-center"
                                  >
                                    <div>
                                      <div className="font-medium text-gray-800">
                                        {doc.period}
                                      </div>
                                      <div className="text-sm text-gray-500">
                                        {doc.format} • {doc.size}
                                      </div>
                                    </div>
                                    <button
                                      onClick={() =>
                                        downloadFinancialDoc(
                                          project.projectName,
                                          doc.type,
                                          doc.period
                                        )
                                      }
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
                                .filter(
                                  (doc) => doc.type === "Quarterly Financial"
                                )
                                .map((doc) => (
                                  <div
                                    key={doc.id}
                                    className="bg-white rounded-lg border border-gray-200 p-3 flex justify-between items-center"
                                  >
                                    <div>
                                      <div className="font-medium text-gray-800">
                                        {doc.period}
                                      </div>
                                      <div className="text-sm text-gray-500">
                                        {doc.format} • {doc.size}
                                      </div>
                                    </div>
                                    <button
                                      onClick={() =>
                                        downloadFinancialDoc(
                                          project.projectName,
                                          doc.type,
                                          doc.period
                                        )
                                      }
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
                                .filter(
                                  (doc) => doc.type === "Yearly Financial"
                                )
                                .map((doc) => (
                                  <div
                                    key={doc.id}
                                    className="bg-white rounded-lg border border-gray-200 p-3 flex justify-between items-center"
                                  >
                                    <div>
                                      <div className="font-medium text-gray-800">
                                        {doc.period}
                                      </div>
                                      <div className="text-sm text-gray-500">
                                        {doc.format} • {doc.size}
                                      </div>
                                    </div>
                                    <button
                                      onClick={() =>
                                        downloadFinancialDoc(
                                          project.projectName,
                                          doc.type,
                                          doc.period
                                        )
                                      }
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
                      onClick={() =>
                        alert(
                          "Downloading chat history with founders and EternalShares as TXT..."
                        )
                      }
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
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Project
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Monthly Profit (AED)
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Your Gross Share (AED)
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Platform Fee (10%)
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Your Net Profit (AED)
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Next Profit
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Withdrawal Date
                          </th>
                          <th className="text-left p-4 text-gray-600 font-semibold">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {investments.map((investment) => (
                          <tr
                            key={investment.id}
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                          >
                            <td className="p-4 font-semibold text-gray-800">
                              {investment.projectName}
                            </td>
                            <td className="p-4 text-gray-700">
                              {investment.monthlyProfit.toLocaleString()}
                            </td>
                            <td className="p-4 text-gray-700">
                              {(
                                (investment.monthlyProfit *
                                  investment.sharePercentage) /
                                100
                              ).toFixed(0)}
                            </td>
                            <td className="p-4 text-gray-700">
                              {(
                                ((investment.monthlyProfit *
                                  investment.sharePercentage) /
                                  100) *
                                0.1
                              ).toFixed(0)}
                            </td>
                            <td className="p-4 text-green-600 font-semibold">
                              {investment.netProfit}
                            </td>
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
                                onClick={() =>
                                  requestWithdrawal(
                                    investment.projectName,
                                    investment.netProfit
                                  )
                                }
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
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">
                      Transaction History
                    </h3>
                    <div className="bg-gray-50 rounded-xl border border-gray-200 max-h-80 overflow-y-auto">
                      <table className="w-full">
                        <thead className="sticky top-0 bg-gray-100">
                          <tr className="border-b border-gray-200">
                            <th className="text-left p-4 text-gray-600 font-semibold">
                              Date
                            </th>
                            <th className="text-left p-4 text-gray-600 font-semibold">
                              Type
                            </th>
                            <th className="text-left p-4 text-gray-600 font-semibold">
                              Amount (AED)
                            </th>
                            <th className="text-left p-4 text-gray-600 font-semibold">
                              Project
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {transactions.map((transaction) => (
                            <tr
                              key={transaction.id}
                              className="border-b border-gray-100 hover:bg-white transition-colors"
                            >
                              <td className="p-4 text-gray-700">
                                {transaction.date}
                              </td>
                              <td className="p-4 text-gray-700">
                                {transaction.type}
                              </td>
                              <td
                                className={`p-4 font-semibold ${
                                  transaction.amount >= 0
                                    ? "text-green-600"
                                    : "text-red-600"
                                }`}
                              >
                                {transaction.amount >= 0 ? "+" : ""}
                                {transaction.amount.toLocaleString()}
                              </td>
                              <td className="p-4 text-gray-700">
                                {transaction.project}
                              </td>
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
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">
                      Profit Calculator
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm text-gray-600 mb-2">
                          Project Profit (AED)
                        </label>
                        <input
                          type="number"
                          value={profitCalculator.projectProfit}
                          onChange={(e) =>
                            setProfitCalculator((prev) => ({
                              ...prev,
                              projectProfit: e.target.value,
                            }))
                          }
                          className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                          placeholder="Enter amount"
                          min="0"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-2">
                          Your Share %
                        </label>
                        <input
                          type="number"
                          value={profitCalculator.yourShare}
                          onChange={(e) =>
                            setProfitCalculator((prev) => ({
                              ...prev,
                              yourShare: e.target.value,
                            }))
                          }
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
                      <h3 className="text-lg font-semibold mb-4 text-gray-800">
                        Step 1: Bank Details
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            Bank Name
                          </label>
                          <input
                            type="text"
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            placeholder="e.g., Emirates NBD"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            Account Number
                          </label>
                          <input
                            type="text"
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            placeholder="123456789"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            IBAN
                          </label>
                          <input
                            type="text"
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            placeholder="AE07 0331 2345 6789 0123 456"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            Swift Code
                          </label>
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
                      <h3 className="text-lg font-semibold mb-4 text-gray-800">
                        Step 2: Current Request
                      </h3>
                      <div className="space-y-3">
                        <p className="text-gray-700">
                          Project:{" "}
                          <span className="text-gray-800 font-semibold">
                            {withdrawalData.project || "N/A"}
                          </span>
                        </p>
                        <p className="text-gray-700">
                          Amount:{" "}
                          <span className="text-gray-800 font-semibold">
                            AED {withdrawalData.amount}
                          </span>
                        </p>
                        <p className="text-gray-700">
                          Status:{" "}
                          <span className="text-yellow-600 font-semibold">
                            {withdrawalData.status}
                          </span>
                        </p>
                        <p className="text-gray-700">
                          Time Remaining:{" "}
                          <span className="text-green-600 font-semibold">
                            {withdrawalData.timer}
                          </span>
                        </p>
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
                        <em>
                          Process: Save bank → Request → Confirm (24h hold) →
                          Process (3-5 days) → Transfer. Min AED 100.
                        </em>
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
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Scheduled Meetings
                  </h2>

                  {/* Meeting Join Status */}
                  {meetingJoin.message && (
                    <div
                      className={`mb-4 p-3 rounded-lg border ${
                        meetingJoin.success
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-red-50 text-red-700 border-red-200"
                      }`}
                    >
                      <p className="text-sm">{meetingJoin.message}</p>
                    </div>
                  )}

                  <div className="space-y-4">
                    {investments
                      .filter((inv) => inv.meetingLink)
                      .map((investment) => (
                        <div
                          key={investment.id}
                          className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3 gap-2">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-base text-gray-800 truncate">
                                {investment.projectName} - Progress Update
                              </h3>
                              <p className="text-xs text-gray-500 mt-1">
                                Attendee: {investor.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                Project ID: {investment.id}
                              </p>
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
                                onClick={() =>
                                  handleJoinMeeting(
                                    investment.id,
                                    investment.projectName
                                  )
                                }
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 text-center transition-colors font-medium flex items-center justify-center space-x-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                                disabled={meetingJoin.loading}
                              >
                                {meetingJoin.loading ? (
                                  <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    <span>Joining...</span>
                                  </>
                                ) : (
                                  <>
                                    <Video size={16} />
                                    <span>Join Meeting</span>
                                  </>
                                )}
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

                    {investments.filter((inv) => inv.meetingLink).length ===
                      0 && (
                      <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                        <Video
                          size={40}
                          className="mx-auto mb-3 text-gray-300"
                        />
                        <p className="text-gray-600">No scheduled meetings</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Meetings will appear here when scheduled
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Manual Meeting Join Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-bold mb-4 text-gray-800">
                    Manual Meeting Join
                  </h2>
                  <p className="text-sm text-gray-600 mb-4"></p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-2">
                        Project ID
                      </label>
                      <input
                        type="text"
                        value={meetingJoin.projectId}
                        onChange={(e) =>
                          setMeetingJoin((prev) => ({
                            ...prev,
                            projectId: e.target.value,
                          }))
                        }
                        className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        placeholder="Enter project ID"
                      />
                    </div>

                    <button
                      onClick={() => {
                        if (meetingJoin.projectId) {
                          const project = investments.find(
                            (inv) => inv.id === meetingJoin.projectId
                          );
                          handleJoinMeeting(
                            meetingJoin.projectId,
                            project?.projectName || "Unknown Project"
                          );
                        }
                      }}
                      disabled={meetingJoin.loading || !meetingJoin.projectId}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      {meetingJoin.loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Recording Join...</span>
                        </>
                      ) : (
                        <>
                          <Video size={16} />
                          <span>Record Meeting Join</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Meeting History Section - Minimal Version */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">
                      Meeting History
                    </h2>
                    <button
                      onClick={fetchMeetingHistory}
                      disabled={meetingHistory.loading}
                      className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-1"
                    >
                      {meetingHistory.loading ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                          <span>Refreshing...</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw size={14} />
                          <span>Refresh</span>
                        </>
                      )}
                    </button>
                  </div>

                  {meetingHistory.lastUpdated && (
                    <p className="text-sm text-gray-500 mb-4">
                      Last updated:{" "}
                      {meetingHistory.lastUpdated.toLocaleString()}
                    </p>
                  )}

                  {meetingHistory.loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                      <p className="text-gray-600">
                        Loading meeting history...
                      </p>
                    </div>
                  ) : meetingHistory.error ? (
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
                      <p className="font-semibold">
                        Error loading meeting history:
                      </p>
                      <p className="text-sm">{meetingHistory.error}</p>
                      <button
                        onClick={fetchMeetingHistory}
                        className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : meetingHistory.data &&
                    meetingHistory.data.history &&
                    meetingHistory.data.history.length > 0 ? (
                    <div className="space-y-4">
                      {meetingHistory.data.history.map((meeting, index) => (
                        <div
                          key={index}
                          className="border border-gray-200 rounded-lg p-4 bg-gray-50 hover:bg-white transition-colors"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-800">
                                {meeting.project_name || `Meeting ${index + 1}`}
                              </h3>
                              <p className="text-sm text-gray-600 mt-1">
                                {meeting.email}
                              </p>

                              {/* Show project ID if available */}
                              {meeting.project_id && (
                                <p className="text-xs text-gray-500 mt-2">
                                  <span className="font-medium">
                                    Project ID:
                                  </span>{" "}
                                  {meeting.project_id}
                                </p>
                              )}
                            </div>
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium ml-2">
                              Joined
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                      <Video size={40} className="mx-auto mb-3 text-gray-300" />
                      <p className="text-gray-600">No meeting history found</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Your meeting join history will appear here
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
            {/* KYC Update Section */}
            {activeTab === "kyc" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    KYC Verification
                  </h2>

                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">
                      Status:{" "}
                      <span
                        className={
                          investor.kycStatus === "Verified"
                            ? "text-green-600"
                            : investor.kycStatus === "Under Review"
                            ? "text-yellow-600"
                            : "text-red-600"
                        }
                      >
                        {investor.kycStatus}
                      </span>
                    </h3>

                    {kycStatus.message && (
                      <div
                        className={`p-3 rounded-lg mb-4 ${
                          kycStatus.success
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {kycStatus.message}
                      </div>
                    )}

                    <p className="text-gray-600 mb-6">
                      Complete your KYC verification by providing the required
                      details.
                    </p>

                    <div className="space-y-8">
                      {/* Personal Information Section */}
                      <div>
                        <h4 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                          Passport Information
                        </h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Passport Number *
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="e.g., A12345678"
                              required
                              value={kycData.passportNumber}
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  passportNumber: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Passport Expiry Date * (DD/MM/YYYY)
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="DD/MM/YYYY"
                              required
                              value={kycData.passportExpiry}
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  passportExpiry: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Passport Document Upload *
                            </label>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.webp"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              required
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  passportDoc: e.target.files[0],
                                }))
                              }
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Allowed formats: PDF, JPG, JPEG, WEBP
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Bank Account Details Section */}
                      <div>
                        <h4 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                          Bank Account Details
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Bank Account Name *
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="Account Holder Name"
                              required
                              value={kycData.bankAccountName}
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  bankAccountName: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Bank Account Number *
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="123456789"
                              required
                              value={kycData.bankAccountNumber}
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  bankAccountNumber: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Bank Name *
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="e.g., Emirates NBD"
                              required
                              value={kycData.bankName}
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  bankName: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              SWIFT Code *
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="EBILAEAD"
                              required
                              value={kycData.swiftCode}
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  swiftCode: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              IBAN Number
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="AE07 0331 2345 6789 0123 456"
                              value={kycData.ibanNumber}
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  ibanNumber: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              IFSC Code
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="SBIN0000123"
                              value={kycData.ifscCode}
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  ifscCode: e.target.value,
                                }))
                              }
                            />
                          </div>
                        </div>
                      </div>

                      {/* Nominee Details Section */}
                      <div>
                        <h4 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                          Nominee Details
                        </h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">
                                Nominee Name *
                              </label>
                              <input
                                type="text"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                placeholder="Full Name of Nominee"
                                required
                                value={kycData.nomineeName}
                                onChange={(e) =>
                                  setKycData((prev) => ({
                                    ...prev,
                                    nomineeName: e.target.value,
                                  }))
                                }
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">
                                Nominee Date of Birth * (DD/MM/YYYY)
                              </label>
                              <input
                                type="text"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                placeholder="DD/MM/YYYY"
                                required
                                value={kycData.nomineeDob}
                                onChange={(e) =>
                                  setKycData((prev) => ({
                                    ...prev,
                                    nomineeDob: e.target.value,
                                  }))
                                }
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">
                                Nominee Mobile Number
                              </label>
                              <input
                                type="tel"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                placeholder="+971 50 123 4567"
                                value={kycData.nomineeMobile}
                                onChange={(e) =>
                                  setKycData((prev) => ({
                                    ...prev,
                                    nomineeMobile: e.target.value,
                                  }))
                                }
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">
                                Nominee Email ID
                              </label>
                              <input
                                type="email"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                placeholder="nominee@example.com"
                                value={kycData.nomineeEmail}
                                onChange={(e) =>
                                  setKycData((prev) => ({
                                    ...prev,
                                    nomineeEmail: e.target.value,
                                  }))
                                }
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Nominee Address
                            </label>
                            <textarea
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                              placeholder="Full address of nominee"
                              rows="3"
                              value={kycData.nomineeAddress}
                              onChange={(e) =>
                                setKycData((prev) => ({
                                  ...prev,
                                  nomineeAddress: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">
                                Nominee ID Card Number *
                              </label>
                              <input
                                type="text"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                placeholder="ID Card Number"
                                required
                                value={kycData.nomineeIdNumber}
                                onChange={(e) =>
                                  setKycData((prev) => ({
                                    ...prev,
                                    nomineeIdNumber: e.target.value,
                                  }))
                                }
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">
                                Nominee ID Document Upload *
                              </label>
                              <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.webp"
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                                required
                                onChange={(e) =>
                                  setKycData((prev) => ({
                                    ...prev,
                                    nomineeIdDoc: e.target.files[0],
                                  }))
                                }
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                Allowed formats: PDF, JPG, JPEG, WEBP
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={handleKycSubmit}
                        disabled={kycStatus.loading}
                        className="w-full px-4 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        {kycStatus.loading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Submitting...
                          </>
                        ) : (
                          "Submit KYC Verification"
                        )}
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
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Contact EternalShares
                  </h2>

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
                      <p
                        className={`mt-3 text-sm ${
                          contactStatus.includes("successfully")
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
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
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Messages from Founders
                  </h2>

                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {founderMessages.map((message, index) => (
                        <div
                          key={index}
                          className="bg-white p-4 rounded-lg border border-gray-200"
                        >
                          <p className="text-gray-700 text-sm leading-relaxed">
                            {message}
                          </p>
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
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Messages from EternalShares
                  </h2>

                  <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {eternalMessages.map((message, index) => (
                        <div
                          key={index}
                          className="bg-white p-4 rounded-lg border border-gray-200"
                        >
                          <p className="text-gray-700 text-sm leading-relaxed">
                            {message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "investments" && (
              <div className="space-y-6 animate-fade-in">
                {/* Make Investment Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Make New Investment
                  </h2>
                  {dashboardData.loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                      <p className="text-gray-600">
                        Loading available projects...
                      </p>
                    </div>
                  ) : !investmentsData.data?.investments ||
                    investmentsData.data.investments.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
                      <PieChart
                        size={40}
                        className="mx-auto mb-3 text-gray-300"
                      />
                      <p className="text-gray-600">No investments found</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {investmentsData.data.investments.map(
                        (investment, index) => {
                          // Get project details if needed
                          const projectDetails =
                            dashboardData.data?.projects?.find(
                              (p) => p.project_id === investment.project_id
                            );

                          const totalInvested =
                            investment.initial_amount +
                            investment.additional_investments.reduce(
                              (sum, add) => sum + add.amount,
                              0
                            );

                          return (
                            <div
                              key={investment.project_id || index}
                              className="bg-white rounded-xl border-2 border-gray-200 hover:border-blue-400 transition-all duration-300 overflow-hidden shadow-sm hover:shadow-lg"
                            >
                              {/* Project Header */}
                              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 border-b border-blue-200">
                                <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center overflow-hidden border-2 border-blue-300 mx-auto mb-3">
                                  {projectDetails?.project_logo ? (
                                    <img
                                      src={`${process.env.REACT_APP_BACKEND_URL}/api/${projectDetails.project_logo}`}
                                      alt="Project"
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-16 h-16 bg-blue-500 rounded-xl flex items-center justify-center">
                                      <span className="text-white text-lg font-bold">
                                        {investment.project_id
                                          .substring(0, 2)
                                          .toUpperCase()}
                                      </span>
                                    </div>
                                  )}
                                </div>
                                <h3 className="text-lg font-bold text-center text-gray-800 mb-1">
                                  {projectDetails?.project_name ||
                                    `Project ${investment.project_id.substring(
                                      0,
                                      8
                                    )}`}
                                </h3>
                              </div>

                              {/* Your Investment Section */}
                              <div className="p-4 bg-blue-50 border-b border-blue-200">
                                <div className="text-sm font-semibold text-blue-800 mb-3">
                                  Your Investment
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="bg-white rounded-lg p-2 text-center border border-blue-200">
                                    <div className="text-xs text-blue-600">
                                      Initial
                                    </div>
                                    <div className="text-sm font-bold text-blue-900">
                                      AED{" "}
                                      {investment.initial_amount.toLocaleString()}
                                    </div>
                                  </div>
                                  <div className="bg-white rounded-lg p-2 text-center border border-blue-200">
                                    <div className="text-xs text-blue-600">
                                      Your Share
                                    </div>
                                    <div className="text-sm font-bold text-blue-900">
                                      {investment.total_share.toFixed(2)}%
                                    </div>
                                  </div>
                                </div>
                                {/* Investment History Button */}
                                {(investment.additional_investments.length >
                                  0 ||
                                  investment.initial_amount > 0) && (
                                  <div className="mt-3">
                                    <button
                                      onClick={() =>
                                        setHistoryModal({
                                          show: true,
                                          data: [
                                            {
                                              amount: investment.initial_amount,
                                              date: investment.initial_date,
                                              type: "Initial",
                                            },
                                            ...investment.additional_investments.map(
                                              (add) => ({
                                                amount: add.amount,
                                                date: add.date,
                                                type: "Additional",
                                              })
                                            ),
                                          ],
                                          projectName:
                                            projectDetails?.project_name ||
                                            "Investment History",
                                        })
                                      }
                                      className="text-sm text-blue-700 font-medium hover:underline"
                                    >
                                      View Investment History
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* Add More Investment */}
                              <div className="p-4 bg-gray-50">
                                <div className="text-sm font-semibold text-gray-700 mb-2">
                                  Add to Investment
                                </div>
                                <div className="flex gap-2">
                                  <input
                                    type="number"
                                    placeholder="Amount (AED)"
                                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    min="1"
                                    id={`add-investment-${investment.project_id}`}
                                  />
                                  <button
                                    onClick={() => {
                                      const amount = document.getElementById(
                                        `add-investment-${investment.project_id}`
                                      ).value;
                                      if (amount && parseFloat(amount) > 0) {
                                        setPaymentModal({
                                          show: true,
                                          projectId: investment.project_id,
                                          amount: amount,
                                          projectName:
                                            projectDetails?.project_name ||
                                            investment.project_id,
                                          type: "additional",
                                        });
                                      }
                                    }}
                                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                  >
                                    Add
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}
                </div>

                {/* Payment Modal */}
                {paymentModal.show && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold text-gray-800">
                          Complete Payment
                        </h3>
                        <button
                          onClick={() =>
                            setPaymentModal({
                              show: false,
                              projectId: "",
                              amount: "",
                              projectName: "",
                            })
                          }
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X size={20} />
                        </button>
                      </div>

                      <StripePaymentWrapper
                        projectId={paymentModal.projectId}
                        amount={paymentModal.amount}
                        userEmail={investor.email}
                        isAdditionalInvestment={
                          paymentModal.type === "additional"
                        }
                        onSuccess={async (result) => {
                          console.log("✅ Payment Successful!", result);

                          // Close modal immediately
                          setPaymentModal({
                            show: false,
                            projectId: "",
                            amount: "",
                            projectName: "",
                          });

                          // Show better success message
                          alert(
                            `Payment of AED ${paymentModal.amount} successful! Your investment will appear shortly.`
                          );

                          // Wait and refresh data
                          try {
                            await new Promise((resolve) =>
                              setTimeout(resolve, 2000)
                            );

                            console.log(
                              "🔄 Refreshing dashboard data after payment..."
                            );
                            await fetchInvestorInvestments();
                            await fetchInvestorDashboard();

                            console.log("✅ Data refreshed after payment");
                          } catch (error) {
                            console.error(
                              "❌ Error refreshing after payment:",
                              error
                            );
                          }
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Investment History Modal */}
            {historyModal?.show && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto shadow-lg">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {historyModal.projectName}
                    </h3>
                    <button
                      onClick={() => setHistoryModal({ show: false, data: [] })}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {historyModal.data && historyModal.data.length > 0 ? (
                    <ul className="space-y-3">
                      {historyModal.data.map((item, i) => (
                        <li
                          key={i}
                          className="flex justify-between items-center bg-gray-50 border border-gray-200 rounded-lg p-3"
                        >
                          <div>
                            <p className="font-medium text-gray-800">
                              {item.type}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(item.date).toLocaleDateString("en-GB", {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <div className="font-semibold text-blue-700">
                            AED {item.amount.toLocaleString()}
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500 text-center py-4">
                      No payment history available.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Settings Section */}
            {activeTab === "settings" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Settings
                  </h2>

                  <div className="space-y-6">
                    {/* Profile Settings */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
                        <User size={20} className="mr-2" />
                        Profile Settings
                      </h3>

                      <div className="space-y-4">
                        {/* Current Profile Photo */}
                        <div className="flex items-center space-x-4 mb-4">
                          <div className="w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg overflow-hidden">
                            {investor.profilePicture ? (
                              <img
                                src={investor.profilePicture}
                                alt="Profile"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  // Fallback to initials if image fails to load
                                  e.target.style.display = "none";
                                }}
                              />
                            ) : (
                              <span className="text-white text-xl font-bold">
                                {investor.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">
                              Current Profile Photo
                            </p>
                            <p className="text-xs text-gray-500">
                              Click below to upload a new photo
                            </p>
                            {investor.profilePicture && (
                              <button
                                onClick={() => {
                                  setInvestor((prev) => ({
                                    ...prev,
                                    profilePicture: null,
                                  }));
                                  setProfileStatus("Profile photo removed");
                                  setTimeout(() => setProfileStatus(""), 3000);
                                }}
                                className="text-xs text-red-600 hover:text-red-800 mt-1"
                              >
                                Remove Photo
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Profile Photo Upload */}
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            Upload New Profile Photo:
                          </label>
                          <input
                            type="file"
                            accept=".jpeg,.jpg,.png,.webp,.pdf"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                handleProfilePhotoUpload(file);
                              }
                            }}
                            className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            disabled={profileStatus === "uploading"}
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Allowed formats: JPEG, JPG, PNG, WEBP, PDF
                          </p>
                        </div>

                        {/* Profile Information Update */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Full Name
                            </label>
                            <input
                              type="text"
                              value={investor.name}
                              onChange={(e) =>
                                setInvestor((prev) => ({
                                  ...prev,
                                  name: e.target.value,
                                }))
                              }
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Email
                            </label>
                            <input
                              type="email"
                              value={investor.email}
                              onChange={(e) =>
                                setInvestor((prev) => ({
                                  ...prev,
                                  email: e.target.value,
                                }))
                              }
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Phone
                            </label>
                            <input
                              type="tel"
                              value={investor.phone}
                              onChange={(e) =>
                                setInvestor((prev) => ({
                                  ...prev,
                                  phone: e.target.value,
                                }))
                              }
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-2">
                              Location
                            </label>
                            <input
                              type="text"
                              value={investor.location}
                              onChange={(e) =>
                                setInvestor((prev) => ({
                                  ...prev,
                                  location: e.target.value,
                                }))
                              }
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500"
                            />
                          </div>
                        </div>

                        <div className="flex space-x-3">
                          <button
                            onClick={handleUpdateProfile}
                            disabled={
                              profileStatus === "uploading" ||
                              profileStatus === "updating"
                            }
                            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center"
                          >
                            {profileStatus === "updating" ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Updating...
                              </>
                            ) : (
                              "Update Profile"
                            )}
                          </button>

                          <button
                            onClick={() => {
                              // Reset profile data to original
                              setInvestor({
                                name: "John Doe",
                                email: "john.doe@example.com",
                                phone: "+971 50 123 4567",
                                location: "Dubai, UAE",
                                totalInvested: 150000,
                                totalProjects: 3,
                                profileCompletion: 85,
                                riskAppetite: "Medium",
                                preferredSectors: ["Real Estate", "Technology"],
                                kycStatus: "Pending",
                              });
                            }}
                            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors shadow-sm"
                          >
                            Reset
                          </button>
                        </div>

                        {profileStatus && typeof profileStatus === "string" && (
                          <p
                            className={`text-sm mt-2 ${
                              profileStatus.includes("success")
                                ? "text-green-600"
                                : profileStatus.includes("error")
                                ? "text-red-600"
                                : "text-gray-600"
                            }`}
                          >
                            {profileStatus}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Profile Information Section */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
                        <User size={20} className="mr-2" />
                        Profile Information
                      </h3>

                      {profileLoading ? (
                        <div className="text-center py-4">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto"></div>
                          <p className="text-gray-600 mt-2">
                            Loading profile...
                          </p>
                        </div>
                      ) : profileData && profileData.data ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white p-4 rounded-lg border border-gray-200">
                              <label className="block text-sm font-medium text-gray-600 mb-1">
                                Full Name
                              </label>
                              <p className="text-gray-800 font-semibold">
                                {profileData.data.full_name || "Not provided"}
                              </p>
                            </div>

                            <div className="bg-white p-4 rounded-lg border border-gray-200">
                              <label className="block text-sm font-medium text-gray-600 mb-1">
                                Email
                              </label>
                              <p className="text-gray-800 font-semibold">
                                {profileData.data.email}
                              </p>
                            </div>

                            <div className="bg-white p-4 rounded-lg border border-gray-200">
                              <label className="block text-sm font-medium text-gray-600 mb-1">
                                Gender
                              </label>
                              <p className="text-gray-800 font-semibold">
                                {profileData.data.gender || "Not provided"}
                              </p>
                            </div>

                            <div className="bg-white p-4 rounded-lg border border-gray-200">
                              <label className="block text-sm font-medium text-gray-600 mb-1">
                                Age
                              </label>
                              <p className="text-gray-800 font-semibold">
                                {profileData.data.age || "Not provided"}
                              </p>
                            </div>

                            <div className="bg-white p-4 rounded-lg border border-gray-200">
                              <label className="block text-sm font-medium text-gray-600 mb-1">
                                Date of Birth
                              </label>
                              <p className="text-gray-800 font-semibold">
                                {profileData.data.birthday || "Not provided"}
                              </p>
                            </div>

                            <div className="bg-white p-4 rounded-lg border border-gray-200">
                              <label className="block text-sm font-medium text-gray-600 mb-1">
                                Last Login
                              </label>
                              <p className="text-gray-800 font-semibold">
                                {profileData.data.last_login
                                  ? new Date(
                                      profileData.data.last_login
                                    ).toLocaleString()
                                  : "Not available"}
                              </p>
                            </div>
                          </div>

                          <div className="bg-white p-4 rounded-lg border border-gray-200">
                            <label className="block text-sm font-medium text-gray-600 mb-1">
                              Member Since
                            </label>
                            <p className="text-gray-800 font-semibold">
                              {profileData.data.created_at
                                ? new Date(
                                    profileData.data.created_at
                                  ).toLocaleDateString()
                                : "Not available"}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-4 text-gray-500">
                          <User
                            size={40}
                            className="mx-auto mb-2 text-gray-300"
                          />
                          <p>No profile data available</p>
                        </div>
                      )}

                      <button
                        onClick={fetchUserProfile}
                        disabled={profileLoading}
                        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                      >
                        {profileLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Refreshing...
                          </>
                        ) : (
                          "Refresh Profile Data"
                        )}
                      </button>
                    </div>
                    {/* Change Password */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
                        <Key size={20} className="mr-2" />
                        Change Password
                      </h3>

                      <form
                        onSubmit={handlePasswordChange}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            Current Password
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword.current ? "text" : "password"}
                              value={passwordData.currentPassword}
                              onChange={(e) =>
                                setPasswordData((prev) => ({
                                  ...prev,
                                  currentPassword: e.target.value,
                                }))
                              }
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 pr-10"
                              placeholder="Enter current password"
                              required
                              disabled={passwordLoading}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowPassword((prev) => ({
                                  ...prev,
                                  current: !prev.current,
                                }))
                              }
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                              disabled={passwordLoading}
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            New Password
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword.new ? "text" : "password"}
                              value={passwordData.newPassword}
                              onChange={(e) =>
                                setPasswordData((prev) => ({
                                  ...prev,
                                  newPassword: e.target.value,
                                }))
                              }
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 pr-10"
                              placeholder="Enter new password"
                              required
                              minLength={6}
                              disabled={passwordLoading}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowPassword((prev) => ({
                                  ...prev,
                                  new: !prev.new,
                                }))
                              }
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                              disabled={passwordLoading}
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            Confirm New Password
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword.confirm ? "text" : "password"}
                              value={passwordData.confirmPassword}
                              onChange={(e) =>
                                setPasswordData((prev) => ({
                                  ...prev,
                                  confirmPassword: e.target.value,
                                }))
                              }
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 pr-10"
                              placeholder="Confirm new password"
                              required
                              minLength={6}
                              disabled={passwordLoading}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowPassword((prev) => ({
                                  ...prev,
                                  confirm: !prev.confirm,
                                }))
                              }
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                              disabled={passwordLoading}
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </div>

                        {/* Password Requirements Hint */}
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                          <p className="text-xs text-blue-700">
                            <strong>Password requirements:</strong> At least 6
                            characters long. For better security, use a mix of
                            letters, numbers, and symbols.
                          </p>
                        </div>

                        <button
                          type="submit"
                          disabled={passwordLoading}
                          className="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                          {passwordLoading ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Changing Password...
                            </>
                          ) : (
                            "Change Password"
                          )}
                        </button>

                        {/* Status Message */}
                        {passwordStatus.message && (
                          <div
                            className={`p-3 rounded-lg border ${
                              passwordStatus.type === "success"
                                ? "bg-green-50 text-green-700 border-green-200"
                                : "bg-red-50 text-red-700 border-red-200"
                            }`}
                          >
                            <p className="text-sm">{passwordStatus.message}</p>
                          </div>
                        )}
                      </form>
                    </div>

                    {/* Logout */}
                    <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-gray-800">
                        Account
                      </h3>
                      <button
                        onClick={handleLogout}
                        disabled={logoutLoading}
                        className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-sm flex items-center justify-center space-x-2 disabled:bg-red-400 disabled:cursor-not-allowed"
                      >
                        {logoutLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            <span>Logging out...</span>
                          </>
                        ) : (
                          <>
                            <LogOut size={16} />
                            <span>Logout</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* DELETE ACCOUNT SECTION - PASTE THIS RIGHT HERE */}
                    {/* Delete Account Section */}
                    <div className="bg-red-50 rounded-xl border border-red-200 p-6">
                      <h3 className="text-lg font-semibold mb-4 text-red-800 flex items-center">
                        <X size={20} className="mr-2" />
                        Delete Account
                      </h3>

                      <p className="text-red-700 text-sm mb-4">
                        <strong>Warning:</strong> This action is permanent and
                        cannot be undone. All your data, investments, and
                        profile information will be permanently deleted.
                      </p>

                      {!showDeleteConfirm ? (
                        <button
                          onClick={() => setShowDeleteConfirm(true)}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm flex items-center justify-center space-x-2"
                        >
                          <X size={16} />
                          <span>Delete My Account</span>
                        </button>
                      ) : (
                        <form
                          onSubmit={handleDeleteAccount}
                          className="space-y-4"
                        >
                          <div>
                            <label className="block text-sm text-gray-700 mb-2 font-medium">
                              Confirm Your Email
                            </label>
                            <input
                              type="email"
                              value={deleteAccountData.email}
                              onChange={(e) =>
                                setDeleteAccountData((prev) => ({
                                  ...prev,
                                  email: e.target.value,
                                }))
                              }
                              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                              placeholder="Enter your email to confirm"
                              required
                              disabled={deleteStatus.loading}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Must match your registered email:{" "}
                              <strong>{investor.email}</strong>
                            </p>
                          </div>

                          <div>
                            <label className="block text-sm text-gray-700 mb-2 font-medium">
                              Your Password
                            </label>
                            <div className="relative">
                              <input
                                type={showPasswordDelete ? "text" : "password"}
                                value={deleteAccountData.password}
                                onChange={(e) =>
                                  setDeleteAccountData((prev) => ({
                                    ...prev,
                                    password: e.target.value,
                                  }))
                                }
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-800 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 pr-10"
                                placeholder="Enter your password to confirm"
                                required
                                disabled={deleteStatus.loading}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowPasswordDelete(!showPasswordDelete)
                                }
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                disabled={deleteStatus.loading}
                              >
                                <Eye size={16} />
                              </button>
                            </div>
                          </div>

                          {/* Status Message */}
                          {deleteStatus.message && (
                            <div
                              className={`p-3 rounded-lg border ${
                                deleteStatus.type === "success"
                                  ? "bg-green-50 text-green-700 border-green-200"
                                  : "bg-red-50 text-red-700 border-red-200"
                              }`}
                            >
                              <p className="text-sm">{deleteStatus.message}</p>
                            </div>
                          )}

                          <div className="flex flex-col sm:flex-row gap-3">
                            <button
                              type="submit"
                              disabled={deleteStatus.loading}
                              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm disabled:bg-red-400 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                              {deleteStatus.loading ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                  Deleting Account...
                                </>
                              ) : (
                                "Permanently Delete Account"
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setShowDeleteConfirm(false);
                                setDeleteAccountData({
                                  email: "",
                                  password: "",
                                });
                                setDeleteStatus({
                                  message: "",
                                  type: "",
                                  loading: false,
                                });
                              }}
                              disabled={deleteStatus.loading}
                              className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors shadow-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                              Cancel
                            </button>
                          </div>

                          <p className="text-xs text-red-600 text-center">
                            ⚠️ This action cannot be undone. All your data will
                            be permanently lost.
                          </p>
                        </form>
                      )}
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
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Meeting Feedback
            </h3>
            <p className="text-gray-600 text-sm mb-3">
              How was your meeting with {selectedMeeting?.projectName}?
            </p>
            <p className="text-xs text-gray-500 mb-4">From: {investor.name}</p>

            <form onSubmit={handleFeedbackSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-700">
                  Rating
                </label>
                <div className="flex space-x-1 justify-center sm:justify-start">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFeedback({ ...feedback, rating: star })}
                      className="text-2xl focus:outline-none transition-transform hover:scale-110"
                    >
                      {star <= feedback.rating ? "★" : "☆"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2 text-gray-700">
                  Comments
                </label>
                <textarea
                  value={feedback.comment}
                  onChange={(e) =>
                    setFeedback({ ...feedback, comment: e.target.value })
                  }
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
      <style>{`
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
