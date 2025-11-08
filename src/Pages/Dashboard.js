import React, { useState, useEffect } from "react";
import { CheckCircle, Globe, RefreshCw } from "lucide-react";
import {
  User,
  DollarSign,
  PieChart,
  Video,
  TrendingUp,
  Settings,
  LogOut,
  Eye,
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
  Key,
} from "lucide-react";
import AuthApiService from "../api/AuthApiService";
// Add this with your other imports
import StripePaymentWrapper from "../components/StripePayment";
import QuickStats from "./QuickStats";
import Withdrawal from "./Withdrawal";

const InvestorDashboard = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [historyModal, setHistoryModal] = useState({ show: false, data: [] });
  // Add this with your other state variables (around line 100)
  const [feedbackModal, setFeedbackModal] = useState({
    show: false,
    projectId: "",
    message: "",
    loading: false,
    success: false,
    error: "",
  });

  // Add these state variables near the top of your component (around line 50-100)
  const [transactionView, setTransactionView] = useState("all"); // 'all' or 'by-project'

  const [allTransactionsFilters, setAllTransactionsFilters] = useState({
    fromDate: "",
    toDate: "",
  });

  const [allTransactionsData, setAllTransactionsData] = useState({
    loading: false,
    data: null,
    error: "",
  });

  const [projectTransactionsFilters, setProjectTransactionsFilters] = useState({
    projectId: "",
    fromDate: "",
    toDate: "",
  });

  const [projectTransactionsData, setProjectTransactionsData] = useState({
    loading: false,
    data: null,
    error: "",
  });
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

  const [projectStatusMap, setProjectStatusMap] = useState({});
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
  // Scheduled meetings (links posted by founders)
  const [scheduledMeetings, setScheduledMeetings] = useState({
    loading: false,
    data: null,
    error: "",
    lastUpdated: null,
  });

  const [investmentType, setInvestmentType] = useState("initial");

  // Enhanced investments data with multiple projects
  const [investments, setInvestments] = useState([]);

  const [activeTab, setActiveTab] = useState("overview");
  // const [withdrawalData, setWithdrawalData] = useState({
  //   project: "",
  //   amount: 0,
  //   status: "Not Initiated",
  //   timer: "N/A",
  // });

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

  // Settings State
  const [profileStatus, setProfileStatus] = useState("");

  // Update your existing useEffect to include meeting history
  // Fetch user data - Simulated authentication
  useEffect(() => {
    const timer = setTimeout(() => {
      const isLoggedIn = sessionStorage.getItem("isLoggedIn");
      const userData = sessionStorage.getItem("user");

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
  }, [activeTab, investments]);

  // Fetch meetings when switching to Meetings tab
  useEffect(() => {
    if (activeTab !== "meetings") return;

    const userData = sessionStorage.getItem("user");
    const userEmail = userData ? JSON.parse(userData).email : null;
    if (!userEmail) return;

    // Scheduled meetings
    const fetchScheduled = async () => {
      try {
        setScheduledMeetings((p) => ({ ...p, loading: true, error: "" }));

        console.log("🔍 DEBUG fetchScheduled - investments:", investments);

        // If investor has projects, fetch per project id (API may require project_id)
        const projectIds = (investments || [])
          .map((i) => i.projectId || i.project_id || i.id)
          .filter(Boolean);

        console.log("🔍 DEBUG fetchScheduled - projectIds:", projectIds);

        if (projectIds.length > 0) {
          const results = await Promise.all(
            projectIds.map((pid) => AuthApiService.getChatMeetHistory(userEmail, pid).catch(() => null))
          );

          // Merge arrays from various response shapes
          const all = [];
          results.forEach((r) => {
            if (!r) return;
            const arr = Array.isArray(r.meetings)
              ? r.meetings
              : Array.isArray(r.history)
              ? r.history
              : Array.isArray(r.data)
              ? r.data
              : [];
            all.push(...arr);
          });

          // De-duplicate by link + project_id
          const seen = new Set();
          const merged = all.filter((m) => {
            const link = m.meet_link || m.meeting_link || m.link || m.url || "";
            const pid = m.project_id || m.projectId || "";
            const key = `${pid}|${link}`;
            if (!link) return false;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });

          // If API returned nothing, derive from investments' google meet link fields
          let effective = merged;
          console.log("🔍 DEBUG - merged from API:", merged);
          if (effective.length === 0 && Array.isArray(investments) && investments.length) {
            console.log("🔍 DEBUG - Deriving from investments...");
            const derived = investments
              .map((inv) => {
                const link = inv?.google_meet?.link || inv?.meet_link || inv?.meeting_link || inv?.meetingLink || "";
                console.log("🔍 DEBUG - Investment item:", inv, "Link found:", link);
                if (!link) return null;
                return {
                  meet_link: link,
                  project_id: inv.projectId || inv.project_id || inv.id,
                  title: inv.projectName || inv.title || "Meeting",
                  scheduled_at: inv.google_meet?.time || inv.updated_at || inv.created_at,
                };
              })
              .filter(Boolean);
            console.log("🔍 DEBUG - Derived from investments:", derived);
            effective = derived;
          }

          // If still empty, fetch full project details for each project (works for investors)
          if (effective.length === 0 && projectIds.length) {
            console.log("🔍 DEBUG - Fetching full project details for IDs:", projectIds);
            try {
              const projectDetails = await Promise.all(
                projectIds.map((pid) => AuthApiService.getInvestorProject(pid).catch(() => null))
              );
              console.log("🔍 DEBUG - Project details received:", projectDetails);
              const derivedFromProjects = projectDetails
                .map((resp, idx) => {
                  if (!resp) return null;
                  const p = resp.project || resp.data || resp || {};
                  console.log("🔍 DEBUG - Processing project response:", resp, "Extracted project:", p);
                  const link = p?.google_meet?.link || p?.meet_link || p?.meeting_link || p?.meetingLink || "";
                  console.log("🔍 DEBUG - Link extracted from project:", link);
                  if (!link) return null;
                  const pid = p.project_id || p.projectId || projectIds[idx];
                  return {
                    meet_link: link,
                    project_id: pid,
                    title: p.title || p.name || "Meeting",
                    scheduled_at: p.google_meet?.time || p.updated_at || p.created_at,
                  };
                })
                .filter(Boolean);
              console.log("🔍 DEBUG - Derived from project details:", derivedFromProjects);
              effective = derivedFromProjects;
            } catch (projErr) {
              console.warn("⚠️ Failed to derive meetings from project details:", projErr?.message || projErr);
            }
          }

          console.log("🔍 DEBUG - Final effective meetings:", effective);
          setScheduledMeetings({
            loading: false,
            data: { meetings: effective },
            error: "",
            lastUpdated: new Date(),
          });
          return;
        }

        // If no project IDs yet, try deriving directly from investments' google_meet
        if (Array.isArray(investments) && investments.length) {
          const derived = investments
            .map((inv) => {
              const link = inv?.google_meet?.link || inv?.meet_link || inv?.meeting_link || inv?.meetingLink || "";
              if (!link) return null;
              return {
                meet_link: link,
                project_id: inv.projectId || inv.project_id || inv.id,
                title: inv.projectName || inv.title || "Meeting",
                scheduled_at: inv.google_meet?.time || inv.updated_at || inv.created_at,
              };
            })
            .filter(Boolean);

          // If derived is still empty and we have project IDs, fetch full project details
          console.log("🔍 DEBUG - No projectIds path, derived:", derived);
          if (derived.length === 0 && Array.isArray(investments) && investments.length) {
            const ids = investments.map((inv) => inv.projectId || inv.project_id || inv.id).filter(Boolean);
            console.log("🔍 DEBUG - Extracted IDs for project details fetch:", ids);
            if (ids.length) {
              try {
                const projectDetails = await Promise.all(
                  ids.map((pid) => AuthApiService.getInvestorProject(pid).catch(() => null))
                );
                console.log("🔍 DEBUG - Project details from fallback:", projectDetails);
                const derivedFromProjects = projectDetails
                  .map((resp, idx) => {
                    if (!resp) return null;
                    const p = resp.project || resp.data || resp || {};
                    console.log("🔍 DEBUG - Fallback project item:", resp, "Project:", p);
                    const link = p?.google_meet?.link || p?.meet_link || p?.meeting_link || p?.meetingLink || "";
                    console.log("🔍 DEBUG - Fallback link:", link);
                    if (!link) return null;
                    const pid = p.project_id || p.projectId || ids[idx];
                    return {
                      meet_link: link,
                      project_id: pid,
                      title: p.title || p.name || "Meeting",
                      scheduled_at: p.google_meet?.time || p.updated_at || p.created_at,
                    };
                  })
                  .filter(Boolean);
                console.log("🔍 DEBUG - Final derivedFromProjects:", derivedFromProjects);
                setScheduledMeetings({ loading: false, data: { meetings: derivedFromProjects }, error: "", lastUpdated: new Date() });
              } catch (projErr) {
                console.warn("⚠️ Failed to derive meetings from project details:", projErr?.message || projErr);
                setScheduledMeetings({ loading: false, data: { meetings: derived }, error: "", lastUpdated: new Date() });
              }
            } else {
              console.log("🔍 DEBUG - No IDs to fetch project details for");
              setScheduledMeetings({ loading: false, data: { meetings: derived }, error: "", lastUpdated: new Date() });
            }
          } else {
            console.log("🔍 DEBUG - Using derived directly:", derived);
            setScheduledMeetings({ loading: false, data: { meetings: derived }, error: "", lastUpdated: new Date() });
          }
        } else {
          // Keep empty until investments load
          setScheduledMeetings({ loading: false, data: { meetings: [] }, error: "", lastUpdated: new Date() });
        }
      } catch (e) {
        setScheduledMeetings({ loading: false, data: null, error: e.message || "Failed to load meetings", lastUpdated: null });
      }
    };

    // Meeting join history
    const fetchHistory = async () => {
      try {
        setMeetingHistory((p) => ({ ...p, loading: true, error: "" }));
        const resp = await AuthApiService.getInvestorMeetingHistory();
        setMeetingHistory({
          loading: false,
          data: resp,
          error: "",
          lastUpdated: new Date(),
        });
      } catch (e) {
        setMeetingHistory({ loading: false, data: null, error: e.message || "Failed to load meeting history", lastUpdated: null });
      }
    };

    fetchScheduled();
    fetchHistory();
  }, [activeTab, investments]);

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
    const userData = sessionStorage.getItem("user");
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

  const fetchUserProfile = async () => {
    // ✅ FIX: Get email from logged-in user, not hardcoded
    const userData = sessionStorage.getItem("user");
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
              ? `${process.env.REACT_APP_BACKEND_URL}${profilePicture}`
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

  // Add these functions with your other handler methods

  /**
   * Fetch all transactions by email
   */
  const fetchAllTransactions = async () => {
    setAllTransactionsData((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      console.log("🔄 Fetching all transactions...");

      const userData = sessionStorage.getItem("user");
      const userEmail = userData ? JSON.parse(userData).email : null;

      if (!userEmail) {
        throw new Error("User email not found. Please log in again.");
      }

      const normalizedEndpoint = "/investor/transactions/email";
      let fullUrl = `${AuthApiService.baseURL}${normalizedEndpoint}`;

      // Add query parameters
      const params = new URLSearchParams();
      if (allTransactionsFilters.fromDate) {
        params.append("from_date", allTransactionsFilters.fromDate);
      }
      if (allTransactionsFilters.toDate) {
        params.append("to_date", allTransactionsFilters.toDate);
      }

      if (params.toString()) {
        fullUrl += `?${params.toString()}`;
      }

      const headers = AuthApiService.getAuthHeaders();
      headers["Content-Type"] = "application/json";

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      const responseText = await response.text();
      let responseData;

      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Response is not JSON");
        responseData = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
            `Request failed with status ${response.status}`
        );
      }

      setAllTransactionsData({
        loading: false,
        data: responseData,
        error: "",
      });
    } catch (error) {
      console.error("❌ Failed to fetch all transactions:", error);
      setAllTransactionsData({
        loading: false,
        data: null,
        error: error.message || "Failed to load transactions",
      });
    }
  };

  /**
   * Fetch transactions for a specific project
   */
  const fetchProjectTransactions = async () => {
    if (!projectTransactionsFilters.projectId) {
      setProjectTransactionsData({
        loading: false,
        data: null,
        error: "Please select a project",
      });
      return;
    }

    setProjectTransactionsData((prev) => ({
      ...prev,
      loading: true,
      error: "",
    }));

    try {
      const normalizedEndpoint = "/investor/transactions/project";
      let fullUrl = `${AuthApiService.baseURL}${normalizedEndpoint}`;

      const params = new URLSearchParams();
      params.append("project_id", projectTransactionsFilters.projectId);
      if (projectTransactionsFilters.fromDate) {
        params.append("from_date", projectTransactionsFilters.fromDate);
      }
      if (projectTransactionsFilters.toDate) {
        params.append("to_date", projectTransactionsFilters.toDate);
      }

      fullUrl += `?${params.toString()}`;

      const headers = AuthApiService.getAuthHeaders();
      headers["Content-Type"] = "application/json";

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      const responseText = await response.text();
      let responseData;

      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Response is not JSON");
        responseData = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
            `Request failed with status ${response.status}`
        );
      }

      setProjectTransactionsData({
        loading: false,
        data: responseData,
        error: "",
      });
    } catch (error) {
      console.error("❌ Failed to fetch project transactions:", error);
      setProjectTransactionsData({
        loading: false,
        data: null,
        error: error.message || "Failed to load project transactions",
      });
    }
  };

  // Simplified Feedback Handler
  // Simplified Feedback Handler
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();

    if (!feedbackModal.message.trim()) {
      setFeedbackModal((prev) => ({
        ...prev,
        error: "Please enter your feedback message",
      }));
      return;
    }

    setFeedbackModal((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      const response = await AuthApiService.submitFeedback({
        project_id: feedbackModal.projectId,
        message: feedbackModal.message,
      });

      setFeedbackModal({
        show: false,
        projectId: "",
        message: "",
        loading: false,
        success: true,
        error: "",
      });

      alert(
        "Thank you for your feedback! Your message has been sent to the founder."
      );
    } catch (error) {
      console.error("❌ Feedback submission error:", error);
      setFeedbackModal((prev) => ({
        ...prev,
        loading: false,
        error: error.message || "Failed to submit feedback",
      }));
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

  const handleProfilePhotoUpload = async (file) => {
    // 🔥 ADD THIS DEBUG AT THE START OF THE FUNCTION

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

  const handleJoinMeeting = async (projectId, projectName, meetLink) => {
    setMeetingJoin((prev) => ({ ...prev, loading: true, message: "" }));

    try {
      console.log("🎥 Joining meeting for project:", projectId, projectName);

      // Get user email from localStorage
      const userData = sessionStorage.getItem("user");
      const userEmail = userData ? JSON.parse(userData).email : "";

      if (!userEmail) {
        throw new Error("User email not found. Please log in again.");
      }

      // Payload per API: POST /api/investor/join-meeting { email, joined: true, project_id }
      const meetingData = {
        email: userEmail,
        joined: true,
        project_id: projectId,
        meet_link: meetLink,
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

      // Refresh meeting history after join
      try {
        const hist = await AuthApiService.getInvestorMeetingHistory();
        setMeetingHistory({ loading: false, data: hist, error: "", lastUpdated: new Date() });
      } catch {}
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

      // **NEW: Fetch project status for each project**
      if (response.projects && response.projects.length > 0) {
        const statusPromises = response.projects.map(async (project) => {
          try {
            const status = await AuthApiService.getProjectStatus(
              project.project_id
            );
            return { projectId: project.project_id, status };
          } catch (error) {
            console.error(
              `Error fetching status for ${project.project_id}:`,
              error
            );
            return {
              projectId: project.project_id,
              status: {
                status: false,
                total_amount_raised: 0,
                total_amount_raising: project.total_amount_raising || "0",
              },
            };
          }
        });

        const statusResults = await Promise.all(statusPromises);
        const statusMap = {};
        statusResults.forEach(({ projectId, status }) => {
          statusMap[projectId] = status;
        });
        setProjectStatusMap(statusMap);
      }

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
        setInvestments(formattedInvestments);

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
        console.log(
          "⚠️ No projects found in API response (preserving existing investments list)"
        );
      }
    } catch (error) {
      console.error("❌ Failed to fetch dashboard data:", error);
      setDashboardData({
        loading: false,
        data: null,
        error: error.message,
      });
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
        sessionStorage.removeItem("isLoggedIn");
        sessionStorage.removeItem("user");
        sessionStorage.clear();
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
    { id: "profits", label: "Transaction History", icon: TrendingUp },
    { id: "withdrawal", label: "Withdrawal", icon: CreditCard },
    { id: "meetings", label: "Meetings", icon: Video },
    { id: "kyc", label: "KYC Update", icon: Shield },
    { id: "founder-messages", label: "Founder Messages", icon: Users },
    { id: "eternal-messages", label: "EternalShares Messages", icon: Building },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "settings", label: "Settings", icon: Settings },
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
  // **NEW: Get status from API**
  const projectStatus = projectStatusMap[project.project_id];
  
  // ✅ Use API data FIRST, fallback to project data only if API fails
  const totalRaised = projectStatus?.status === true
    ? parseFloat(projectStatus.total_amount_raised) || 0
    : parseFloat(project.total_amount_raised) || 0;
    
  const totalRaising = projectStatus?.status === true
    ? parseFloat(projectStatus.total_amount_raising) || 0
    : parseFloat(project.total_amount_raising) || 0;
    
  const progress = totalRaising > 0
    ? Math.min(Math.round((totalRaised / totalRaising) * 100), 100)  // ✅ Cap at 100%
    : 0;

                        return (
                          <div
                            key={project.project_id}
                            className="bg-white rounded-xl border-2 border-gray-200 hover:border-yellow-400 transition-all duration-300 overflow-hidden shadow-sm hover:shadow-lg"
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
                              <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                                <div
                                  className="bg-yellow-500 h-2 rounded-full transition-all"
                                  style={{ width: `${progress}%` }}
                                ></div>
                              </div>

                              {/* **NEW: Show API status indicator** */}
                              {projectStatus?.status === true && (
                                <div className="mb-2 text-xs text-green-600 flex items-center gap-1">
                                  <CheckCircle size={12} />
                                  <span>Live data</span>
                                </div>
                              )}

                              {/* Action Buttons */}

                              {/* Action Buttons */}
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    handleGetProjectDetails(project.project_id);
                                    setShowProjectModal(true);
                                  }}
                                  className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors"
                                >
                                  Details
                                </button>
                                <button
                                  onClick={() => {
                                    setFeedbackModal({
                                      show: true,
                                      projectId: project.project_id,
                                      message: "",
                                      loading: false,
                                      success: false,
                                      error: "",
                                    });
                                  }}
                                  className="flex-1 px-3 py-2 bg-yellow-500 text-white rounded-lg text-sm hover:bg-yellow-600 transition-colors flex items-center justify-center gap-1"
                                >
                                  <MessageSquare size={14} />
                                  Feedback
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                {/* Project Details Modal */}
                {showProjectModal &&
                  projectDetails.data &&
                  projectDetails.data.project && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                      <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        {/* Header - Sticky */}
                        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 sm:p-6 flex justify-between items-center z-10 shadow-sm">
                          <div className="flex items-center gap-3 min-w-0">
                            {projectDetails.data.project.logo_path && (
                              <img
                                src={`${process.env.REACT_APP_BACKEND_URL}/api/${projectDetails.data.project.logo_path}`}
                                alt="Logo"
                                className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-white object-cover flex-shrink-0"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <h3 className="text-lg sm:text-xl font-semibold text-gray-800 truncate">
                                {projectDetails.data.project.title ||
                                  "Project Details"}
                              </h3>
                              {projectDetails.data.project.subtitle && (
                                <p className="text-sm text-gray-600 truncate">
                                  {projectDetails.data.project.subtitle}
                                </p>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => setShowProjectModal(false)}
                            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors p-1"
                          >
                            <X size={24} />
                          </button>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto">
                          <div className="p-4 sm:p-6 space-y-6">
                            {/* Project Header Banner */}
                            <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl p-4 sm:p-6 text-white">
                              <div className="space-y-3">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                  <div className="flex-1 min-w-0">
                                    <h2 className="text-xl sm:text-2xl font-bold mb-2 break-words">
                                      {projectDetails.data.project.title}
                                    </h2>
                                    {projectDetails.data.project.subtitle && (
                                      <p className="text-yellow-100 text-base sm:text-lg leading-relaxed">
                                        {projectDetails.data.project.subtitle}
                                      </p>
                                    )}
                                  </div>
                                  <div className="bg-white bg-opacity-20 rounded-lg px-3 py-1 text-sm font-medium whitespace-nowrap self-start">
                                    {projectDetails.data.project
                                      .stage_of_project || "Active"}
                                  </div>
                                </div>

                                {/* Scrollable Description */}
                                {projectDetails.data.project.description && (
                                  <div className="max-h-32 overflow-y-auto">
                                    <p className="text-white/90 text-sm sm:text-base leading-relaxed pr-2">
                                      {projectDetails.data.project.description}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Basic Information Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                                <div className="flex items-center gap-2 mb-3">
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
                                  {projectDetails.data.project
                                    .crowdfunding_share && (
                                    <div className="flex justify-between">
                                      <span className="text-gray-600">
                                        Crowdfunding Share:
                                      </span>
                                      <span className="font-semibold text-gray-800">
                                        {
                                          projectDetails.data.project
                                            .crowdfunding_share
                                        }
                                        %
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                <div className="flex items-center gap-2 mb-3">
                                  <Target className="text-blue-600" size={20} />
                                  <h4 className="font-semibold text-blue-800">
                                    Project Info
                                  </h4>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">
                                      Stage:
                                    </span>
                                    <span className="font-semibold text-gray-800">
                                      {projectDetails.data.project
                                        .stage_of_project || "N/A"}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">
                                      Category:
                                    </span>
                                    <span className="font-semibold text-gray-800">
                                      {projectDetails.data.project.category ||
                                        "N/A"}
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

                            {/* Lists Section - Scrollable if needed */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {/* Advantages */}
                              {projectDetails.data.project.advantages &&
                                projectDetails.data.project.advantages.length >
                                  0 && (
                                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                                    <h5 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                                      <TrendingUp size={16} />
                                      Advantages (
                                      {
                                        projectDetails.data.project.advantages
                                          .length
                                      }
                                      )
                                    </h5>
                                    <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
                                      {projectDetails.data.project.advantages.map(
                                        (advantage, index) => (
                                          <div
                                            key={index}
                                            className="flex items-start text-sm"
                                          >
                                            <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                                            <span className="text-green-700 leading-relaxed">
                                              {advantage}
                                            </span>
                                          </div>
                                        )
                                      )}
                                    </div>
                                  </div>
                                )}

                              {/* Challenges */}
                              {projectDetails.data.project.challenges &&
                                projectDetails.data.project.challenges.length >
                                  0 && (
                                  <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                                    <h5 className="font-semibold text-orange-800 mb-3 flex items-center gap-2">
                                      <Target size={16} />
                                      Challenges (
                                      {
                                        projectDetails.data.project.challenges
                                          .length
                                      }
                                      )
                                    </h5>
                                    <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
                                      {projectDetails.data.project.challenges.map(
                                        (challenge, index) => (
                                          <div
                                            key={index}
                                            className="flex items-start text-sm"
                                          >
                                            <div className="w-2 h-2 bg-orange-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                                            <span className="text-orange-700 leading-relaxed">
                                              {challenge}
                                            </span>
                                          </div>
                                        )
                                      )}
                                    </div>
                                  </div>
                                )}

                              {/* Disadvantages */}
                              {projectDetails.data.project.disadvantages &&
                                projectDetails.data.project.disadvantages
                                  .length > 0 && (
                                  <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                                    <h5 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                                      <X size={16} />
                                      Considerations (
                                      {
                                        projectDetails.data.project
                                          .disadvantages.length
                                      }
                                      )
                                    </h5>
                                    <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
                                      {projectDetails.data.project.disadvantages.map(
                                        (disadvantage, index) => (
                                          <div
                                            key={index}
                                            className="flex items-start text-sm"
                                          >
                                            <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                                            <span className="text-red-700 leading-relaxed">
                                              {disadvantage}
                                            </span>
                                          </div>
                                        )
                                      )}
                                    </div>
                                  </div>
                                )}
                            </div>

                            {/* Fund Breakdown */}
                            {projectDetails.data.project.fund_breakdown &&
                              projectDetails.data.project.fund_breakdown
                                .length > 0 && (
                                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                    <PieChart
                                      size={18}
                                      className="text-green-600"
                                    />
                                    Fund Breakdown
                                  </h4>
                                  <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                    {projectDetails.data.project.fund_breakdown.map(
                                      (stage, index) => (
                                        <div
                                          key={index}
                                          className="bg-white rounded p-3 border border-gray-200 hover:shadow-sm transition-shadow"
                                        >
                                          <div className="flex justify-between items-center mb-2">
                                            <span className="font-medium text-gray-700 text-sm">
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
                            {(projectDetails.data.project.facebook_profile ||
                              projectDetails.data.project.instagram_profile ||
                              projectDetails.data.project.linkedin_profile ||
                              projectDetails.data.project.company_website) && (
                              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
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
                                      className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors flex items-center gap-1"
                                    >
                                      <span>Facebook</span>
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
                                      className="px-3 py-2 bg-pink-600 text-white rounded-lg text-sm hover:bg-pink-700 transition-colors flex items-center gap-1"
                                    >
                                      <span>Instagram</span>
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
                                      className="px-3 py-2 bg-blue-700 text-white rounded-lg text-sm hover:bg-blue-800 transition-colors flex items-center gap-1"
                                    >
                                      <span>LinkedIn</span>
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
                                      <span>Website</span>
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
                                <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-gray-200">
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
                          </div>
                        </div>

                        {/* Footer - Sticky */}
                        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4">
                          <button
                            onClick={() => setShowProjectModal(false)}
                            className="w-full px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
              </div>
            )}
            {/* Feedback Modal */}
            {/* Feedback Modal */}
            {feedbackModal.show && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold text-gray-800">
                      Send Feedback
                    </h3>
                    <button
                      onClick={() =>
                        setFeedbackModal({
                          show: false,
                          projectId: "",
                          message: "",
                          loading: false,
                          success: false,
                          error: "",
                        })
                      }
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Show which project this feedback is for */}
                  <div className="mb-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="text-sm text-gray-600">
                      Sending feedback for:
                    </p>
                    <p className="font-semibold text-gray-800">
                      {dashboardData.data?.projects?.find(
                        (p) => p.project_id === feedbackModal.projectId
                      )?.project_name ||
                        `Project ${feedbackModal.projectId.substring(0, 8)}`}
                    </p>
                  </div>

                  <form onSubmit={handleFeedbackSubmit}>
                    {/* Feedback Message */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Your Feedback *
                      </label>
                      <textarea
                        value={feedbackModal.message}
                        onChange={(e) =>
                          setFeedbackModal((prev) => ({
                            ...prev,
                            message: e.target.value,
                          }))
                        }
                        rows={6}
                        className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 resize-none"
                        placeholder="Share your thoughts, questions, or concerns about this project..."
                        required
                        disabled={feedbackModal.loading}
                        autoFocus
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Your message will be sent directly to the project
                        founder
                      </p>
                    </div>

                    {/* Error Message */}
                    {feedbackModal.error && (
                      <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg border border-red-200">
                        <p className="text-sm">{feedbackModal.error}</p>
                      </div>
                    )}

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={feedbackModal.loading}
                      className="w-full px-4 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {feedbackModal.loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Sending...
                        </>
                      ) : (
                        <>
                          <MessageSquare size={16} className="mr-2" />
                          Send Feedback
                        </>
                      )}
                    </button>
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

            {/* Portfolio Section */}
            {/* Portfolio Section */}
            {activeTab === "portfolio" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Investment Portfolio
                  </h2>

                  {investmentsData.loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading portfolio...</p>
                    </div>
                  ) : investments.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
                      <PieChart
                        size={40}
                        className="mx-auto mb-3 text-gray-300"
                      />
                      <p className="text-gray-600">
                        No investments in your portfolio
                      </p>
                    </div>
                  ) : (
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
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {investmentsData.data?.investments?.map(
                            (investment) => {
                              const totalAmount =
                                investment.initial_amount +
                                investment.additional_investments.reduce(
                                  (sum, add) => sum + add.amount,
                                  0
                                );

                              const project =
                                dashboardData.data?.projects?.find(
                                  (p) => p.project_id === investment.project_id
                                );

                              const projectName =
                                project?.project_name ||
                                `Project ${investment.project_id.substring(
                                  0,
                                  8
                                )}`;

                              return (
                                <tr
                                  key={investment.project_id}
                                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                                >
                                  <td className="p-4 font-semibold text-gray-800">
                                    {projectName}
                                  </td>
                                  <td className="p-4 text-gray-700">
                                    {totalAmount.toLocaleString()}
                                  </td>
                                  <td className="p-4 text-gray-700">
                                    {investment.total_share.toFixed(2)}%
                                  </td>
                                  <td className="p-4">
                                    <div className="flex space-x-2">
                                      <button
                                        onClick={() =>
                                          handleGetProjectDetails(
                                            investment.project_id
                                          )
                                        }
                                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 transition-colors"
                                      >
                                        Details
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            }
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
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
              <div className="lg:text-3xl font-semibold md:text-2xl text-xl   space-y-6 animate-fade-in flex items-center justify-center">
                Coming soon...
              </div>
            )}

            {/* Profits Section */}

            {activeTab === "profits" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 text-gray-800">
                    Transaction History
                  </h2>

                  {/* Tab Selection */}
                  <div className="mb-6 border-b border-gray-200">
                    <div className="flex space-x-4">
                      <button
                        onClick={() => setTransactionView("all")}
                        className={`pb-3 px-4 font-medium transition-colors ${
                          transactionView === "all"
                            ? "border-b-2 border-yellow-500 text-yellow-600"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        All Transactions
                      </button>
                      <button
                        onClick={() => setTransactionView("by-project")}
                        className={`pb-3 px-4 font-medium transition-colors ${
                          transactionView === "by-project"
                            ? "border-b-2 border-yellow-500 text-yellow-600"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        By Project
                      </button>
                    </div>
                  </div>

                  {/* All Transactions View */}
                  {transactionView === "all" && (
                    <div className="space-y-4">
                      {/* Date Filters */}
                      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <h3 className="font-semibold text-gray-700 mb-3">
                          Filter by Date
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">
                              From Date
                            </label>
                            <input
                              type="date"
                              value={allTransactionsFilters.fromDate}
                              onChange={(e) =>
                                setAllTransactionsFilters((prev) => ({
                                  ...prev,
                                  fromDate: e.target.value,
                                }))
                              }
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">
                              To Date
                            </label>
                            <input
                              type="date"
                              value={allTransactionsFilters.toDate}
                              onChange={(e) =>
                                setAllTransactionsFilters((prev) => ({
                                  ...prev,
                                  toDate: e.target.value,
                                }))
                              }
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                          </div>
                          <div className="flex items-end">
                            <button
                              onClick={fetchAllTransactions}
                              disabled={allTransactionsData.loading}
                              className="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                              {allTransactionsData.loading ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                  Loading...
                                </>
                              ) : (
                                "Apply Filter"
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Transactions Table */}
                      <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                        {allTransactionsData.loading ? (
                          <div className="text-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                            <p className="text-gray-600">
                              Loading transactions...
                            </p>
                          </div>
                        ) : allTransactionsData.error ? (
                          <div className="text-center py-8 text-red-600">
                            <p>{allTransactionsData.error}</p>
                            <button
                              onClick={fetchAllTransactions}
                              className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                            >
                              Retry
                            </button>
                          </div>
                        ) : (
                          (() => {
                            // Process all transactions from API response
                            const allTransactions = [];

                            // Add initial and additional investments
                            if (allTransactionsData.data?.investments) {
                              allTransactionsData.data.investments.forEach(
                                (investment) => {
                                  // Get project name
                                  const project =
                                    dashboardData.data?.projects?.find(
                                      (p) =>
                                        p.project_id === investment.project_id
                                    );
                                  const projectName =
                                    project?.project_name ||
                                    `Project ${investment.project_id.substring(
                                      0,
                                      8
                                    )}`;

                                  // Add initial investment
                                  allTransactions.push({
                                    id: `initial-${investment.project_id}`,
                                    date: investment.initial_date,
                                    type: "Initial Investment",
                                    amount: -investment.initial_amount, // Negative for outgoing
                                    project_id: investment.project_id,
                                    project_name: projectName,
                                  });

                                  // Add additional investments
                                  investment.additional_investments.forEach(
                                    (additional, index) => {
                                      allTransactions.push({
                                        id: `additional-${investment.project_id}-${index}`,
                                        date: additional.date,
                                        type: "Additional Investment",
                                        amount: -additional.amount, // Negative for outgoing
                                        project_id: investment.project_id,
                                        project_name: projectName,
                                      });
                                    }
                                  );
                                }
                              );
                            }

                            // Add profit withdrawals
                            if (allTransactionsData.data?.transactions) {
                              allTransactionsData.data.transactions.forEach(
                                (transaction) => {
                                  allTransactions.push({
                                    id: transaction.id,
                                    date: transaction.date,
                                    type: transaction.type,
                                    amount: transaction.amount, // Positive for incoming
                                    project_id: transaction.project_id,
                                    project_name: transaction.project_name,
                                  });
                                }
                              );
                            }

                            // Sort by date (most recent first)
                            allTransactions.sort(
                              (a, b) => new Date(b.date) - new Date(a.date)
                            );

                            return allTransactions.length === 0 ? (
                              <div className="text-center py-8 text-gray-500">
                                <FileText
                                  size={40}
                                  className="mx-auto mb-2 text-gray-300"
                                />
                                <p>
                                  No transactions found, Once you fill and apply
                                  filter transaction will show
                                </p>
                              </div>
                            ) : (
                              <>
                                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                                  <table className="w-full">
                                    <thead className="sticky top-0 bg-gray-100 border-b border-gray-200">
                                      <tr>
                                        <th className="text-left p-4 text-gray-600 font-semibold text-sm">
                                          Date
                                        </th>
                                        <th className="text-left p-4 text-gray-600 font-semibold text-sm">
                                          Type
                                        </th>
                                        <th className="text-left p-4 text-gray-600 font-semibold text-sm">
                                          Amount (AED)
                                        </th>
                                        <th className="text-left p-4 text-gray-600 font-semibold text-sm">
                                          Project
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {allTransactions.map((transaction) => (
                                        <tr
                                          key={transaction.id}
                                          className="border-b border-gray-100 hover:bg-white transition-colors"
                                        >
                                          <td className="p-4 text-gray-700 text-sm">
                                            {new Date(
                                              transaction.date
                                            ).toLocaleDateString("en-GB", {
                                              year: "numeric",
                                              month: "short",
                                              day: "numeric",
                                            })}
                                          </td>
                                          <td className="p-4 text-sm">
                                            <span
                                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                transaction.type ===
                                                "Profit Withdrawal"
                                                  ? "bg-green-100 text-green-700"
                                                  : transaction.type ===
                                                    "Initial Investment"
                                                  ? "bg-blue-100 text-blue-700"
                                                  : "bg-purple-100 text-purple-700"
                                              }`}
                                            >
                                              {transaction.type}
                                            </span>
                                          </td>
                                          <td
                                            className={`p-4 font-semibold text-sm ${
                                              transaction.amount >= 0
                                                ? "text-green-600"
                                                : "text-red-600"
                                            }`}
                                          >
                                            {transaction.amount >= 0 ? "+" : ""}
                                            {Math.abs(
                                              transaction.amount
                                            ).toLocaleString()}
                                          </td>
                                          <td className="p-4 text-gray-700 text-sm">
                                            {transaction.project_name || "N/A"}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                {/* Summary Stats */}
                                <div className="bg-white border-t border-gray-200 p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div className="text-center">
                                    <div className="text-sm text-gray-600">
                                      Total Transactions
                                    </div>
                                    <div className="text-lg font-bold text-gray-800">
                                      {allTransactions.length}
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-sm text-gray-600">
                                      Total Invested
                                    </div>
                                    <div className="text-lg font-bold text-red-600">
                                      AED{" "}
                                      {Math.abs(
                                        allTransactions
                                          .filter((t) => t.amount < 0)
                                          .reduce((sum, t) => sum + t.amount, 0)
                                      ).toLocaleString()}
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-sm text-gray-600">
                                      Total Withdrawn
                                    </div>
                                    <div className="text-lg font-bold text-green-600">
                                      AED{" "}
                                      {allTransactions
                                        .filter((t) => t.amount >= 0)
                                        .reduce((sum, t) => sum + t.amount, 0)
                                        .toLocaleString()}
                                    </div>
                                  </div>
                                </div>
                              </>
                            );
                          })()
                        )}
                      </div>
                    </div>
                  )}

                  {/* By Project View */}
                  {transactionView === "by-project" && (
                    <div className="space-y-4">
                      {/* Project & Date Filters */}
                      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <h3 className="font-semibold text-gray-700 mb-3">
                          Filter by Project & Date
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">
                              Select Project
                            </label>
                            <select
                              value={projectTransactionsFilters.projectId}
                              onChange={(e) =>
                                setProjectTransactionsFilters((prev) => ({
                                  ...prev,
                                  projectId: e.target.value,
                                }))
                              }
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            >
                              <option value="">Choose a project...</option>
                              {investmentsData.data?.investments?.map((inv) => {
                                const project =
                                  dashboardData.data?.projects?.find(
                                    (p) => p.project_id === inv.project_id
                                  );
                                return (
                                  <option
                                    key={inv.project_id}
                                    value={inv.project_id}
                                  >
                                    {project?.project_name ||
                                      `Project ${inv.project_id.substring(
                                        0,
                                        8
                                      )}`}
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">
                              From Date
                            </label>
                            <input
                              type="date"
                              value={projectTransactionsFilters.fromDate}
                              onChange={(e) =>
                                setProjectTransactionsFilters((prev) => ({
                                  ...prev,
                                  fromDate: e.target.value,
                                }))
                              }
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-600 mb-1">
                              To Date
                            </label>
                            <input
                              type="date"
                              value={projectTransactionsFilters.toDate}
                              onChange={(e) =>
                                setProjectTransactionsFilters((prev) => ({
                                  ...prev,
                                  toDate: e.target.value,
                                }))
                              }
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                          </div>
                          <div className="flex items-end">
                            <button
                              onClick={fetchProjectTransactions}
                              disabled={
                                projectTransactionsData.loading ||
                                !projectTransactionsFilters.projectId
                              }
                              className="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                              {projectTransactionsData.loading ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                  Loading...
                                </>
                              ) : (
                                "Apply Filter"
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Project Transactions Table */}
                      <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                        {projectTransactionsData.loading ? (
                          <div className="text-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                            <p className="text-gray-600">
                              Loading project transactions...
                            </p>
                          </div>
                        ) : projectTransactionsData.error ? (
                          <div className="text-center py-8 text-red-600">
                            <p>{projectTransactionsData.error}</p>
                            <button
                              onClick={fetchProjectTransactions}
                              className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                            >
                              Retry
                            </button>
                          </div>
                        ) : !projectTransactionsFilters.projectId ? (
                          <div className="text-center py-8 text-gray-500">
                            <Target
                              size={40}
                              className="mx-auto mb-2 text-gray-300"
                            />
                            <p>Please select a project to view transactions</p>
                          </div>
                        ) : (
                          (() => {
                            // Process project-specific transactions
                            const projectTransactions = [];

                            // Find the selected investment
                            const selectedInvestment =
                              investmentsData.data?.investments?.find(
                                (inv) =>
                                  inv.project_id ===
                                  projectTransactionsFilters.projectId
                              );

                            if (selectedInvestment) {
                              const project =
                                dashboardData.data?.projects?.find(
                                  (p) =>
                                    p.project_id ===
                                    selectedInvestment.project_id
                                );
                              const projectName =
                                project?.project_name ||
                                `Project ${selectedInvestment.project_id.substring(
                                  0,
                                  8
                                )}`;

                              // Add initial investment
                              projectTransactions.push({
                                id: `initial-${selectedInvestment.project_id}`,
                                date: selectedInvestment.initial_date,
                                type: "Initial Investment",
                                amount: -selectedInvestment.initial_amount,
                                project_name: projectName,
                              });

                              // Add additional investments
                              selectedInvestment.additional_investments.forEach(
                                (additional, index) => {
                                  projectTransactions.push({
                                    id: `additional-${selectedInvestment.project_id}-${index}`,
                                    date: additional.date,
                                    type: "Additional Investment",
                                    amount: -additional.amount,
                                    project_name: projectName,
                                  });
                                }
                              );
                            }

                            // Add profit withdrawals for this project
                            if (projectTransactionsData.data?.transactions) {
                              projectTransactionsData.data.transactions.forEach(
                                (transaction) => {
                                  projectTransactions.push({
                                    id: transaction.id,
                                    date: transaction.date,
                                    type: transaction.type,
                                    amount: transaction.amount,
                                    project_name: transaction.project_name,
                                  });
                                }
                              );
                            }

                            // Sort by date (most recent first)
                            projectTransactions.sort(
                              (a, b) => new Date(b.date) - new Date(a.date)
                            );

                            return projectTransactions.length === 0 ? (
                              <div className="text-center py-8 text-gray-500">
                                <FileText
                                  size={40}
                                  className="mx-auto mb-2 text-gray-500"
                                />
                                <p>No transactions found for this project</p>
                              </div>
                            ) : (
                              <>
                                {/* Project Header */}
                                <div className="bg-gradient-to-r from-slate-100 to-slate-200 p-4 text-black">
                                  <h3 className="text-lg font-semibold">
                                    {projectTransactions[0]?.project_name}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    Transaction History
                                  </p>
                                </div>

                                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                                  <table className="w-full">
                                    <thead className="sticky top-0 bg-gray-100 border-b border-gray-200">
                                      <tr>
                                        <th className="text-left p-4 text-gray-600 font-semibold text-sm">
                                          Date
                                        </th>
                                        <th className="text-left p-4 text-gray-600 font-semibold text-sm">
                                          Type
                                        </th>
                                        <th className="text-left p-4 text-gray-600 font-semibold text-sm">
                                          Amount (AED)
                                        </th>
                                        <th className="text-left p-4 text-gray-600 font-semibold text-sm">
                                          Status
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {projectTransactions.map(
                                        (transaction) => (
                                          <tr
                                            key={transaction.id}
                                            className="border-b border-gray-100 hover:bg-white transition-colors"
                                          >
                                            <td className="p-4 text-gray-700 text-sm">
                                              {new Date(
                                                transaction.date
                                              ).toLocaleDateString("en-GB", {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                              })}
                                            </td>
                                            <td className="p-4 text-sm">
                                              <span
                                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                  transaction.type ===
                                                  "Profit Withdrawal"
                                                    ? "bg-green-100 text-green-700"
                                                    : transaction.type ===
                                                      "Initial Investment"
                                                    ? "bg-blue-100 text-blue-700"
                                                    : "bg-purple-100 text-purple-700"
                                                }`}
                                              >
                                                {transaction.type}
                                              </span>
                                            </td>
                                            <td
                                              className={`p-4 font-semibold text-sm ${
                                                transaction.amount >= 0
                                                  ? "text-green-600"
                                                  : "text-red-600"
                                              }`}
                                            >
                                              {transaction.amount >= 0
                                                ? "+"
                                                : ""}
                                              {Math.abs(
                                                transaction.amount
                                              ).toLocaleString()}
                                            </td>
                                            <td className="p-4 text-sm">
                                              <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                                Completed
                                              </span>
                                            </td>
                                          </tr>
                                        )
                                      )}
                                    </tbody>
                                  </table>
                                </div>

                                {/* Project Summary */}
                                <div className="bg-white border-t border-gray-200 p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div className="text-center">
                                    <div className="text-sm text-gray-600">
                                      Transactions
                                    </div>
                                    <div className="text-lg font-bold text-gray-800">
                                      {projectTransactions.length}
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-sm text-gray-600">
                                      Total Invested
                                    </div>
                                    <div className="text-lg font-bold text-red-600">
                                      AED{" "}
                                      {Math.abs(
                                        projectTransactions
                                          .filter((t) => t.amount < 0)
                                          .reduce((sum, t) => sum + t.amount, 0)
                                      ).toLocaleString()}
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-sm text-gray-600">
                                      Total Withdrawn
                                    </div>
                                    <div className="text-lg font-bold text-green-600">
                                      AED{" "}
                                      {projectTransactions
                                        .filter((t) => t.amount >= 0)
                                        .reduce((sum, t) => sum + t.amount, 0)
                                        .toLocaleString()}
                                    </div>
                                  </div>
                                </div>
                              </>
                            );
                          })()
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Withdrawal Section */}

            {/* Withdrawal Section */}
            {activeTab === "withdrawal" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 mt-4 text-gray-800">
                    Fund Withdrawal
                  </h2>

                  {/* Withdrawal Component */}
                  <Withdrawal />

                  {/* Additional Withdrawal Information */}
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="text-lg font-semibold text-blue-800 mb-2">
                      💡 Withdrawal Information
                    </h3>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>
                        • Withdrawals are processed within 3-5 business days
                      </li>
                      <li>• Minimum withdrawal amount: AED 100</li>
                      <li>• Bank transfer fees may apply</li>
                      <li>
                        • Ensure your KYC is verified for faster processing
                      </li>
                    </ul>
                  </div>

                  {/* Quick Stats for Withdrawal */}
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <div className="text-green-800 font-semibold">
                        Available Balance
                      </div>
                      <div className="text-2xl font-bold text-green-600">
                        AED{" "}
                        {investments
                          .reduce((sum, inv) => sum + (inv.netProfit || 0), 0)
                          .toLocaleString()}
                      </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <div className="text-blue-800 font-semibold">
                        Pending Withdrawals
                      </div>
                      <div className="text-2xl font-bold text-blue-600">
                        AED 0
                      </div>
                    </div>

                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <div className="text-yellow-800 font-semibold">
                        Last Withdrawal
                      </div>
                      <div className="text-lg font-bold text-yellow-600">-</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Withdrawal */}

            {/* Meetings Section */}
            {activeTab === "meetings" && (
              <div className="space-y-6 animate-fade-in">
                {/* Scheduled meetings */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-2 mt-4 text-gray-800">
                    Scheduled Meetings
                  </h2>
                  <p className="text-sm text-gray-500 mb-6">
                    Upcoming Google Meet links shared by founders
                  </p>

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

                  {scheduledMeetings.loading ? (
                    <div className="text-sm text-gray-500">Loading meetings...</div>
                  ) : (
                    <div className="space-y-4">
                      {(Array.isArray((scheduledMeetings.data && (scheduledMeetings.data.meetings || scheduledMeetings.data.history || scheduledMeetings.data.data)))
                        ? (scheduledMeetings.data.meetings || scheduledMeetings.data.history || scheduledMeetings.data.data)
                        : [])
                        .map((m, idx) => {
                          const link = m.meet_link || m.link || m.meeting_link || m.url;
                          const pid = m.project_id || m.projectId || m.id;
                          const title = m.title || m.topic || `Project ${pid?.substring?.(0,8) || ''}`;
                          const when = m.scheduled_at || m.when || m.created_at || m.updated_at;
                          if (!link) return null;
                          return (
                            <div key={`${pid || idx}`} className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
                              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3 gap-2">
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-base text-gray-800 truncate">{title}</h3>
                                  {pid && (
                                    <p className="text-xs text-gray-500">Project ID: {pid}</p>
                                  )}
                                  {when && (
                                    <p className="text-xs text-gray-500">When: {new Date(when).toLocaleString()}</p>
                                  )}
                                </div>
                                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium whitespace-nowrap self-start">Upcoming</span>
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <a
                                  href={link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => handleJoinMeeting(pid, title, link)}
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
                              </div>
                            </div>
                          );
                        })}

                      {!(Array.isArray(scheduledMeetings.data?.meetings) || Array.isArray(scheduledMeetings.data?.history) || Array.isArray(scheduledMeetings.data?.data)) && (
                        <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                          <Video size={40} className="mx-auto mb-3 text-gray-300" />
                          <p className="text-gray-600">No scheduled meetings</p>
                          <p className="text-sm text-gray-500 mt-1">Meetings will appear here when scheduled</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Meeting history */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-2 text-gray-800">Meeting History</h2>
                  <p className="text-sm text-gray-500 mb-4">Your Google Meet attendance</p>
                  {meetingHistory.loading ? (
                    <div className="text-sm text-gray-500">Loading history...</div>
                  ) : (
                    <div className="space-y-3">
                      {(Array.isArray(meetingHistory.data?.history)
                        ? meetingHistory.data.history
                        : Array.isArray(meetingHistory.data?.data)
                        ? meetingHistory.data.data
                        : Array.isArray(meetingHistory.data?.meetings)
                        ? meetingHistory.data.meetings
                        : [])
                        .map((h, idx) => (
                          <div key={idx} className="flex items-center justify-between border border-gray-200 rounded-lg p-3">
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-gray-800 truncate">Project: {h.project_id || h.projectId || '-'}</div>
                              <div className="text-xs text-gray-500">Joined at: {h.joined_at ? new Date(h.joined_at).toLocaleString() : (h.created_at ? new Date(h.created_at).toLocaleString() : '-')}</div>
                              <div className="text-xs text-gray-500">Email: {h.email || '-'}</div>
                            </div>
                            <span className={`px-2 py-1 text-xs rounded-full font-medium ${h.joined ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                              {h.joined ? 'Attended' : 'Missed'}
                            </span>
                          </div>
                        ))}

                      {!(
                        (Array.isArray(meetingHistory.data?.history) && meetingHistory.data.history.length) ||
                        (Array.isArray(meetingHistory.data?.data) && meetingHistory.data.data.length) ||
                        (Array.isArray(meetingHistory.data?.meetings) && meetingHistory.data.meetings.length)
                      ) && (
                        <div className="text-center py-6 text-sm text-gray-500">No meeting history yet.</div>
                      )}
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

                    {kycStatus.success ? (
                      kycStatus.message && (
                        <div
                          className={`p-3 rounded-lg mb-4 ${
                            kycStatus.success
                              ? "bg-green-50 text-green-700 border border-green-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                        >
                          {kycStatus.message}
                        </div>
                      )
                    ) : (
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
                                type="date"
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
                                  type="date"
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
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Contact Us Section */}

            {/* Founder Messages Section */}
            {activeTab === "founder-messages" && (
              <div className="lg:text-3xl font-semibold md:text-2xl text-xl   space-y-6 animate-fade-in flex items-center justify-center">
                Coming soon...
              </div>
            )}

            {/* EternalShares Messages Section */}
            {activeTab === "eternal-messages" && (
              <div className="lg:text-3xl font-semibold md:text-2xl text-xl   space-y-6 animate-fade-in flex items-center justify-center">
                Coming soon...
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
                  ) : !dashboardData.data?.projects ||
                    dashboardData.data.projects.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
                      <PieChart
                        size={40}
                        className="mx-auto mb-3 text-gray-300"
                      />
                      <p className="text-gray-600">
                        No projects available for investment
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {dashboardData.data.projects.map((project, index) => {
  const existingInvestment = investmentsData.data?.investments?.find(
    (inv) => inv.project_id === project.project_id
  );

  // **NEW: Get status from API**
  const projectStatus = projectStatusMap[project.project_id];
  
  // ✅ Use API data FIRST
  const totalRaised = projectStatus?.status === true
    ? parseFloat(projectStatus.total_amount_raised) || 0
    : parseFloat(project.total_amount_raised) || 0;
    
  const totalRaising = projectStatus?.status === true
    ? parseFloat(projectStatus.total_amount_raising) || 0
    : parseFloat(project.total_amount_raising) || 0;
    
  const progress = totalRaising > 0 
    ? Math.min(Math.round((totalRaised / totalRaising) * 100), 100)  // ✅ Cap at 100%
    : 0;

                        return (
                          <div
                            key={project.project_id || index}
                            className="bg-white rounded-xl border-2 border-gray-200 hover:border-blue-400 transition-all duration-300 overflow-hidden shadow-sm hover:shadow-lg"
                          >
                            {/* Project Header */}
                            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 border-b border-blue-200">
                              <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center overflow-hidden border-2 border-blue-300 mx-auto mb-3">
                                {project.project_logo ? (
                                  <img
                                    src={`${process.env.REACT_APP_BACKEND_URL}/api/${project.project_logo}`}
                                    alt="Project"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-16 h-16 bg-blue-500 rounded-xl flex items-center justify-center">
                                    <span className="text-white text-lg font-bold">
                                      {(
                                        project.project_name ||
                                        project.project_id
                                      )
                                        .substring(0, 2)
                                        .toUpperCase()}
                                    </span>
                                  </div>
                                )}
                              </div>
                              <h3 className="text-lg font-bold text-center text-gray-800 mb-1">
                                {project.project_name ||
                                  `Project ${project.project_id.substring(
                                    0,
                                    8
                                  )}`}
                              </h3>
                              <p className="text-sm text-center text-blue-600">
                                Target: AED {totalRaising.toLocaleString()}
                              </p>
                            </div>

                            {/* Project Stats */}
                            <div className="p-4 bg-gray-50 border-b border-gray-200">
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
                                  className="bg-blue-500 h-2 rounded-full transition-all"
                                  style={{ width: `${progress}%` }}
                                ></div>
                              </div>

                              {/* **NEW: Show API status indicator** */}
                              {projectStatus?.status === true && (
                                <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                                  <CheckCircle size={12} />
                                  <span>Live data</span>
                                </div>
                              )}
                            </div>

                            {/* Existing Investment (if any) */}
                            {existingInvestment && (
                              <div className="p-4 bg-blue-50 border-b border-blue-200">
                                <div className="text-sm font-semibold text-blue-800 mb-3">
                                  Your Current Investment
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                  <div className="bg-white rounded-lg p-2 text-center border border-blue-200">
                                    <div className="text-xs text-blue-600">
                                      Total
                                    </div>
                                    <div className="text-sm font-bold text-blue-900">
                                      AED{" "}
                                      {(
                                        existingInvestment.initial_amount +
                                        existingInvestment.additional_investments.reduce(
                                          (sum, add) => sum + add.amount,
                                          0
                                        )
                                      ).toLocaleString()}
                                    </div>
                                  </div>
                                  <div className="bg-white rounded-lg p-2 text-center border border-blue-200">
                                    <div className="text-xs text-blue-600">
                                      Share
                                    </div>
                                    <div className="text-sm font-bold text-blue-900">
                                      {existingInvestment.total_share.toFixed(
                                        2
                                      )}
                                      %
                                    </div>
                                  </div>
                                </div>
                                <button
                                  onClick={() =>
                                    setHistoryModal({
                                      show: true,
                                      data: [
                                        {
                                          amount:
                                            existingInvestment.initial_amount,
                                          date: existingInvestment.initial_date,
                                          type: "Initial",
                                        },
                                        ...existingInvestment.additional_investments.map(
                                          (add) => ({
                                            amount: add.amount,
                                            date: add.date,
                                            type: "Additional",
                                          })
                                        ),
                                      ],
                                      projectName:
                                        project.project_name ||
                                        "Investment History",
                                    })
                                  }
                                  className="text-sm text-blue-700 font-medium hover:underline mt-2"
                                >
                                  View Investment History
                                </button>
                              </div>
                            )}

                            {/* Make/Add Investment */}
                            <div className="p-4 bg-gray-50">
                              <div className="text-sm font-semibold text-gray-700 mb-2">
                                {existingInvestment
                                  ? "Add More to Investment"
                                  : "Make Initial Investment"}
                              </div>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  placeholder="Amount (AED)"
                                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  min="1"
                                  id={`investment-${project.project_id}`}
                                />
                                <button
                                  onClick={() => {
                                    const amount = document.getElementById(
                                      `investment-${project.project_id}`
                                    ).value;
                                    if (amount && parseFloat(amount) > 0) {
                                      setPaymentModal({
                                        show: true,
                                        projectId: project.project_id,
                                        amount: amount,
                                        projectName:
                                          project.project_name ||
                                          project.project_id,
                                        type: existingInvestment
                                          ? "additional"
                                          : "initial",
                                      });
                                    } else {
                                      alert("Please enter a valid amount");
                                    }
                                  }}
                                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                >
                                  {existingInvestment ? "Add" : "Invest"}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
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
