//Dashboard.js

import React, { useState, useEffect, useMemo } from "react";
import { CheckCircle, Globe, RefreshCw, Info } from "lucide-react";
import InvestorMessagesChat from "../components/InvestorChat";
import InvestorToPlatformChat from "../components/InvestorPlatformChat";


import {
  User,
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
  AlertTriangle,
  Shield,
  MessageSquare,
  Users,
  Clock,
  BarChart3,
  Key,
  ChevronRight,
  Image as ImageIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import AuthApiService from "../api/AuthApiService";
// Add this with your other imports
import StripePaymentWrapper from "../components/StripePayment";
import QuickStats from "./QuickStats";
import Withdrawal from "./Withdrawal";
import AedIcon from "../components/AedIcon";
import logo from "../assets/logo.png";
import Projects from "./Projects";

const InvestorDashboard = () => {
  // Helper function to construct full file URLs
  const getFileUrl = (filePath) => {
    if (!filePath) return null;

    // If already a full URL, return as-is
    if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
      return filePath;
    }

    // Normalize the incoming path
    let path = filePath.startsWith("/") ? filePath : `/${filePath}`;

    // Heuristics: many file paths need the /api prefix to be reachable
    const looksLikeStaticFile =
      /\.(pdf|jpe?g|png|webp|gif|svg|docx?|xlsx?|csv)$/i.test(path);
    const startsInCommonDirs =
      /^(\/uploads|\/storage|\/documents|\/files|\/media|\/kyc|\/aml)\b/i.test(
        path
      );
    const missingApiPrefix = !path.startsWith("/api/");

    if ((looksLikeStaticFile || startsInCommonDirs) && missingApiPrefix) {
      path = `/api${path}`;
    }
    // In development, return relative path so CRA proxy handles CORS
    const isDev = process.env.NODE_ENV !== "production";
    if (isDev) {
      console.log("🔗 Constructed file URL (dev relative):", {
        filePath,
        path,
      });
      return path; // goes through CRA proxy defined in package.json
    }

    // In production, include backend base URL
    const backendBase = process.env.REACT_APP_BACKEND_URL || "";
    const baseUrl = backendBase.endsWith("/")
      ? backendBase.slice(0, -1)
      : backendBase;
    const fullUrl = `${baseUrl}${path}`;
    console.log("🔗 Constructed file URL (prod absolute):", {
      filePath,
      backendBase,
      fullUrl,
    });
    return fullUrl;
  };

  

  // Fetch withdrawn profit per project
  const loadWithdrawnProfits = async (invList) => {
    const list = invList || investments;
    if (!list || list.length === 0) return;
    setLoadingWithdrawnProfits(true);
    try {
      const email = (JSON.parse(sessionStorage.getItem('user') || '{}')?.email) || investor?.email;
      const results = await Promise.allSettled(
        list.map((inv) => AuthApiService.getWithdrawnProfit(email, inv.projectId || inv.project_id))
      );
      const map = {};
      results.forEach((r, idx) => {
        const pid = list[idx].projectId || list[idx].project_id;
        if (r.status === 'fulfilled') {
          const val = typeof r.value.total_profit_withdrawn === 'number' ? r.value.total_profit_withdrawn : 0;
          map[pid] = val;
        } else {
          map[pid] = 0;
        }
      });
      setWithdrawnProfits(map);
    } finally {
      setLoadingWithdrawnProfits(false);
    }
  };

  // Fetch total profit across all projects
  const fetchTotalProfit = async () => {
    try {
      setTotalProfitLoading(true);
      const email = (JSON.parse(sessionStorage.getItem('user') || '{}')?.email) || investor?.email;
      if (!email) return;
      const res = await AuthApiService.getTotalProfit(email);
      const val = typeof res.total_profit_all_projects === 'number'
        ? res.total_profit_all_projects
        : (typeof res.total_profit === 'number' ? res.total_profit : 0);
      setTotalProfit(val);
    } catch (e) {
      console.warn('Failed to fetch total profit', e);
    } finally {
      setTotalProfitLoading(false);
    }
  };

  // Fetch profit for each invested project
  const loadProjectProfits = async (invList) => {
    const list = invList || investments;
    if (!list || list.length === 0) return;
    setLoadingProjectProfits(true);
    try {
      const email = (JSON.parse(sessionStorage.getItem('user') || '{}')?.email) || investor?.email;
      const results = await Promise.allSettled(
        list.map((inv) => AuthApiService.getProjectProfit(email, inv.projectId || inv.project_id))
      );
      const map = {};
      results.forEach((r, idx) => {
        const pid = list[idx].projectId || list[idx].project_id;
        if (r.status === 'fulfilled') {
          const val = typeof r.value.total_profit_earned === 'number' ? r.value.total_profit_earned : 0;
          map[pid] = val;
        } else {
          map[pid] = 0;
        }
      });
      setProjectProfits(map);
    } finally {
      setLoadingProjectProfits(false);
    }
  };

  // Normalize absolute backend URLs to relative in development (so CRA proxy handles CORS)
  const normalizeForDevUrl = (url) => {
    if (!url) return url;
    const isDev = process.env.NODE_ENV !== "production";
    if (!isDev) return url;
    const backendBase = process.env.REACT_APP_BACKEND_URL || "";
    if (backendBase && url.startsWith(backendBase)) {
      const rest = url.slice(backendBase.length);
      return rest.startsWith("/") ? rest : `/${rest}`;
    }
    return url;
  };

  // OTP-gated edit: helpers
  const openOtpModal = (type) => {
    const email = submittedKyc?.email || investor.email;
    setOtpModal({
      show: true,
      type,
      email,
      otp: "",
      sending: false,
      verifying: false,
      error: "",
    });
  };

  const sendEditOtp = async () => {
    try {
      setOtpModal((p) => ({ ...p, sending: true, error: "" }));
      if (otpModal.type === "bank") {
        await AuthApiService.sendBankEditOTP(otpModal.email);
      } else {
        await AuthApiService.sendNomineeEditOTP(otpModal.email);
      }
      alert("OTP sent to your registered email");
    } catch (e) {
      setOtpModal((p) => ({ ...p, error: e.message || "Failed to send OTP" }));
    } finally {
      setOtpModal((p) => ({ ...p, sending: false }));
    }
  };

  const resendEditOtp = async () => {
    try {
      setOtpModal((p) => ({ ...p, sending: true, error: "" }));
      if (otpModal.type === "bank") {
        await AuthApiService.resendBankEditOTP(otpModal.email);
      } else {
        await AuthApiService.resendNomineeEditOTP(otpModal.email);
      }
      alert("OTP resent");
    } catch (e) {
      setOtpModal((p) => ({
        ...p,
        error: e.message || "Failed to resend OTP",
      }));
    } finally {
      setOtpModal((p) => ({ ...p, sending: false }));
    }
  };

  const verifyEditOtp = async () => {
    try {
      setOtpModal((p) => ({ ...p, verifying: true, error: "" }));
      if (otpModal.type === "bank") {
        await AuthApiService.verifyBankEditOTP(otpModal.email, otpModal.otp);
        // Prefill form from submitted snapshot
        setBankForm({
          bankAccountName: submittedKyc?.bankAccountName || "",
          bankAccountNumber: submittedKyc?.bankAccountNumber || "",
          bankName: submittedKyc?.bankName || "",
          ibanNumber: submittedKyc?.ibanNumber || "",
          swiftCode: submittedKyc?.swiftCode || "",
          ifscCode: submittedKyc?.ifscCode || "",
        });
        setBankEdit({ enabled: true, loading: false });
      } else {
        await AuthApiService.verifyNomineeEditOTP(otpModal.email, otpModal.otp);
        setNomineeForm({
          nomineeName: submittedKyc?.nomineeName || "",
          nomineeDob: submittedKyc?.nomineeDob || "",
          nomineeMobile: submittedKyc?.nomineeMobile || "",
          nomineeEmail: submittedKyc?.nomineeEmail || "",
          nomineeAddress: submittedKyc?.nomineeAddress || "",
          nomineeIdNumber: submittedKyc?.nomineeIdNumber || "",
        });
        setNomineeEdit({ enabled: true, loading: false });
      }
      setOtpModal((p) => ({ ...p, show: false, otp: "" }));
      alert("OTP verified. You can now edit.");
    } catch (e) {
      setOtpModal((p) => ({ ...p, error: e.message || "Invalid OTP" }));
    } finally {
      setOtpModal((p) => ({ ...p, verifying: false }));
    }
  };

  // Save changes after OTP verification
  const saveBankChanges = async () => {
    try {
      setBankEdit((p) => ({ ...p, loading: true }));
      const payload = {
        email: submittedKyc?.email || investor.email,
        bank_account_name: bankForm.bankAccountName,
        bank_account_number: bankForm.bankAccountNumber,
        bank_name: bankForm.bankName,
        iban_number: bankForm.ibanNumber,
        swift_code: bankForm.swiftCode,
        // Send both to cover API variants
        ifsc_code: bankForm.ifscCode,
        ifsc: bankForm.ifscCode,
      };
      await AuthApiService.changeBankDetails(payload);
      // Update local snapshot
      const updated = {
        ...submittedKyc,
        bankAccountName: bankForm.bankAccountName,
        bankAccountNumber: bankForm.bankAccountNumber,
        bankName: bankForm.bankName,
        ibanNumber: bankForm.ibanNumber,
        swiftCode: bankForm.swiftCode,
        ifscCode: bankForm.ifscCode,
      };
      setSubmittedKyc(updated);
      await loadKycFromApi();
      setBankEdit({ enabled: false, loading: false });
      alert("Bank details updated");
    } catch (e) {
      setBankEdit((p) => ({ ...p, loading: false }));
      alert(e.message || "Failed to update bank details");
    }
  };

  const saveNomineeChanges = async () => {
    try {
      setNomineeEdit((p) => ({ ...p, loading: true }));
      // Use multipart/form-data as per Swagger
      const form = new FormData();
      form.append("email", submittedKyc?.email || investor.email || "");
      form.append("nominee_name", nomineeForm.nomineeName || "");
      form.append("nominee_dob", nomineeForm.nomineeDob || "");
      form.append("nominee_mobile", nomineeForm.nomineeMobile || "");
      form.append("nominee_email", nomineeForm.nomineeEmail || "");
      form.append("nominee_address", nomineeForm.nomineeAddress || "");
      // Both key variants for compatibility
      form.append("nominee_id_card_number", nomineeForm.nomineeIdNumber || "");
      form.append("nominee_id_number", nomineeForm.nomineeIdNumber || "");
      if (nomineeForm.nomineeIdDocFile) {
        const maxDocSize = 15 * 1024 * 1024;
        if (nomineeForm.nomineeIdDocFile.size > maxDocSize) {
          throw new Error(
            "Nominee ID document is too large. Maximum size is 15MB."
          );
        }
        form.append("nominee_id_card_file", nomineeForm.nomineeIdDocFile);
      }
      await AuthApiService.changeNomineeDetails(form);
      // Update local snapshot
      const updated = {
        ...submittedKyc,
        nomineeName: nomineeForm.nomineeName,
        nomineeDob: nomineeForm.nomineeDob,
        nomineeMobile: nomineeForm.nomineeMobile,
        nomineeEmail: nomineeForm.nomineeEmail,
        nomineeAddress: nomineeForm.nomineeAddress,
        nomineeIdNumber: nomineeForm.nomineeIdNumber,
      };
      setSubmittedKyc(updated);
      await loadKycFromApi();
      setNomineeEdit({ enabled: false, loading: false });
      alert("Nominee details updated");
    } catch (e) {
      setNomineeEdit((p) => ({ ...p, loading: false }));
      alert(e.message || "Failed to update nominee details");
    }
  };

  const saveNomineeChangesNew = async () => {
    try {
      setNomineeEdit((p) => ({ ...p, loading: true }));
      const form = new FormData();
      form.append("email", submittedKyc?.email || investor.email || "");
      form.append("nominee_name", nomineeForm.nomineeName || "");
      form.append("nominee_dob", nomineeForm.nomineeDob || "");
      form.append("nominee_mobile", nomineeForm.nomineeMobile || "");
      form.append("nominee_email", nomineeForm.nomineeEmail || "");
      form.append("nominee_address", nomineeForm.nomineeAddress || "");
      // Both key variants for compatibility
      form.append("nominee_id_card_number", nomineeForm.nomineeIdNumber || "");
      form.append("nominee_id_number", nomineeForm.nomineeIdNumber || "");
      if (nomineeForm.nomineeIdDocFile) {
        const maxDocSize = 15 * 1024 * 1024;
        if (nomineeForm.nomineeIdDocFile.size > maxDocSize) {
          throw new Error(
            "Nominee ID document is too large. Maximum size is 15MB."
          );
        }
        form.append("nominee_id_card_file", nomineeForm.nomineeIdDocFile);
      }
      await AuthApiService.changeNomineeDetails(form);
      // Update local snapshot
      const updated = {
        ...submittedKyc,
        nomineeName: nomineeForm.nomineeName,
        nomineeDob: nomineeForm.nomineeDob,
        nomineeMobile: nomineeForm.nomineeMobile,
        nomineeEmail: nomineeForm.nomineeEmail,
        nomineeAddress: nomineeForm.nomineeAddress,
        nomineeIdNumber: nomineeForm.nomineeIdNumber,
      };
      setSubmittedKyc(updated);
      await loadKycFromApi();
      setNomineeEdit({ editing: false, loading: false });
    } catch (error) {
      console.error("Failed to save nominee changes:", error);
      setNomineeEdit((p) => ({ ...p, loading: false }));
      setOtpModal((p) => ({
        ...p,
        error: error.message || "Failed to save nominee changes",
      }));
    }
  };

  // Convert a File to a base64 data URL so previews persist across reloads
  const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      } catch (e) {
        reject(e);
      }
    });

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [photoPosition, setPhotoPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [photoScale, setPhotoScale] = useState(1);
  const [photoRotation, setPhotoRotation] = useState(0);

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

  // Project Exit State
  const [projectExit, setProjectExit] = useState({
    showModal: false,
    projectId: "", // This is INTERNAL only - won't be shown to users
    projectName: "",
    email: "",

    email_confId: true, // Default to true as per API
    loading: false,
    message: "",
    success: false,
    error: ""
  });

  // Exit amount state
  const [exitAmountData, setExitAmountData] = useState({
    loading: false,
    data: null,
    error: "",
    selectedProjectId: "",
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

  // const [profilePhoto, setProfilePhoto] = useState(null);

  // Bank statement modal state - UPDATED FOR PDF VIEWING
  const [bankStatementModal, setBankStatementModal] = useState({
    show: false,
    fileUrl: "",
    fileType: "", // 'pdf' or 'image'
  });
  // Blob-based PDF preview (prevents auto download and supports inline view)
  const [pdfPreview, setPdfPreview] = useState({
    url: "",
    loading: false,
    error: "",
  });
  // Build blob URL for PDFs to avoid forced downloads and blank iframes
  useEffect(() => {
    let active = true;
    let objectUrl = "";
    const loadPdf = async () => {
      if (
        !bankStatementModal.show ||
        bankStatementModal.fileType !== "pdf" ||
        !bankStatementModal.fileUrl
      ) {
        // Reset when not needed
        if (pdfPreview.url) {
          URL.revokeObjectURL(pdfPreview.url);
        }
        setPdfPreview({ url: "", loading: false, error: "" });
        return;
      }
      try {
        setPdfPreview((p) => ({ ...p, loading: true, error: "" }));
        // Build auth headers similar to AuthApiService
        const headers = {};
        try {
          const apiKey = process.env.REACT_APP_X_API_KEY;
          if (apiKey) headers["X-API-KEY"] = apiKey;
          const userData = sessionStorage.getItem("user");
          if (userData) {
            const user = JSON.parse(userData);
            if (user?.email) headers["X-User-Email"] = user.email;
            if (user?.token) headers["Authorization"] = `Bearer ${user.token}`;
          }
          const debug = sessionStorage.getItem("login_response_debug");
          if (!headers["Authorization"] && debug) {
            try {
              const dbg = JSON.parse(debug);
              const token = dbg.token || dbg.access_token || dbg.auth_token;
              if (token) headers["Authorization"] = `Bearer ${token}`;
            } catch { }
          }
        } catch { }
        const tryFetch = async (url) =>
          fetch(url, {
            method: "GET",
            headers,
            credentials: "include",
            mode: "cors",
          });
        let fileUrl = bankStatementModal.fileUrl;
        let res = await tryFetch(fileUrl);
        if (!res.ok) {
          // Retry by toggling /api prefix once if 404 or similar
          const hasApi = fileUrl.includes("/api/");
          const alt = hasApi
            ? fileUrl.replace("/api/", "/")
            : fileUrl
              .replace("://", "://")
              .replace(
                /^(https?:\/\/[^/]+)(\/)?/,
                (m, origin) => `${origin}/api/`
              );
          try {
            const res2 = await tryFetch(alt);
            if (res2.ok) {
              res = res2;
              fileUrl = alt;
            }
          } catch { }
        }
        if (!res.ok) {
          // Retry swapping folder name agreements <-> ageements in case of backend typo/path change
          const swapped = fileUrl.includes("/uploads/admin/agreements/")
            ? fileUrl.replace(
                "/uploads/admin/agreements/",
                "/uploads/admin/ageements/"
              )
            : fileUrl.includes("/uploads/admin/ageements/")
            ? fileUrl.replace(
                "/uploads/admin/ageements/",
                "/uploads/admin/agreements/"
              )
            : null;
          if (swapped) {
            try {
              const res3 = await tryFetch(swapped);
              if (res3.ok) {
                res = res3;
                fileUrl = swapped;
              }
            } catch {}
          }
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        // Ensure it's a PDF
        const pdfBlob =
          blob.type === "application/pdf"
            ? blob
            : new Blob([blob], { type: "application/pdf" });
        objectUrl = URL.createObjectURL(pdfBlob);
        if (!active) return;
        setPdfPreview({ url: objectUrl, loading: false, error: "" });
      } catch (err) {
        if (!active) return;
        setPdfPreview({
          url: "",
          loading: false,
          error: err.message || "Failed to load PDF",
        });
      }
    };
    loadPdf();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    bankStatementModal.show,
    bankStatementModal.fileType,
    bankStatementModal.fileUrl,
  ]);

  const handleCloseViewer = () => {
    if (pdfPreview.url) {
      try {
        URL.revokeObjectURL(pdfPreview.url);
      } catch { }
    }
    setPdfPreview({ url: "", loading: false, error: "" });
    setBankStatementModal({ show: false, fileUrl: "", fileType: "" });
  };

  // Add this with your other state variables
  const [projectManagement, setProjectManagement] = useState({
    projectId: "",
    loading: false,
    message: "",
    success: false,
  });

  // Exit Confirmation Status State
  const [exitConfirmationStatus, setExitConfirmationStatus] = useState({
    loading: false,
    data: null,
    error: "",
    selectedProjectId: "",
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

  const [docsState, setDocsState] = useState({
    loading: false,
    data: null,
    error: "",
  });
  const [docsProjectId, setDocsProjectId] = useState("");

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

  const [meetingSort, setMeetingSort] = useState("upcoming");
  const [meetingProject, setMeetingProject] = useState("all");
  const [historySort, setHistorySort] = useState("newest");
  const [historyProject, setHistoryProject] = useState("all");

  const [investmentType, setInvestmentType] = useState("initial");

  // Enhanced investments data with multiple projects
  const [investments, setInvestments] = useState([]);
  const [projectProfits, setProjectProfits] = useState({});
  const [loadingProjectProfits, setLoadingProjectProfits] = useState(false);
  const [totalProfit, setTotalProfit] = useState(0);
  const [totalProfitLoading, setTotalProfitLoading] = useState(false);
  const [withdrawnProfits, setWithdrawnProfits] = useState({});
  const [loadingWithdrawnProfits, setLoadingWithdrawnProfits] = useState(false);

  const [activeTab, setActiveTab] = useState("overview");
  // const [withdrawalData, setWithdrawalData] = useState({
  //   project: "",
  //   amount: 0,
  //   status: "Not Initiated",
  //   timer: "N/A",
  // });

  const [projectLimits, setProjectLimits] = useState({});
  // Withdrawal history state
  const [withdrawalHistory, setWithdrawalHistory] = useState({ show: false, loading: false, items: [], error: "", filter: "" });
  const [pendingWithdrawTotal, setPendingWithdrawTotal] = useState(0);
  const [pendingOptimistic, setPendingOptimistic] = useState(0);
  // Pagination for withdrawal history
  const [historyPage, setHistoryPage] = useState(1);
  const HISTORY_PAGE_SIZE = 7;
  // When filter changes, reset page, mark loading, and refetch to avoid stale state
  useEffect(() => {
    try {
      setHistoryPage(1);
      if (withdrawalHistory.show) {
        setWithdrawalHistory((p) => ({ ...p, loading: true }));
        fetchDashboardWithdrawalHistory();
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [withdrawalHistory.filter]);
  // Derived from history: total withdrawn per project (completed only) and last withdrawal entry
  const [withdrawnByProjectFromHistory, setWithdrawnByProjectFromHistory] = useState({});
  const [lastWithdrawal, setLastWithdrawal] = useState(null);
  const [totalWithdrawn, setTotalWithdrawn] = useState(0);
  const usedByProjectAllStatuses = useMemo(() => {
    const map = {};
    const items = Array.isArray(withdrawalHistory.items) ? withdrawalHistory.items : [];
    for (const it of items) {
      const s = (it.status || it.state || '').toLowerCase();
      if (s === 'pending' || s === 'verified' || s === 'completed' || s === 'complete') {
        const amt = parseFloat(it.amount) || 0;
        const pid = it.project_id || it.projectId || it.project?.id || it.project?.project_id || it.project_uuid;
        if (!pid) continue;
        map[pid] = (map[pid] || 0) + amt;
      }
    }
    return map;
  }, [withdrawalHistory.items]);

  const fetchDashboardWithdrawalHistory = async () => {
    try {
      setWithdrawalHistory((p) => ({ ...p, loading: true, error: "" }));
      const email = (JSON.parse(sessionStorage.getItem('user') || '{}')?.email) || investor?.email || "";
      const res = await AuthApiService.getWithdrawalHistory(withdrawalHistory.filter, email);
      const list = res?.history || res?.data || res || [];
      setWithdrawalHistory((p) => ({ ...p, loading: false, items: Array.isArray(list) ? list : [], error: "" }));
      // Reset optimistic pending once history is refreshed
      setPendingOptimistic(0);
    } catch (e) {
      setWithdrawalHistory((p) => ({ ...p, loading: false, error: e.message || 'Failed to load withdrawal history' }));
    }
  };
  const [loadingLimits, setLoadingLimits] = useState({});
  const [investmentErrors, setInvestmentErrors] = useState({});

  const [availableLimits, setAvailableLimits] = useState({});
  const [loadingAvailableLimits, setLoadingAvailableLimits] = useState({});

  // Derive pending/verified sum whenever history changes (must be after state declarations)
  useEffect(() => {
    const sum = (withdrawalHistory.items || [])
      .filter((it) => {
        const s = (it.status || it.state || '').toLowerCase();
        return s === 'pending' || s === 'verified';
      })
      .reduce((acc, it) => acc + (parseFloat(it.amount) || 0), 0);
    setPendingWithdrawTotal(sum);
    // Derive withdrawn by project from completed items and compute last withdrawal
    const byProject = {};
    let latest = null;
    const items = Array.isArray(withdrawalHistory.items) ? withdrawalHistory.items : [];
    let sumCompleted = 0;
    for (const it of items) {
      const status = (it.status || it.state || '').toLowerCase();
      // consider 'completed' or 'complete' as finished withdrawals
      const isCompleted = status === 'completed' || status === 'complete';
      if (isCompleted) {
        const amt = parseFloat(it.amount) || 0;
        sumCompleted += amt;
        const pid = it.project_id || it.projectId || it.project?.id || it.project?.project_id || it.project_uuid || 'unknown';
        byProject[pid] = (byProject[pid] || 0) + amt;
        // find latest by best-effort date field
        const dateStr = it.updated_at || it.completed_at || it.created_at || it.date || it.timestamp;
        const ts = dateStr ? Date.parse(dateStr) : NaN;
        if (!latest) {
          latest = { amount: amt, date: dateStr, ts: isNaN(ts) ? 0 : ts };
        } else {
          const lts = latest.ts ?? (latest.date ? Date.parse(latest.date) : 0);
          const cts = isNaN(ts) ? 0 : ts;
          if (cts >= lts) {
            latest = { amount: amt, date: dateStr, ts: cts };
          }
        }
      }
    }
    setWithdrawnByProjectFromHistory(byProject);
    setLastWithdrawal(latest);
    setTotalWithdrawn(sumCompleted);
  }, [withdrawalHistory.items]);

  // Refresh history/total when switching to withdrawal tab
  useEffect(() => {
    if (activeTab === 'withdrawal') {
      fetchDashboardWithdrawalHistory();
      fetchTotalProfit();
    }
  }, [activeTab]);

  // Poll history periodically while on withdrawal tab to reflect admin status changes
  useEffect(() => {
    if (activeTab !== 'withdrawal') return;
    const id = setInterval(() => {
      fetchDashboardWithdrawalHistory();
      fetchTotalProfit();
    }, 30000);
    return () => clearInterval(id);
  }, [activeTab]);

  // Listen for storage events from Withdrawal.js after submit
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'withdrawal_event') {
        fetchDashboardWithdrawalHistory();
        fetchTotalProfit();
      }
      if (e.key === 'withdrawal_pending_add' && e.newValue) {
        const amt = parseFloat(e.newValue) || 0;
        if (amt > 0) setPendingOptimistic((prev) => prev + amt);
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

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

  // Snapshot of last submitted KYC (read-only display)
  const [submittedKyc, setSubmittedKyc] = useState(null);

  // KYC Submission Status
  const [kycStatus, setKycStatus] = useState({
    loading: false,
    message: "",
    success: false,
  });

  // OTP-gated edit states for Banking and Nominee
  const [bankEdit, setBankEdit] = useState({ enabled: false, loading: false });
  const [nomineeEdit, setNomineeEdit] = useState({
    enabled: false,
    loading: false,
  });
  const [bankForm, setBankForm] = useState({
    bankAccountName: "",
    bankAccountNumber: "",
    bankName: "",
    ibanNumber: "",
    swiftCode: "",
    ifscCode: "",
  });
  const [nomineeForm, setNomineeForm] = useState({
    nomineeName: "",
    nomineeDob: "",
    nomineeMobile: "",
    nomineeEmail: "",
    nomineeAddress: "",
    nomineeIdNumber: "",
    nomineeIdDocFile: null,
  });
  const [otpModal, setOtpModal] = useState({
    show: false,
    type: "", // 'bank' | 'nominee'
    email: "",
    otp: "",
    sending: false,
    verifying: false,
    error: "",
  });

  // Load submitted KYC via API instead of localStorage
  const loadKycFromApi = async () => {
    try {
      const userData = sessionStorage.getItem("user");
      const email = userData ? JSON.parse(userData).email : investor.email;
      if (!email) return;

      const res = await AuthApiService.getKycDetailsByEmail(email);
      const d = res?.data || res || {};
      const k = d.kyc || d;
      const b = k.bank_details || k.bankDetails || {};
      const n = k.nominee_details || k.nomineeDetails || {};

      const rawPassportUrl =
        k.passport_document_url ||
        k.passportDocUrl ||
        k.passport_document_path ||
        k.kyc_passport_doc_path ||
        null;
      const rawNomineeUrl =
        n.nominee_document_url ||
        n.nomineeDocUrl ||
        n.nominee_document_path ||
        n.nominee_id_card_path ||
        null;
      const passportDataUrl = rawPassportUrl
        ? getFileUrl(rawPassportUrl)
        : null;
      const nomineeDataUrl = rawNomineeUrl ? getFileUrl(rawNomineeUrl) : null;
      const deriveNameFromUrl = (url) => {
        if (!url) return null;
        try {
          const u = url.split("?")[0];
          return u.substring(u.lastIndexOf("/") + 1) || null;
        } catch {
          return null;
        }
      };

      const snapshot = {
        email: k.email || email || investor.email,
        passportNumber:
          k.passport_number || k.passport_no || k.passportNumber || "",
        passportExpiry: k.passport_expiry || k.passportExpiry || "",
        passportDocName:
          k.passport_doc_name ||
          k.passport_document_name ||
          k.passportDocName ||
          deriveNameFromUrl(passportDataUrl),
        passportPreviewUrl: null,
        passportDataUrl,
        bankAccountName: b.bank_account_name || b.bankAccountName || "",
        bankAccountNumber: b.bank_account_number || b.bankAccountNumber || "",
        bankName: b.bank_name || b.bankName || "",
        ibanNumber: b.iban_number || b.ibanNumber || "",
        swiftCode: b.swift_code || b.swiftCode || "",
        ifscCode: b.ifsc_code || b.ifscCode || b.ifsc || "",
        nomineeName: n.nominee_name || n.nomineeName || "",
        nomineeDob: n.nominee_dob || n.nomineeDob || "",
        nomineeMobile: n.nominee_mobile || n.nomineeMobile || "",
        nomineeEmail: n.nominee_email || n.nomineeEmail || "",
        nomineeAddress: n.nominee_address || n.nomineeAddress || "",
        nomineeIdNumber:
          n.nominee_id_card_number ||
          n.nominee_id_number ||
          n.nomineeIdNumber ||
          "",
        nomineeIdDocName:
          n.nominee_id_doc_name ||
          n.nominee_document_name ||
          n.nomineeIdDocName ||
          deriveNameFromUrl(nomineeDataUrl),
        nomineePreviewUrl: null,
        nomineeDataUrl,
        submittedAt: k.submitted_at || k.submittedAt || null,
      };

      const hasEssentialFields = Boolean(
        (snapshot.passportNumber &&
          (snapshot.passportDataUrl || snapshot.passportDocName)) ||
        (snapshot.bankAccountName &&
          snapshot.bankAccountNumber &&
          snapshot.nomineeIdNumber)
      );

      // Confirm status from admin endpoint if available
      let statusStr = (k.kyc_status || "").toString().toLowerCase();
      try {
        const st = await AuthApiService.adminGetKycStatus(email);
        if (st && (st.kyc_status || st.status)) {
          statusStr = (st.kyc_status || st.status || "")
            .toString()
            .toLowerCase();
        }
      } catch { }

      const hasServerSubmitted =
        ["submitted", "verified", "approved"].includes(statusStr) ||
        Boolean(snapshot.submittedAt);
      if (hasServerSubmitted || hasEssentialFields) {
        setSubmittedKyc(snapshot);
      } else {
        setSubmittedKyc(null);
      }

      if (statusStr) {
        const display =
          statusStr === 'verified' || statusStr === 'approved'
            ? 'Verified'
            : statusStr === 'rejected'
              ? 'Rejected'
              : statusStr === 'returned'
                ? 'Returned'
                : (statusStr === 'submitted' || statusStr === 'pending') && hasServerSubmitted
                  ? 'Under Review'
                  : 'Not Submitted';
        setInvestor((prev) => ({ ...prev, kycStatus: display }));
      }

      // If KYC was returned, prefill the form so the investor can just re-upload passport
      if ((statusStr || '').toLowerCase() === 'returned') {
        setKycData((prev) => ({
          ...prev,
          email: snapshot.email || prev.email,
          passportNumber: snapshot.passportNumber || prev.passportNumber,
          passportExpiry: snapshot.passportExpiry || prev.passportExpiry,
          passportDoc: null, // force re-upload
          bankAccountName: snapshot.bankAccountName || prev.bankAccountName,
          bankAccountNumber: snapshot.bankAccountNumber || prev.bankAccountNumber,
          bankName: snapshot.bankName || prev.bankName,
          ibanNumber: snapshot.ibanNumber || prev.ibanNumber,
          swiftCode: snapshot.swiftCode || prev.swiftCode,
          ifscCode: snapshot.ifscCode || prev.ifscCode,
          nomineeName: snapshot.nomineeName || prev.nomineeName,
          nomineeDob: snapshot.nomineeDob || prev.nomineeDob,
          nomineeMobile: snapshot.nomineeMobile || prev.nomineeMobile,
          nomineeEmail: snapshot.nomineeEmail || prev.nomineeEmail,
          nomineeAddress: snapshot.nomineeAddress || prev.nomineeAddress,
          nomineeIdNumber: snapshot.nomineeIdNumber || prev.nomineeIdNumber,
          nomineeIdDoc: null, // keep nominee doc unchanged unless investor re-uploads explicitly
        }));
        setKycStatus((prev) => ({ ...prev, message: 'Your KYC was returned. Please re-upload your passport document and resubmit.', success: false }));
      }
    } catch (e) {
      console.warn("Failed to load KYC from API:", e.message);
      setSubmittedKyc(null);
    }
  };

  useEffect(() => {
    setSubmittedKyc(null);
    loadKycFromApi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [investor.email]);

  useEffect(() => {
    loadKycFromApi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // AML State - Anti-Money Laundering Verification
  const [amlData, setAmlData] = useState({
    email: investor.email,
    sourceOfFunds: "",
    otherSourceDetails: "",
    annualIncome: "",
    netWorth: "",
    bankStatement: null,
  });

  // AML Submission Status
  const [amlStatus, setAmlStatus] = useState({
    loading: false,
    message: "",
    success: false,
  });

  // AML Server Status (admin-approved/rejected/pending)
  const [amlServerStatus, setAmlServerStatus] = useState("");

  // AML View Data (for displaying submitted AML info)
  const [amlViewData, setAmlViewData] = useState({
    loading: false,
    data: null,
    error: "",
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

  useEffect(() => {
    const fetchInvestmentLimits = async () => {
      if (
        !dashboardData.data?.projects ||
        dashboardData.data.projects.length === 0
      )
        return;

      const limits = {};
      const availLimits = {};
      const loading = {};
      const availLoading = {};

      for (const project of dashboardData.data.projects) {
        try {
          // Fetch project-level limits
          loading[project.project_id] = true;
          setLoadingLimits({ ...loading });

          const limitData = await AuthApiService.getInvestmentLimit(
            project.project_id
          );

          // Store the limit data (including limits_set flag)
          limits[project.project_id] = {
            limits_set: limitData.limits_set,
            min_amount: limitData.min_amount,
            max_amount: limitData.max_amount,
            message: limitData.message,
          };

          // Fetch available limit only if limits are set
          if (limitData.limits_set) {
            availLoading[project.project_id] = true;
            setLoadingAvailableLimits({ ...availLoading });

            try {
              const availLimitData =
                await AuthApiService.getAvailableInvestmentLimit(
                  investor.email,
                  project.project_id
                );

              if (
                availLimitData &&
                availLimitData.available_limit !== undefined
              ) {
                availLimits[project.project_id] = {
                  available_limit:
                    parseFloat(availLimitData.available_limit) || 0,
                  total_limit: parseFloat(availLimitData.total_limit) || 0,
                  total_amount_invested:
                    parseFloat(availLimitData.total_amount_invested) || 0,
                };
              } else {
                // Default if no existing investment
                availLimits[project.project_id] = {
                  available_limit: limitData.max_amount,
                  total_limit: limitData.max_amount,
                  total_amount_invested: 0,
                };
              }
            } catch (availError) {
              console.warn(
                `Available limit not found for ${project.project_id}, using defaults`
              );
              availLimits[project.project_id] = {
                available_limit: limitData.max_amount,
                total_limit: limitData.max_amount,
                total_amount_invested: 0,
              };
            }
          } else {
            // If limits not set, set available limits to null
            availLimits[project.project_id] = {
              available_limit: null,
              total_limit: null,
              total_amount_invested: 0,
            };
          }
        } catch (error) {
          console.error(
            `Failed to fetch limits for project ${project.project_id}:`,
            error
          );
          limits[project.project_id] = {
            limits_set: false,
            min_amount: null,
            max_amount: null,
            message: "Investment limit not set for this project",
          };
          availLimits[project.project_id] = {
            available_limit: null,
            total_limit: null,
            total_amount_invested: 0,
          };
        } finally {
          loading[project.project_id] = false;
          availLoading[project.project_id] = false;
        }
      }

      setProjectLimits(limits);
      setAvailableLimits(availLimits);
      setLoadingLimits(loading);
      setLoadingAvailableLimits(availLoading);
    };

    fetchInvestmentLimits();
  }, [dashboardData.data?.projects, investor.email]);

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

  useEffect(() => {
    if ((activeTab !== "documents" && activeTab !== "financials") || !docsProjectId) return;
    (async () => {
      try {
        setDocsState((p) => ({ ...p, loading: true, error: "" }));
        const userData = sessionStorage.getItem("user");
        let emailParam = undefined;
        if (userData) {
          try {
            const parsed = JSON.parse(userData);
            if (parsed && parsed.email) emailParam = parsed.email;
          } catch {}
        }
        const resp = await AuthApiService.getInvestorDocumentsAndFinancials(
          emailParam,
          docsProjectId
        );
        const data = resp || {};
        if (emailParam && data.email && data.email !== emailParam) {
          setDocsState({
            loading: false,
            data: null,
            error:
              "Document scope mismatch from server. Please retry or contact support.",
          });
        } else {
          setDocsState({ loading: false, data, error: "" });
        }
      } catch (e) {
        setDocsState({
          loading: false,
          data: null,
          error: e.message || "Failed to load documents",
        });
      }
    })();
  }, [activeTab, docsProjectId]);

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
            projectIds.map((pid) =>
              AuthApiService.getChatMeetHistory(userEmail, pid).catch(
                () => null
              )
            )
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
          let meetingsEffective = merged;
          console.log("🔍 DEBUG - merged from API:", merged);
          if (
            meetingsEffective.length === 0 &&
            Array.isArray(investments) &&
            investments.length
          ) {
            console.log("🔍 DEBUG - Deriving from investments...");
            const derived = investments
              .map((inv) => {
                const link =
                  inv?.google_meet?.link ||
                  inv?.meet_link ||
                  inv?.meeting_link ||
                  inv?.meetingLink ||
                  "";
                console.log(
                  "🔍 DEBUG - Investment item:",
                  inv,
                  "Link found:",
                  link
                );
                if (!link) return null;
                return {
                  meet_link: link,
                  project_id: inv.projectId || inv.project_id || inv.id,
                  title: inv.projectName || inv.title || "Meeting",
                  scheduled_at:
                    inv.google_meet?.time || inv.updated_at || inv.created_at,
                };
              })
              .filter(Boolean);
            console.log("🔍 DEBUG - Derived from investments:", derived);
            meetingsEffective = derived;
          }

          // If still empty, fetch full project details for each project (works for investors)
          if (meetingsEffective.length === 0 && projectIds.length) {
            console.log(
              "🔍 DEBUG - Fetching full project details for IDs:",
              projectIds
            );
            try {
              const projectDetails = await Promise.all(
                projectIds.map((pid) =>
                  AuthApiService.getInvestorProject(pid).catch(() => null)
                )
              );
              console.log(
                "🔍 DEBUG - Project details received:",
                projectDetails
              );
              const derivedFromProjects = projectDetails
                .map((resp, idx) => {
                  if (!resp) return null;
                  const p = resp.project || resp.data || resp || {};
                  console.log(
                    "🔍 DEBUG - Processing project response:",
                    resp,
                    "Extracted project:",
                    p
                  );
                  const link =
                    p?.google_meet?.link ||
                    p?.meet_link ||
                    p?.meeting_link ||
                    p?.meetingLink ||
                    "";
                  console.log("🔍 DEBUG - Link extracted from project:", link);
                  if (!link) return null;
                  const pid = p.project_id || p.projectId || projectIds[idx];
                  return {
                    meet_link: link,
                    project_id: pid,
                    title: p.title || p.name || "Meeting",
                    scheduled_at:
                      p.google_meet?.time || p.updated_at || p.created_at,
                  };
                })
                .filter(Boolean);
              console.log(
                "🔍 DEBUG - Final derivedFromProjects:",
                derivedFromProjects
              );
              meetingsEffective = derivedFromProjects;
            } catch (projErr) {
              console.warn(
                "⚠️ Failed to derive meetings from project details:",
                projErr?.message || projErr
              );
            }
          }

          console.log(
            "🔍 DEBUG - Final effective meetings:",
            meetingsEffective
          );
          setScheduledMeetings({
            loading: false,
            data: { meetings: meetingsEffective },
            error: "",
            lastUpdated: new Date(),
          });
          return;
        }

        // If no project IDs yet, try deriving directly from investments' google_meet
        if (Array.isArray(investments) && investments.length) {
          const derived = investments
            .map((inv) => {
              const link =
                inv?.google_meet?.link ||
                inv?.meet_link ||
                inv?.meeting_link ||
                inv?.meetingLink ||
                "";
              if (!link) return null;
              return {
                meet_link: link,
                project_id: inv.projectId || inv.project_id || inv.id,
                title: inv.projectName || inv.title || "Meeting",
                scheduled_at:
                  inv.google_meet?.time || inv.updated_at || inv.created_at,
              };
            })
            .filter(Boolean);

          // If derived is still empty and we have project IDs, fetch full project details
          console.log("🔍 DEBUG - No projectIds path, derived:", derived);
          if (
            derived.length === 0 &&
            Array.isArray(investments) &&
            investments.length
          ) {
            const ids = investments
              .map((inv) => inv.projectId || inv.project_id || inv.id)
              .filter(Boolean);
            console.log(
              "🔍 DEBUG - Extracted IDs for project details fetch:",
              ids
            );
            if (ids.length) {
              try {
                const projectDetails = await Promise.all(
                  ids.map((pid) =>
                    AuthApiService.getInvestorProject(pid).catch(() => null)
                  )
                );
                console.log(
                  "🔍 DEBUG - Project details from fallback:",
                  projectDetails
                );
                const derivedFromProjects = projectDetails
                  .map((resp, idx) => {
                    if (!resp) return null;
                    const p = resp.project || resp.data || resp || {};
                    console.log(
                      "🔍 DEBUG - Fallback project item:",
                      resp,
                      "Project:",
                      p
                    );
                    const link =
                      p?.google_meet?.link ||
                      p?.meet_link ||
                      p?.meeting_link ||
                      p?.meetingLink ||
                      "";
                    console.log("🔍 DEBUG - Fallback link:", link);
                    if (!link) return null;
                    const pid = p.project_id || p.projectId || ids[idx];
                    return {
                      meet_link: link,
                      project_id: pid,
                      title: p.title || p.name || "Meeting",
                      scheduled_at:
                        p.google_meet?.time || p.updated_at || p.created_at,
                    };
                  })
                  .filter(Boolean);
                console.log(
                  "🔍 DEBUG - Final derivedFromProjects:",
                  derivedFromProjects
                );
                setScheduledMeetings({
                  loading: false,
                  data: { meetings: derivedFromProjects },
                  error: "",
                  lastUpdated: new Date(),
                });
              } catch (projErr) {
                console.warn(
                  "⚠️ Failed to derive meetings from project details:",
                  projErr?.message || projErr
                );
                setScheduledMeetings({
                  loading: false,
                  data: { meetings: derived },
                  error: "",
                  lastUpdated: new Date(),
                });
              }
            } else {
              console.log("🔍 DEBUG - No IDs to fetch project details for");
              setScheduledMeetings({
                loading: false,
                data: { meetings: derived },
                error: "",
                lastUpdated: new Date(),
              });
            }
          } else {
            console.log("🔍 DEBUG - Using derived directly:", derived);
            setScheduledMeetings({
              loading: false,
              data: { meetings: derived },
              error: "",
              lastUpdated: new Date(),
            });
          }
        } else {
          // Keep empty until investments load
          setScheduledMeetings({
            loading: false,
            data: { meetings: [] },
            error: "",
            lastUpdated: new Date(),
          });
        }
      } catch (e) {
        setScheduledMeetings({
          loading: false,
          data: null,
          error: e.message || "Failed to load meetings",
          lastUpdated: null,
        });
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
        setMeetingHistory({
          loading: false,
          data: null,
          error: e.message || "Failed to load meeting history",
          lastUpdated: null,
        });
      }
    };

    fetchScheduled();
    fetchHistory();
  }, [activeTab, investments]);

  // Fetch AML data when switching to AML tab
  // 404 from /aml/view is treated in AuthApiService as "no AML record yet" (data: null),
  // so we can safely fetch here without showing user-facing errors.
  useEffect(() => {
    if (activeTab !== "aml") return;

    const userData = sessionStorage.getItem("user");
    const userEmail = userData ? JSON.parse(userData).email : null;
    if (!userEmail) return;

    fetchAmlData();
    // Also fetch latest AML status from admin endpoint
    (async () => {
      try {
        const st = await AuthApiService.adminGetAmlStatus(userEmail);
        const serverStatus = st?.aml_status || st?.status || "";
        setAmlServerStatus(serverStatus);
      } catch (_) {
        setAmlServerStatus("");
      }
    })();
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

      // Clear storages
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

      if (response && response.data) {
        setProfileData(response);

        const profilePicture = response.data.profile_picture_url;
        let fullProfilePicture = null;

        if (profilePicture) {
          // Handle both full URLs and relative paths
          if (profilePicture.startsWith("http")) {
            fullProfilePicture = `${profilePicture}?t=${new Date().getTime()}`;
          } else {
            const baseUrl = process.env.REACT_APP_BACKEND_URL?.replace(
              /\/$/,
              ""
            );
            const cleanPath = profilePicture.startsWith("/")
              ? profilePicture.substring(1)
              : profilePicture;
            fullProfilePicture = `${baseUrl}/${cleanPath}?t=${new Date().getTime()}`;
          }
        }

        console.log("🖼️ Final profile picture URL:", fullProfilePicture);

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
    } catch (error) {
      console.error("❌ Error fetching profile:", error);
      setProfileError(error.message);
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle Project Exit
  const handleProjectExit = async (e) => {
    if (e) e.preventDefault();

    setProjectExit(prev => ({
      ...prev,
      loading: true,
      error: "",
      message: ""
    }));

    try {
      console.log('🚪 Processing project exit for:', projectExit.projectId);

      const exitData = {
        email: projectExit.email || investor.email,
        project_id: projectExit.projectId,
      };

      console.log('📝 Sending exit data:', exitData);

      const response = await AuthApiService.confirmProjectExit(exitData);

      // If we get here, the exit was successful (no pending request)
      setProjectExit(prev => ({
        ...prev,
        loading: false,
        message: "Project exit request submitted successfully!",
        success: true
      }));

    } catch (error) {
      console.error('❌ Project exit failed:', error);

      // DEBUG: Log the exact error message
      console.log('🔍 Error message:', error.message);
      console.log('🔍 Error includes "pending"?', error.message.includes('pending'));
      console.log('🔍 Error includes "already"?', error.message.includes('already'));

      // Check for pending exit request error from backend
      const errorMessage = error.message || '';
      const lowerCaseError = errorMessage.toLowerCase();

      if (lowerCaseError.includes('pending') ||
        lowerCaseError.includes('already have') ||
        lowerCaseError.includes('already exists')) {

        console.log('🎯 Setting hasPendingRequest to TRUE');

        setProjectExit(prev => ({
          ...prev,
          loading: false,
          error: "You already have a pending exit request for this project. Please wait for admin approval.",
          success: false,
          hasPendingRequest: true
        }));
      } else {
        setProjectExit(prev => ({
          ...prev,
          loading: false,
          error: error.message || "Failed to process exit request",
          success: false
        }));
      }
    }
  };
  // Handle fetching exit amount 
  const handleGetExitAmount = async (projectId) => {
    if (!projectId) {
      setExitAmountData((prev) => ({
        ...prev,
        error: "Please select a project",
        data: null,
      }));
      return;
    }

    setExitAmountData((prev) => ({
      ...prev,
      loading: true,
      error: "",
      data: null,
      selectedProjectId: projectId,
    }));

    try {
      console.log("🔄 Fetching exit amount for selected project");

      const userData = sessionStorage.getItem("user");
      const userEmail = userData ? JSON.parse(userData).email : investor.email;

      const response = await AuthApiService.getExitAmount(userEmail, projectId);

      console.log("✅ Exit amount API response:", response);

      // 🎯 FIX: Handle the actual API response structure
      let exitAmount = null;
      let investedAmount = null;
      let exitPercentage = null;
      let netProfit = null;

      if (response) {
        // Handle nested data structure or direct response
        const responseData = response.data || response;

        // Extract values from API response
        exitAmount = responseData.total_exit_amount || responseData.exit_amount || responseData.amount;
        investedAmount = responseData.invested_amount;
        exitPercentage = responseData.exit_percentage;

        // Calculate net profit
        if (investedAmount && exitAmount) {
          netProfit = exitAmount - investedAmount;
        }
      }

      setExitAmountData((prev) => ({
        ...prev,
        loading: false,
        data: {
          exit_amount: exitAmount,
          total_exit_amount: exitAmount,
          invested_amount: investedAmount,
          exit_percentage: exitPercentage,
          net_profit: netProfit,
          rawResponse: response // Keep for debugging
        },
        error: "",
      }));

    } catch (error) {
      console.error("❌ Failed to fetch exit amount:", error);
      setExitAmountData((prev) => ({
        ...prev,
        loading: false,
        error: error.message,
        data: null,
      }));
    }
  };

  // Check Exit Confirmation Status
  const handleCheckExitConfirmationStatus = async (projectId) => {
    if (!projectId) {
      setExitConfirmationStatus((prev) => ({
        ...prev,
        error: "Please select a project",
        data: null,
      }));
      return;
    }

    setExitConfirmationStatus((prev) => ({
      ...prev,
      loading: true,
      error: "",
      data: null,
      selectedProjectId: projectId,
    }));

    try {
      console.log("🔄 Checking exit confirmation status for selected project");

      const userData = sessionStorage.getItem("user");
      const userEmail = userData ? JSON.parse(userData).email : investor.email;

      const response = await AuthApiService.checkExitConfirmationStatus(
        userEmail,
        projectId
      );

      console.log("✅ Exit confirmation status API response:", response);

      setExitConfirmationStatus((prev) => ({
        ...prev,
        loading: false,
        data: response,
        error: "",
      }));

    } catch (error) {
      console.error("❌ Failed to fetch exit confirmation status:", error);
      setExitConfirmationStatus((prev) => ({
        ...prev,
        loading: false,
        error: error.message,
        data: null,
      }));
    }
  };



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
            projectName: `Project ${investment.project_id?.substring(0, 8) || "Unknown"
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

      // Load per-project profits
      try {
        await loadProjectProfits(newInvestments);
      } catch (e) {
        console.warn('Failed to load project profits', e);
      }

      // Load withdrawn profits per project
      try {
        await loadWithdrawnProfits(newInvestments);
      } catch (e) {
        console.warn('Failed to load withdrawn profits', e);
      }

      // Load total profit for quick stats
      try {
        await fetchTotalProfit();
      } catch {}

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
    console.log("🔄 STARTING PHOTO UPLOAD PROCESS...");
    setProfileStatus("uploading");

    try {
      // Create temporary preview
      const previewUrl = URL.createObjectURL(file);
      setInvestor((prev) => ({
        ...prev,
        profilePicture: previewUrl,
      }));

      // Upload to server
      console.log("📤 Calling uploadProfilePhoto API...");
      const response = await AuthApiService.uploadProfilePhoto(file);
      console.log("✅ API RESPONSE:", response);

      // 🎯 FIXED: Better URL handling
      let finalProfilePictureUrl =
        response.profile_picture_url || response.imageUrl;

      if (finalProfilePictureUrl) {
        // Remove leading slash if present
        if (finalProfilePictureUrl.startsWith("/")) {
          finalProfilePictureUrl = finalProfilePictureUrl.substring(1);
        }

        // Construct the correct full URL with cache busting
        const baseUrl = process.env.REACT_APP_BACKEND_URL?.replace(/\/$/, "");
        finalProfilePictureUrl = `${baseUrl}/${finalProfilePictureUrl}?t=${new Date().getTime()}`;
      }

      console.log("🎯 CORRECT FINAL URL:", finalProfilePictureUrl);

      // Update state with the correct URL
      setInvestor((prev) => ({
        ...prev,
        profilePicture: finalProfilePictureUrl,
      }));

      // Clean up preview URL
      URL.revokeObjectURL(previewUrl);

      setProfileStatus("Photo uploaded successfully!");

      // Force refresh profile data from server
      await fetchUserProfile();

      // Clear adjustment states
      setProfilePhoto(null);
      setPhotoScale(1);
      setPhotoRotation(0);
      setPhotoPosition({ x: 0, y: 0 });

      // Clear status
      setTimeout(() => {
        setProfileStatus("");
      }, 5000);
    } catch (error) {
      console.error("❌ UPLOAD FAILED:", error);
      // Revert to server state on error
      fetchUserProfile();
      setProfileStatus(`Error: ${error.message}`);
      alert(`Upload failed: ${error.message}`);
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
    if (isNaN(amount) || amount < 100) {
      setPaymentData((prev) => ({
        ...prev,
        message:
          "Minimum investment amount is 100 AED. Please enter at least 100.",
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
        message: `Payment ${investmentType === "initial" ? "confirmed" : "added"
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
        setMeetingHistory({
          loading: false,
          data: hist,
          error: "",
          lastUpdated: new Date(),
        });
      } catch { }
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
      const isReturned = (investor.kycStatus || "").toString().toLowerCase() === "returned";
      const requiredFields = isReturned
        ? [
            kycData.passportNumber,
            kycData.passportExpiry,
            kycData.passportDoc, // must re-upload passport
            kycData.bankAccountName,
            kycData.bankAccountNumber,
            kycData.bankName,
            kycData.swiftCode,
            kycData.nomineeName,
            kycData.nomineeDob,
            kycData.nomineeIdNumber,
          ]
        : [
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

      // Validate file types for nominee ID document (only when provided or required)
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

      const maxDocSize = 15 * 1024 * 1024;
      if (kycData.passportDoc && kycData.passportDoc.size > maxDocSize) {
        throw new Error(
          "Passport document is too large. Maximum size is 15MB."
        );
      }
      if (kycData.nomineeIdDoc && kycData.nomineeIdDoc.size > maxDocSize) {
        throw new Error(
          "Nominee ID document is too large. Maximum size is 15MB."
        );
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

      // Create immutable snapshot of submitted KYC for static display
      // Generate preview URLs for local File objects (valid until page reload)
      const passportPreviewUrl = kycData.passportDoc
        ? URL.createObjectURL(kycData.passportDoc)
        : null;
      const nomineePreviewUrl = kycData.nomineeIdDoc
        ? URL.createObjectURL(kycData.nomineeIdDoc)
        : null;

      // Also generate persistent data URLs so previews survive reloads
      const passportDataUrl = kycData.passportDoc
        ? await fileToDataUrl(kycData.passportDoc)
        : null;
      const nomineeDataUrl = kycData.nomineeIdDoc
        ? await fileToDataUrl(kycData.nomineeIdDoc)
        : null;

      const submittedSnapshot = {
        email: investor.email,
        passportNumber: kycData.passportNumber,
        passportExpiry: kycData.passportExpiry,
        passportDocName: kycData.passportDoc ? kycData.passportDoc.name : null,
        passportPreviewUrl,
        passportDataUrl,
        bankAccountName: kycData.bankAccountName,
        bankAccountNumber: kycData.bankAccountNumber,
        bankName: kycData.bankName,
        ibanNumber: kycData.ibanNumber || "",
        swiftCode: kycData.swiftCode,
        ifscCode: kycData.ifscCode || "",
        nomineeName: kycData.nomineeName,
        nomineeDob: kycData.nomineeDob,
        nomineeMobile: kycData.nomineeMobile || "",
        nomineeEmail: kycData.nomineeEmail || "",
        nomineeAddress: kycData.nomineeAddress || "",
        nomineeIdNumber: kycData.nomineeIdNumber,
        nomineeIdDocName: kycData.nomineeIdDoc
          ? kycData.nomineeIdDoc.name
          : null,
        nomineePreviewUrl,
        nomineeDataUrl,
        submittedAt: new Date().toISOString(),
      };
      setSubmittedKyc(submittedSnapshot);
      // Refresh from authoritative source
      await loadKycFromApi();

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

  // AML Functions
  const handleAmlSubmit = async () => {
    setAmlStatus({ loading: true, message: "", success: false });

    try {
      // Validate required fields
      const requiredFields = [
        amlData.sourceOfFunds,
        amlData.annualIncome,
        amlData.netWorth,
        amlData.bankStatement,
      ];

      if (requiredFields.some((field) => !field)) {
        throw new Error(
          "Please fill all required fields and upload bank statement."
        );
      }

      // If "Other" is selected, validate other source details
      if (
        amlData.sourceOfFunds === "Other (Specify)" &&
        !amlData.otherSourceDetails
      ) {
        throw new Error("Please specify the source of funds.");
      }

      // Validate file type for bank statement
      if (amlData.bankStatement) {
        const fileExt = amlData.bankStatement.name
          .split(".")
          .pop()
          .toLowerCase();
        const allowedTypes = ["pdf", "jpg", "jpeg", "png", "webp"];
        if (!allowedTypes.includes(fileExt)) {
          throw new Error(
            "Bank statement must be PDF, JPG, JPEG, PNG, or WEBP format."
          );
        }
      }

      const formattedAmlData = {
        ...amlData,
        email: investor.email,
      };

      console.log("🔄 Submitting AML verification...", formattedAmlData);

      // Call the API
      await AuthApiService.submitAMLVerification(formattedAmlData);

      setAmlStatus({
        loading: false,
        message: "AML verification submitted successfully.",
        success: true,
      });

      // Refresh AML data for viewer
      console.log("🔄 Fetching AML verification data...");
      const amlResponse = await AuthApiService.getAMLVerification(
        investor.email
      );
      console.log("✅ AML Data Response:", amlResponse);
      setAmlViewData({
        loading: false,
        data: amlResponse.data || null,
        error: "",
      });
    } catch (error) {
      console.error("❌ AML submission error:", error);
      const raw = error?.message || "Failed to submit AML. Please try again.";
      const lower = raw.toLowerCase();
      let friendly = raw;
      if (lower.includes("request entity too large") || lower.includes("413")) {
        friendly = "Bank statement is too large. Maximum size is 15MB.";
      } else if (/[<][a-z!/]/i.test(raw)) {
        friendly = "Failed to submit AML. Please try again.";
      }
      setAmlStatus({
        loading: false,
        message: friendly,
        success: false,
      });
    }
  };

  const fetchAmlData = async () => {
    setAmlViewData({ loading: true, data: null, error: "" });
    try {
      const response = await AuthApiService.getAMLVerification(investor.email);
      setAmlViewData({
        loading: false,
        data: response.data || null,
        error: "",
      });
    } catch (error) {
      setAmlViewData({
        loading: false,
        data: null,
        error: error.message || "Failed to load AML data.",
      });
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
    { id: "projects", label: "Projects", icon: Building },
    { id: "investments", label: "Make Investment", icon: AedIcon },
    { id: "profits", label: "Transaction History", icon: TrendingUp },
    { id: "exit-amount", label: "Exit Amount", icon: TrendingUp },
    { id: "withdrawal", label: "Withdrawal", icon: CreditCard },
    { id: "meetings", label: "Meetings", icon: Video },
    { id: "kyc", label: "KYC Update", icon: Shield },
    { id: "aml", label: "AML Update", icon: Key },
    { id: "founder-messages", label: "Founder Messages", icon: Users },
    { id: "eternal-messages", label: "EternalShares Messages", icon: Building },
    { id: "financials", label: "Financials", icon: BarChart3 },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  // Rejection handling (KYC or AML) - top-level
  const kycRaw = (investor.kycStatus || "").toString().toLowerCase();
  const amlRaw = (amlServerStatus || "").toString().toLowerCase();
  const isRejected = kycRaw === "rejected" || amlRaw === "rejected";
  const isKycReturned = kycRaw === "returned";
  const restrictedTabsSet = useMemo(
    () =>
      new Set([
        "overview",
        "projects",
        "investments",
        "meetings",
        "founder-messages",
        "financials",
        "documents",
      ]),
    []
  );

  useEffect(() => {
    if (isRejected && restrictedTabsSet.has(activeTab)) {
      setActiveTab("kyc");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRejected, activeTab]);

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
            <Link to="/" aria-label="Go to Home" className="flex items-center">
              <img
                src={logo}
                alt="EternalShares logo"
                className="w-12 h-12 sm:w-14 sm:h-16 object-contain"
              />
            </Link>
            <h1 className="text-xl sm:text-2xl font-semibold">
              Investor Dashboard
            </h1>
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
            className={`lg:w-64 space-y-6 transition-all duration-300 ${mobileMenuOpen ? "block" : "hidden lg:block"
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
                        console.error(
                          "❌ Profile image failed to load:",
                          investor.profilePicture
                        );
                        // Fallback to initials
                        e.target.style.display = "none";
                        // Remove the broken image URL from state
                        setInvestor((prev) => ({
                          ...prev,
                          profilePicture: null,
                        }));
                      }}
                      onLoad={() => {
                        console.log("✅ Profile image loaded successfully");
                      }}
                      key={investor.profilePicture + Date.now()} // Force re-render when URL changes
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
                      if (isRejected && restrictedTabsSet.has(item.id)) {
                        setActiveTab("kyc");
                      } else {
                        setActiveTab(item.id);
                      }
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
          {/* Main Content */}
          <div
            className={`flex-1 min-w-0 ${mobileMenuOpen ? "hidden lg:block" : "block"
              }`}
          >
            {/* Page Header */}

            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  Investor Dashboard
                </h1>
                <p className="text-gray-600">Welcome back, {investor.name}</p>
              </div>
            </div>

            {isRejected && (
              <div className="mb-6 p-5 bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-300 rounded-xl flex flex-col sm:flex-row sm:items-center gap-3 animate-slide-down">
                <div className="flex items-center gap-3">
                  <X className="text-red-600 flex-shrink-0" size={20} />
                  <p className="text-red-800 font-medium">
                    Your invested amount will be refunded to the same
                    card/payment method you used within 5 to 7 working days. If
                    you don't receive it within that time, please contact
                    support.
                  </p>
                </div>
                <div className="sm:ml-auto flex gap-2">
                  <Link
                    to="/support"
                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors"
                  >
                    Contact Support
                  </Link>
                  <button
                    onClick={() =>
                      setActiveTab(kycRaw === "rejected" ? "kyc" : "aml")
                    }
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-semibold transition-colors"
                  >
                    Review {kycRaw === "rejected" ? "KYC" : "AML"}
                  </button>
                </div>
              </div>
            )}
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
                          {investor.profilePicture ? (
                            <img
                              src={investor.profilePicture}
                              alt="Profile"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                console.error(
                                  "❌ Profile image failed to load:",
                                  investor.profilePicture
                                );
                                // Fallback to initials
                                e.target.style.display = "none";
                                // Remove the broken image URL from state
                                setInvestor((prev) => ({
                                  ...prev,
                                  profilePicture: null,
                                }));
                              }}
                              onLoad={() => {
                                console.log(
                                  "✅ Profile image loaded successfully"
                                );
                              }}
                              key={investor.profilePicture + Date.now()} // Force re-render when URL changes
                            />
                          ) : (
                            <span className="text-white text-3xl font-bold">
                              {investor.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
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
                                className={`font-semibold ${profileData.data.passport_expiring_in < 180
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

            {activeTab === "projects" && (
              <div className="space-y-6 animate-fade-in">
                {/* Reuse the public Projects page content inside the dashboard layout */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
                  <Projects />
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
                        const projectStatus =
                          projectStatusMap[project.project_id];

                        // ✅ Use API data FIRST, fallback to project data only if API fails
                        const totalRaised =
                          projectStatus?.status === true
                            ? parseFloat(projectStatus.total_amount_raised) || 0
                            : parseFloat(project.total_amount_raised) || 0;

                        const totalRaising =
                          projectStatus?.status === true
                            ? parseFloat(projectStatus.total_amount_raising) ||
                            0
                            : parseFloat(project.total_amount_raising) || 0;

                        const progress =
                          totalRaising > 0
                            ? Math.min(
                              Math.round((totalRaised / totalRaising) * 100),
                              100
                            ) // ✅ Cap at 100%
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
                                Target:{" "}
                                <span className="inline-flex items-center">
                                  <AedIcon />
                                  {totalRaising.toLocaleString()}
                                </span>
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
                                    <span className="inline-flex items-center">
                                      <AedIcon />
                                      {totalRaised.toLocaleString()}
                                    </span>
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
                                  <AedIcon className="text-yellow-600 w-5 h-5" />
                                  <h4 className="font-semibold text-yellow-800">
                                    Financial Details
                                  </h4>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">
                                      Fundraising Goal:
                                    </span>
                                    <span className="font-semibold text-gray-800 inline-flex items-center">
                                      <AedIcon />{" "}
                                      {projectDetails.data.project.fund_raising_amount?.toLocaleString() ||
                                        "0"}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">
                                      Share Value:
                                    </span>
                                    <span className="font-semibold text-gray-800 inline-flex items-center">
                                      <AedIcon />{" "}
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
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">
                                      Profit (AED):
                                    </span>
                                    <span className="font-semibold text-gray-800 inline-flex items-center">
                                      <AedIcon />{" "}
                                      {(() => {
                                        const pid = projectDetails.data?.project?.project_id || projectDetails.selectedProjectId;
                                        const base = typeof projectProfits[pid] === 'number' ? projectProfits[pid] : 0;
                                        const used = typeof usedByProjectAllStatuses[pid] === 'number' ? usedByProjectAllStatuses[pid] : 0;
                                        const adj = Math.max(0, base - used);
                                        if (Number.isFinite(adj)) return adj.toLocaleString();
                                        return loadingProjectProfits ? 'Loading…' : '—';
                                      })()}
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">
                                      Withdrawn (AED):
                                    </span>
                                    <span className="font-semibold text-gray-800 inline-flex items-center">
                                      <AedIcon />{" "}
                                      {(() => {
                                        const pid = projectDetails.data?.project?.project_id || projectDetails.selectedProjectId;
                                        const fromHistory = withdrawnByProjectFromHistory[pid];
                                        if (typeof fromHistory === 'number' && fromHistory > 0) return fromHistory.toLocaleString();
                                        const apiVal = withdrawnProfits[pid];
                                        if (typeof apiVal === 'number') return apiVal.toLocaleString();
                                        return loadingWithdrawnProfits ? 'Loading…' : '—';
                                      })()}
                                    </span>
                                  </div>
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

                            {/* Lists Section */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                                    <ul className="space-y-2">
                                      {projectDetails.data.project.advantages.map(
                                        (advantage, index) => (
                                          <li
                                            key={index}
                                            className="flex items-start text-sm"
                                          >
                                            <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                                            <span className="text-green-700 leading-relaxed">
                                              {advantage}
                                            </span>
                                          </li>
                                        )
                                      )}
                                    </ul>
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
                                    <ul className="space-y-2">
                                      {projectDetails.data.project.challenges.map(
                                        (challenge, index) => (
                                          <li
                                            key={index}
                                            className="flex items-start text-sm"
                                          >
                                            <div className="w-2 h-2 bg-orange-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                                            <span className="text-orange-700 leading-relaxed">
                                              {challenge}
                                            </span>
                                          </li>
                                        )
                                      )}
                                    </ul>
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
                                    <ul className="space-y-2">
                                      {projectDetails.data.project.disadvantages.map(
                                        (disadvantage, index) => (
                                          <li
                                            key={index}
                                            className="flex items-start text-sm"
                                          >
                                            <div className="w-2 h-2 bg-red-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                                            <span className="text-red-700 leading-relaxed">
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
                                            <span className="font-bold text-yellow-600 inline-flex items-center gap-1">
                                              {stage.amount ? (
                                                <>
                                                  <AedIcon /> {stage.amount}
                                                </>
                                              ) : (
                                                "TBD"
                                              )}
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
                      <PieChart size={40} className="mx-auto mb-3 text-gray-300" />
                      <p className="text-gray-600">No investments in your portfolio</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left p-4 text-gray-600 font-semibold">Project Name</th>
                            <th className="text-left p-4 text-gray-600 font-semibold">Investment (AED)</th>
                            <th className="text-left p-4 text-gray-600 font-semibold">Share %</th>
                            <th className="text-left p-4 text-gray-600 font-semibold">
                              Profit (AED)
                            </th>
                            <th className="text-left p-4 text-gray-600 font-semibold">
                              Withdrawn (AED)
                            </th>
                            <th className="text-left p-4 text-gray-600 font-semibold">
                              Balance (AED)
                            </th>
                            <th className="text-left p-4 text-gray-600 font-semibold">Status</th>
                            <th className="text-left p-4 text-gray-600 font-semibold">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {investmentsData.data?.investments?.map((investment) => {
                            const totalAmount = investment.initial_amount +
                              investment.additional_investments.reduce((sum, add) => sum + add.amount, 0);

                            const project = dashboardData.data?.projects?.find(
                              (p) => p.project_id === investment.project_id
                            );

                            // Use proper project name or a clean display name
                            const projectName = project?.project_name || `Investment #${investmentsData.data?.investments?.indexOf(investment) + 1}`;

                            return (
                              <tr key={investment.project_id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                <td className="p-4 font-semibold text-gray-800">
                                  <div>
                                    <div className="font-semibold">{projectName}</div>
                                    {project?.category && (
                                      <div className="text-xs text-gray-500 mt-1">{project.category}</div>
                                    )}
                                  </div>
                                </td>
                                <td className="p-4 text-gray-700">
                                  <span className="inline-flex items-center">
                                    <AedIcon />
                                    {totalAmount.toLocaleString()}
                                  </span>
                                </td>
                                <td className="p-4 text-gray-700">{investment.total_share.toFixed(2)}%</td>
                                <td className="p-4">
                                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                    Active
                                  </span>
                                </td>
                                  <td className="p-4 text-gray-700">
                                    {(() => {
                                      const pid = investment.project_id;
                                      const base = typeof projectProfits[pid] === 'number' ? projectProfits[pid] : 0;
                                      if (Number.isFinite(base)) return base.toLocaleString();
                                      return loadingProjectProfits ? 'Loading…' : '—';
                                    })()}
                                  </td>
                                  <td className="p-4 text-gray-700">
                                    {(() => {
                                      const pid = investment.project_id;
                                      const fromHistory = withdrawnByProjectFromHistory[pid];
                                      if (typeof fromHistory === 'number' && fromHistory > 0) return fromHistory.toLocaleString();
                                      const apiVal = withdrawnProfits[pid];
                                      if (typeof apiVal === 'number') return apiVal.toLocaleString();
                                      return loadingWithdrawnProfits ? 'Loading…' : '—';
                                    })()}
                                  </td>
                                  <td className="p-4 text-gray-700">
                                    {(() => {
                                      const pid = investment.project_id;
                                      const base = typeof projectProfits[pid] === 'number' ? projectProfits[pid] : 0;
                                      let withdrawn = 0;
                                      const fromHistory = withdrawnByProjectFromHistory[pid];
                                      if (typeof fromHistory === 'number') withdrawn = fromHistory;
                                      else if (typeof withdrawnProfits[pid] === 'number') withdrawn = withdrawnProfits[pid];
                                      const bal = Math.max(0, base - withdrawn);
                                      if (Number.isFinite(bal)) return bal.toLocaleString();
                                      return (loadingProjectProfits || loadingWithdrawnProfits) ? 'Loading…' : '—';
                                    })()}
                                  </td>
                                <td className="p-4">
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => {
                                        handleGetProjectDetails(investment.project_id);
                                        setShowProjectModal(true);
                                      }}
                                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 transition-colors flex items-center"
                                    >
                                      <Eye size={14} className="mr-1" />
                                      View
                                    </button>
                                    {/* <button
                                      onClick={() => setProjectExit({
                                        showModal: true,
                                        projectId: investment.project_id, // Internal use only
                                        projectName: projectName,
                                        email: investor.email,
                                        email_confId: true,
                                        loading: false,
                                        message: "",
                                        success: false,
                                        error: ""
                                      })}
                                      className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200 transition-colors flex items-center"
                                    >
                                      <LogOut size={14} className="mr-1" />
                                      Exit
                                    </button> */}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
            {/* Document Session */}

            {activeTab === "documents" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-1 text-gray-800">Documents</h2>
                  <p className="text-sm text-gray-600 mb-4">
                    Project:{" "}
                    <span className="font-semibold">
                      {(() => {
                        if (!docsProjectId) return "Select a project";
                        const byApi = docsState.data?.project_name;
                        if (byApi) return byApi;
                        const proj = dashboardData.data?.projects?.find(
                          (p) => p.project_id === docsProjectId
                        );
                        return (
                          proj?.title || proj?.project_name || docsProjectId
                        );
                      })()}
                    </span>
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Project
                      </label>
                      <select
                        value={docsProjectId}
                        onChange={(e) => setDocsProjectId(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                      >
                        <option value="">Choose a project...</option>
                        {investmentsData.data?.investments?.map((inv) => {
                          const proj = dashboardData.data?.projects?.find(
                            (p) => p.project_id === inv.project_id
                          );
                          const label =
                            proj?.title ||
                            proj?.project_name ||
                            inv.project_name ||
                            inv.project_title ||
                            inv.project_id;
                          return (
                            <option key={inv.project_id} value={inv.project_id}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={() => {
                          if (!docsProjectId) return;
                          const userData = sessionStorage.getItem("user");
                          let emailParam = undefined;
                          if (userData) {
                            try {
                              const parsed = JSON.parse(userData);
                              if (parsed && parsed.email)
                                emailParam = parsed.email;
                            } catch {}
                          }
                          setDocsState((s) => ({
                            ...s,
                            loading: true,
                            error: "",
                          }));
                          AuthApiService.getInvestorDocumentsAndFinancials(
                            emailParam,
                            docsProjectId
                          )
                            .then((resp) =>
                              setDocsState({
                                loading: false,
                                data: resp || {},
                                error: "",
                              })
                            )
                            .catch((e) =>
                              setDocsState({
                                loading: false,
                                data: null,
                                error: e.message || "Failed to load",
                              })
                            );
                        }}
                        disabled={!docsProjectId || docsState.loading}
                        className="w-full md:w-auto px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg disabled:bg-gray-400"
                      >
                        {docsState.loading ? "Loading..." : "Load"}
                      </button>
                    </div>
                  </div>

                  {docsState.error && (
                    <div className="text-red-600 text-sm mb-4">
                      {docsState.error}
                    </div>
                  )}

                  {!docsProjectId ? (
                    <div className="text-gray-600">
                      Select a project to view documents and financials.
                    </div>
                  ) : docsState.loading ? (
                    <div className="text-gray-600">Loading...</div>
                  ) : !docsState.data ? (
                    <div className="text-gray-600">No data.</div>
                  ) : (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">
                          Documents
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {[
                            {
                              k: "court_agreement_founder",
                              label: "Court Agreement (Founder)",
                            },
                            {
                              k: "court_agreement_investor",
                              label: "Court Agreement (Investor)",
                            },
                            {
                              k: "founder_agreement",
                              label: "Founder Agreement",
                            },
                            {
                              k: "investment_agreement",
                              label: "Investment Agreement",
                            },
                            { k: "moa", label: "MOA" },
                            { k: "trade_license", label: "Trade License" },
                          ].map((it) => {
                            const raw = docsState.data[it.k];
                            let fileUrl = null;
                            if (raw) {
                              if (
                                /^https?:\/\//i.test(raw) ||
                                raw.includes("/")
                              ) {
                                fileUrl = getFileUrl(raw);
                              } else {
                                // Always use the authenticated viewer's email for path
                                let viewerEmail = "";
                                try {
                                  const ud = sessionStorage.getItem("user");
                                  if (ud) {
                                    const parsed = JSON.parse(ud);
                                    if (parsed?.email)
                                      viewerEmail = parsed.email;
                                  }
                                } catch {}
                                const pid =
                                  docsState.data?.project_id ||
                                  docsProjectId ||
                                  "";
                                const encoded = encodeURIComponent(raw);
                                const encEmail =
                                  encodeURIComponent(viewerEmail);
                                const encPid = encodeURIComponent(pid);
                                // Build new storage path under uploads/admin/agreements
                                fileUrl = `${AuthApiService.baseURL}/uploads/admin/agreements/${encEmail}/${encPid}/${encoded}`;
                              }
                            }
                            let fileType = "image";
                            if (fileUrl && /\.pdf($|\?)/i.test(fileUrl)) {
                              fileType = "pdf";
                            }
                            const fileName = fileUrl ? decodeURIComponent((fileUrl.split("/").pop() || "").split("?")[0]) : "";
                            return (
                              <button
                                key={it.k}
                                type="button"
                                disabled={!fileUrl}
                                onClick={() => {
                                  if (!fileUrl) return;
                                  setBankStatementModal({
                                    show: true,
                                    fileUrl,
                                    fileType,
                                  });
                                }}
                                className={`flex items-center justify-between bg-white border rounded-lg px-4 py-3 text-left w-full transition shadow-sm ${
                                  fileUrl
                                    ? "border-gray-200 hover:border-yellow-300 hover:shadow-md cursor-pointer"
                                    : "border-gray-100 cursor-not-allowed opacity-60"
                                }`}
                              >
                                <span className="flex items-center gap-3">
                                  {fileType === "pdf" ? (
                                    <FileText
                                      className="text-red-500"
                                      size={18}
                                    />
                                  ) : (
                                    <ImageIcon
                                      className="text-blue-500"
                                      size={18}
                                    />
                                  )}
                                  <span className="text-sm text-gray-800 font-medium">
                                    {it.label}
                                    {fileUrl ? (
                                      <span className="block text-xs text-gray-500 truncate max-w-[180px]">{fileName}</span>
                                    ) : null}
                                  </span>
                                </span>
                                {fileUrl ? (
                                  <span className="inline-flex items-center text-xs font-semibold text-yellow-700 bg-yellow-50 border border-yellow-200 px-2 py-1 rounded-md">
                                    View
                                  </span>
                                ) : (
                                  <span className="text-xs text-gray-400">
                                    Not available
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Financials Section */}
            {activeTab === "financials" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-1">
                    <h2 className="text-2xl font-bold text-gray-800">Financials</h2>
                    {(() => {
                      const list = Array.isArray(docsState.data?.monthly_financials) ? docsState.data.monthly_financials : [];
                      const totals = list.reduce((acc, r) => {
                        acc.income += Number(r.total_income || r.income || 0);
                        acc.expense += Number(r.total_expense || r.expense || 0);
                        return acc;
                      }, { income: 0, expense: 0 });
                      return (
                        <div className="text-xs">
                          <span className="mr-3 text-green-700 bg-green-50 border border-green-200 px-2 py-1 rounded inline-flex items-center">
                            <AedIcon className="w-3 h-3 mr-1" />
                            Income: <strong className="ml-1">{totals.income.toLocaleString()}</strong>
                          </span>
                          <span className="text-red-700 bg-red-50 border border-red-200 px-2 py-1 rounded inline-flex items-center">
                            <AedIcon className="w-3 h-3 mr-1" />
                            Expense: <strong className="ml-1">{totals.expense.toLocaleString()}</strong>
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Project: <span className="font-semibold">
                      {(() => {
                        if (!docsProjectId) return "Select a project";
                        const byApi = docsState.data?.project_name;
                        if (byApi) return byApi;
                        const proj = dashboardData.data?.projects?.find(p => p.project_id === docsProjectId);
                        return proj?.title || proj?.project_name || docsProjectId;
                      })()}
                    </span>
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Select Project</label>
                      <select
                        value={docsProjectId}
                        onChange={(e) => setDocsProjectId(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                      >
                        <option value="">Choose a project...</option>
                        {investmentsData.data?.investments?.map((inv) => {
                          const proj = dashboardData.data?.projects?.find(p => p.project_id === inv.project_id);
                          const label =
                            proj?.title ||
                            proj?.project_name ||
                            inv.project_name ||
                            inv.project_title ||
                            inv.project_id;
                          return (
                            <option key={inv.project_id} value={inv.project_id}>{label}</option>
                          );
                        })}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={() => {
                          if (!docsProjectId) return;
                          const userData = sessionStorage.getItem("user");
                          let emailParam = undefined;
                          if (userData) {
                            try {
                              const parsed = JSON.parse(userData);
                              if (parsed && parsed.email) emailParam = parsed.email;
                            } catch {}
                          }
                          setDocsState(s => ({...s, loading: true, error: ""}));
                          AuthApiService.getInvestorDocumentsAndFinancials(emailParam, docsProjectId)
                            .then((resp) => setDocsState({loading:false, data: resp || {}, error: ""}))
                            .catch((e) => setDocsState({loading:false, data:null, error: e.message || "Failed to load"}));
                        }}
                        disabled={!docsProjectId || docsState.loading}
                        className="w-full md:w-auto px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg disabled:bg-gray-400"
                      >
                        {docsState.loading ? 'Loading...' : 'Load'}
                      </button>
                    </div>
                  </div>

                  {docsState.error && (
                    <div className="text-red-600 text-sm mb-4">{docsState.error}</div>
                  )}

                  {!docsProjectId ? (
                    <div className="text-gray-600">Select a project to view financials.</div>
                  ) : docsState.loading ? (
                    <div className="text-gray-600">Loading...</div>
                  ) : !docsState.data ? (
                    <div className="text-gray-600">No data.</div>
                  ) : (
                    <div className="space-y-6">
                      {/* Monthly collapsible groups */}
                      {(() => {
                        const list = Array.isArray(docsState.data.monthly_financials) ? docsState.data.monthly_financials : [];
                        if (list.length === 0) return null;
                        // Group by provided month label, fallback to date YYYY-MM
                        const groups = new Map();
                        list.forEach((r) => {
                          const raw = r.month || r.date || '';
                          let key = raw;
                          if (!key) {
                            key = '';
                          }
                          if (!groups.has(key)) groups.set(key, []);
                          groups.get(key).push(r);
                        });
                        // Render each group as collapsible
                        return (
                          <div className="space-y-3">
                            {[...groups.entries()].map(([label, items], gi) => {
                              const totals = items.reduce((acc, it) => {
                                acc.income += Number(it.total_income || it.income || 0);
                                acc.expense += Number(it.total_expense || it.expense || 0);
                                return acc;
                              }, { income: 0, expense: 0 });
                              return (
                                <details key={gi} open className="group border border-gray-200 rounded-lg overflow-hidden bg-white">
                                  <summary className="w-full cursor-pointer list-none flex items-center justify-between px-4 py-2 bg-gray-50 hover:bg-gray-100">
                                    <span className="flex items-center gap-2 font-medium text-gray-800">
                                      <ChevronRight size={16} className="text-gray-500 transition-transform group-open:rotate-90" />
                                      {label || 'Unknown'}
                                    </span>
                                    <span className="text-xs text-gray-600">
                                      <span className="mr-3 text-green-700 inline-flex items-center">
                                        <AedIcon className="w-3 h-3 mr-1" />
                                        Income: <strong className="ml-1">{totals.income.toLocaleString()}</strong>
                                      </span>
                                      <span className="text-red-700 inline-flex items-center">
                                        <AedIcon className="w-3 h-3 mr-1" />
                                        Expense: <strong className="ml-1">{totals.expense.toLocaleString()}</strong>
                                      </span>
                                    </span>
                                  </summary>
                                  <div className="overflow-x-auto bg-gradient-to-br from-yellow-50 to-amber-50">
                                    <table className="w-full text-sm table-fixed">
                                      <thead className="bg-gray-50">
                                        <tr>
                                          <th className="px-3 py-2 text-left text-gray-600 w-4/12">Date</th>
                                          <th className="px-3 py-2 text-right text-gray-600 w-4/12">Income</th>
                                          <th className="px-3 py-2 text-right text-gray-600 w-4/12">Expense</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-gray-200 bg-white">
                                        {items.map((r, i) => (
                                          <tr key={i}>
                                            <td className="px-3 py-2 text-gray-900 whitespace-nowrap">{(r.date || r.month || '').toString().slice(0,10) || label}</td>
                                            <td className="px-3 py-2 text-right text-green-700 whitespace-nowrap">
                                              <span className="inline-flex items-center justify-end">
                                                <AedIcon className="w-3 h-3 mr-1" />
                                                {Number(r.total_income || r.income || 0).toLocaleString()}
                                              </span>
                                            </td>
                                            <td className="px-3 py-2 text-right text-red-700 whitespace-nowrap">
                                              <span className="inline-flex items-center justify-end">
                                                <AedIcon className="w-3 h-3 mr-1" />
                                                {Number(r.total_expense || r.expense || 0).toLocaleString()}
                                              </span>
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </details>
                              );
                            })}
                          </div>
                        );
                      })()}

                      {docsState.data.yearly_financials && (
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800 mb-2">
                            Yearly Financials
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 flex items-center justify-between">
                              <span className="text-sm text-gray-700">
                                Total Income
                              </span>
                              <span className="text-green-700 font-semibold inline-flex items-center">
                                <AedIcon className="w-3 h-3 mr-1" />
                                {Number(
                                  docsState.data.yearly_financials
                                    .total_income || 0
                                ).toLocaleString()}
                              </span>
                            </div>
                            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center justify-between">
                              <span className="text-sm text-gray-700">
                                Total Expenses
                              </span>
                              <span className="text-red-700 font-semibold inline-flex items-center">
                                <AedIcon className="w-3 h-3 mr-1" />
                                {Number(
                                  docsState.data.yearly_financials
                                    .total_expense || 0
                                ).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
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
                        className={`pb-3 px-4 font-medium transition-colors ${transactionView === "all"
                          ? "border-b-2 border-yellow-500 text-yellow-600"
                          : "text-gray-500 hover:text-gray-700"
                          }`}
                      >
                        All Transactions
                      </button>
                      <button
                        onClick={() => setTransactionView("by-project")}
                        className={`pb-3 px-4 font-medium transition-colors ${transactionView === "by-project"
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
                                              className={`px-2 py-1 rounded-full text-xs font-medium ${transaction.type ===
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
                                            className={`p-4 font-semibold text-sm ${transaction.amount >= 0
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
                                    <div className="text-lg font-bold text-red-600 inline-flex items-center">
                                      <AedIcon />{" "}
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
                                    <div className="text-lg font-bold text-green-600 inline-flex items-center">
                                      <AedIcon />{" "}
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
                                                className={`px-2 py-1 rounded-full text-xs font-medium ${transaction.type ===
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
                                              className={`p-4 font-semibold text-sm ${transaction.amount >= 0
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
                                    <div className="text-lg font-bold text-red-600 inline-flex items-center">
                                      <AedIcon />{" "}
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
                                    <div className="text-lg font-bold text-green-600 inline-flex items-center">
                                      <AedIcon />{" "}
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

            {activeTab === "exit-amount" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-6 text-gray-800">
                    Calculate Exit Amount & Check Status
                  </h2>

                  <div className="space-y-4">
                    {/* Project Selection */}
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <h3 className="text-lg font-semibold mb-4 text-gray-700">
                        Select Project to Calculate Exit Amount & Check Status
                      </h3>

                      {investmentsData.data?.investments?.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {investmentsData.data.investments.map((investment) => {
                            const project = dashboardData.data?.projects?.find(
                              (p) => p.project_id === investment.project_id
                            );
                            const projectName = project?.project_name || `Your Project`;
                            const totalInvestment = investment.initial_amount +
                              investment.additional_investments.reduce((sum, add) => sum + add.amount, 0);

                            return (
                              <div
                                key={investment.project_id}
                                className={`bg-white border-2 rounded-lg p-4 transition-all cursor-pointer transform hover:scale-105 ${exitAmountData.selectedProjectId === investment.project_id
                                  ? 'border-yellow-400 bg-yellow-50 shadow-md'
                                  : 'border-gray-200 hover:border-yellow-300'
                                  }`}
                                onClick={() => {
                                  // Set selected project
                                  setExitAmountData(prev => ({
                                    ...prev,
                                    selectedProjectId: investment.project_id,
                                    error: "",
                                    data: null
                                  }));

                                  // Fetch both exit amount AND status
                                  handleGetExitAmount(investment.project_id);
                                  handleCheckExitConfirmationStatus(investment.project_id);

                                  console.log('📋 Internal project ID selected:', investment.project_id);

                                }}
                              >
                                <div className="text-center">
                                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                                    <TrendingUp className="text-white" size={24} />
                                  </div>
                                  <h4 className="font-bold text-gray-800 text-sm mb-2 line-clamp-2">
                                    {projectName}
                                  </h4>
                                  <p className="text-xs text-gray-600 mb-3">
                                    Total Invested: <span className="font-semibold inline-flex items-center"><AedIcon /> {totalInvestment.toLocaleString()}</span>
                                  </p>
                                  <p className="text-xs text-gray-500 mb-3">
                                    Your Share: <span className="font-semibold text-green-600">{investment.total_share.toFixed(2)}%</span>
                                  </p>
                                  <div className="mt-2">
                                    <button className={`px-4 py-2 text-white text-sm rounded-lg transition-colors ${exitAmountData.selectedProjectId === investment.project_id
                                      ? 'bg-green-600 hover:bg-green-700'
                                      : 'bg-yellow-500 hover:bg-yellow-600'
                                      }`}>
                                      {exitAmountData.selectedProjectId === investment.project_id && exitAmountData.loading
                                        ? 'Calculating...'
                                        : 'Calculate & Check Status'
                                      }
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <TrendingUp size={48} className="mx-auto mb-3 text-gray-300" />
                          <p className="text-lg font-semibold mb-2">No Active Investments</p>
                          <p className="text-sm">You need to have active investments to calculate exit amounts.</p>
                        </div>
                      )}
                    </div>

                    {/* Loading State */}
                    {(exitAmountData.loading || exitConfirmationStatus.loading) && (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto mb-4"></div>
                        <p className="text-gray-600 font-medium">Calculating your exit amount and checking status...</p>
                        <p className="text-sm text-gray-500 mt-1">This may take a few moments</p>
                      </div>
                    )}

                    {/* Error State */}
                    {(exitAmountData.error || exitConfirmationStatus.error) && (
                      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                          <X className="text-red-600 flex-shrink-0" size={24} />
                          <div>
                            <p className="font-semibold text-red-800">Unable to Calculate</p>
                            <p className="text-red-700 text-sm mt-1">
                              {exitAmountData.error || exitConfirmationStatus.error}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Results Display */}
                    {exitAmountData.data && !exitAmountData.loading && (
                      <div className="space-y-6">
                        {/* Exit Amount Results */}
                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-6">
                          <div className="flex items-center gap-3 mb-6">
                            <CheckCircle className="text-green-600" size={28} />
                            <div>
                              <h3 className="text-xl font-bold text-green-800">
                                Exit Amount Calculated
                              </h3>
                              <p className="text-green-700 text-sm">Based on your current investment</p>
                            </div>
                          </div>

                          {/* Main Exit Amount */}
                          <div className="bg-white rounded-xl p-6 border-2 border-green-200 shadow-lg mb-4">
                            <div className="text-center">
                              <div className="text-sm text-green-600 font-semibold mb-2 uppercase tracking-wide">
                                Total Exit Amount
                              </div>
                              <div className="text-4xl font-bold text-green-700 inline-flex items-center justify-center gap-2">
                                <AedIcon className="w-8 h-8" />
                                {exitAmountData.data?.total_exit_amount?.toLocaleString() || 'N/A'}
                              </div>
                              <p className="text-green-600 text-sm mt-2">
                                This amount will be transferred to your registered bank account
                              </p>
                            </div>
                          </div>

                          {/* Breakdown */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            {/* Investment Amount */}
                            <div className="bg-white rounded-lg p-4 border border-green-200 text-center">
                              <div className="text-xs text-gray-500 font-semibold mb-1 uppercase tracking-wide">
                                Your Investment
                              </div>
                              <div className="text-lg font-bold text-gray-800 inline-flex items-center justify-center gap-1">
                                <AedIcon className="w-4 h-4" />
                                {(
                                  investmentsData.data?.investments?.find(
                                    inv => inv.project_id === exitAmountData.selectedProjectId
                                  )?.initial_amount +
                                  investmentsData.data?.investments?.find(
                                    inv => inv.project_id === exitAmountData.selectedProjectId
                                  )?.additional_investments.reduce((sum, add) => sum + add.amount, 0) || 0
                                ).toLocaleString()}
                              </div>
                            </div>

                            {/* Share Percentage */}
                            <div className="bg-white rounded-lg p-4 border border-green-200 text-center">
                              <div className="text-xs text-gray-500 font-semibold mb-1 uppercase tracking-wide">
                                Your Share
                              </div>
                              <div className="text-lg font-bold text-blue-600">
                                {investmentsData.data?.investments?.find(
                                  inv => inv.project_id === exitAmountData.selectedProjectId
                                )?.total_share.toFixed(2) || '0.00'}%
                              </div>
                            </div>

                            {/* Net Profit */}
                            {exitAmountData.data.net_profit && (
                              <div className="bg-white rounded-lg p-4 border border-green-200 text-center">
                                <div className="text-xs text-gray-500 font-semibold mb-1 uppercase tracking-wide">
                                  Net Profit
                                </div>
                                <div className="text-lg font-bold text-green-600 inline-flex items-center justify-center gap-1">
                                  <AedIcon className="w-4 h-4" />
                                  {exitAmountData.data.net_profit.toLocaleString()}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Exit Confirmation Status */}
                        {/* Exit Confirmation Status */}
                        {exitConfirmationStatus.data && !exitConfirmationStatus.loading && (
                          <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-purple-300 rounded-xl p-6">
                            <div className="flex items-center gap-3 mb-6">
                              <CheckCircle className="text-purple-600" size={28} />
                              <div>
                                <h3 className="text-xl font-bold text-purple-800">
                                  Exit Confirmation Status
                                </h3>
                                <p className="text-purple-700 text-sm">Current status of your exit request</p>
                              </div>
                            </div>

                            {/* Status Information */}
                            <div className="bg-white rounded-xl p-6 border-2 border-purple-200 shadow-lg mb-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="text-center">
                                  <div className="text-sm text-purple-600 font-semibold mb-2 uppercase tracking-wide">
                                    Exit Status
                                  </div>
                                  <div className={`text-2xl font-bold ${exitConfirmationStatus.data.exit_status === 'Approved'
                                      ? 'text-green-600'
                                      : exitConfirmationStatus.data.exit_status === 'Rejected'
                                        ? 'text-red-600'
                                        : 'text-yellow-600'
                                    }`}>
                                    {exitConfirmationStatus.data.exit_status || 'Pending'}
                                  </div>
                                </div>

                                <div className="text-center">
                                </div>
                              </div>
                            </div>

                            {/* Status Interpretation */}
                            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                              <h4 className="text-sm font-bold text-blue-800 mb-2">
                                What this status means:
                              </h4>
                              <ul className="text-xs text-blue-700 space-y-1">
                                <li>• <strong>Pending:</strong> Your exit request is waiting for admin approval</li>
                                <li>• <strong>Approved:</strong> Your exit has been approved and funds will be processed</li>
                                <li>• <strong>Rejected:</strong> Your exit request was not approved - check admin message for details</li>
                              </ul>
                            </div>

                            {/* SHOW BUTTON ONLY IF STATUS IS NOT PENDING */}
                            {exitConfirmationStatus.data.exit_status !== "Pending" && (
                              <div className="border-t border-green-200 pt-6">
                                <button
                                  onClick={() => {
                                    const selectedProjectId = exitAmountData.selectedProjectId;

                                    if (!selectedProjectId) {
                                      alert("Please select a project first by clicking on a project card above.");
                                      return;
                                    }

                                    const project = dashboardData.data?.projects?.find(
                                      p => p.project_id === selectedProjectId
                                    );

                                    setProjectExit({
                                      showModal: true,
                                      projectId: selectedProjectId,
                                      projectName: project?.project_name || "Selected Project",
                                      email: investor.email,
                                      email_confId: true,
                                      loading: false,
                                      message: "",
                                      success: false,
                                      error: "",
                                      hasPendingRequest: false
                                    });
                                  }}
                                  className="w-full px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center gap-3"
                                >
                                  <LogOut size={24} />
                                  Proceed with Project Exit
                                </button>
                                <p className="text-xs text-gray-600 text-center mt-3">
                                  By proceeding, you confirm the exit amount and initiate the withdrawal process
                                </p>
                              </div>
                            )}

                            {/* SHOW MESSAGE IF STATUS IS PENDING */}
                            {exitConfirmationStatus.data.exit_status === "Pending" && (
                              <div className="border-t border-green-200 pt-6">
                                <div className="p-4 bg-yellow-50 rounded-xl border-2 border-yellow-300">
                                  <div className="flex items-center gap-3">
                                    <Clock className="text-yellow-600" size={24} />
                                    <div>
                                      <h4 className="font-bold text-yellow-800">Exit Request Already Submitted</h4>
                                      <p className="text-sm text-yellow-600 mt-1">
                                        You already have a pending exit request. Please wait for admin approval.
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Information Box */}
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-blue-600 rounded-lg">
                          <Info className="text-white" size={20} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-blue-800 mb-2">
                            About Exit Amount & Status
                          </h4>
                          <ul className="text-xs text-blue-700 space-y-1">
                            <li>• Exit amount includes your initial investment plus accrued profits</li>
                            <li>• Calculated based on your current share percentage</li>
                            <li>• Status shows if your exit request is approved, pending, or rejected</li>
                            <li>• Funds are transferred to your registered bank account after approval</li>
                            <li>• Processing typically takes 3-5 business days after approval</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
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

                  {/* Quick Stats for Withdrawal */}
                  <div className="mb-6 grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="bg-lime-50 p-4 rounded-lg border border-lime-200">
                      <div className="text-lime-700 font-semibold">Total Profit</div>
                      <div className="text-xl md:text-2xl font-bold text-lime-600">
                        <span className="inline-flex items-center flex-wrap gap-1">
                          <AedIcon />{" "}
                          {totalProfitLoading ? 'Loading…' : (totalProfit || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <div className="text-green-800 font-semibold">Available Profit</div>
                      <div className="text-xl md:text-2xl font-bold text-green-600">
                        <span className="inline-flex items-center flex-wrap gap-1">
                          <AedIcon />{" "}
                          {totalProfitLoading ? 'Loading…' : Math.max(0, (totalProfit || 0) - (pendingWithdrawTotal + totalWithdrawn + pendingOptimistic)).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <div className="text-blue-800 font-semibold">Pending Withdrawals</div>
                      <div className="text-2xl font-bold text-blue-600">
                        <span className="inline-flex items-center">
                          <AedIcon /> {(pendingWithdrawTotal + pendingOptimistic).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <div className="text-yellow-800 font-semibold">Last Withdrawal</div>
                      <div className="text-lg font-bold text-yellow-600">
                        {lastWithdrawal ? (
                          <span className="inline-flex items-center">
                            <AedIcon /> {Number(lastWithdrawal.amount || 0).toLocaleString()}
                          </span>
                        ) : '-'}
                      </div>
                      <div className="text-xs text-yellow-700 mt-1">
                        {lastWithdrawal?.date ? (new Date(lastWithdrawal.date)).toLocaleString() : ''}
                      </div>
                    </div>

                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <div className="text-purple-800 font-semibold">Total Withdrawn</div>
                      <div className="text-2xl font-bold text-purple-600">
                        <span className="inline-flex items-center">
                          <AedIcon /> {Number(totalWithdrawn || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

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
                      <li>
                        • Minimum withdrawal amount:{" "}
                        <span className="inline-flex items-center">
                          <AedIcon /> 100
                        </span>
                      </li>
                      <li>• Bank transfer fees may apply</li>
                      <li>
                        • Ensure your KYC is verified for faster processing
                      </li>
                    </ul>
                    {/* Withdrawal History (moved here) */}
                    <div className="mt-4">
                      <button
                        onClick={() => {
                          setWithdrawalHistory((p) => ({ ...p, show: !p.show }));
                          if (!withdrawalHistory.show) { setHistoryPage(1); fetchDashboardWithdrawalHistory(); }
                        }}
                        aria-expanded={withdrawalHistory.show ? 'true' : 'false'}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-sm font-semibold transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${withdrawalHistory.show ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700' : 'bg-white text-blue-700 border-blue-300 hover:bg-blue-50'}`}
                      >
                        <span>{withdrawalHistory.show ? 'Hide Withdrawal History' : 'View Withdrawal History'}</span>
                        <span className={`transform transition-transform ${withdrawalHistory.show ? 'rotate-180' : ''}`}>▾</span>
                      </button>
                    </div>
                    {withdrawalHistory.show && (
                      <div className="mt-3 bg-white border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-blue-800">History</h4>
                          <select
                            value={withdrawalHistory.filter}
                            onChange={(e)=> { const v = e.target.value; setWithdrawalHistory((p)=> ({ ...p, filter: v })); setHistoryPage(1); fetchDashboardWithdrawalHistory(); }}
                            className="border rounded px-2 py-1 text-sm bg-white"
                          >
                            <option value="">All</option>
                            <option value="pending">Pending</option>
                            <option value="verified">Verified</option>
                            <option value="completed">Completed</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>
                        {withdrawalHistory.loading ? (
                          <p className="text-sm text-gray-600">Loading…</p>
                        ) : withdrawalHistory.error ? (
                          <p className="text-sm text-red-600">{withdrawalHistory.error}</p>
                        ) : withdrawalHistory.items.length === 0 ? (
                          <p className="text-sm text-gray-600">No withdrawal records.</p>
                        ) : (
                          <div>
                          <ul className="space-y-2">
                            {(() => {
                              const base = Array.isArray(withdrawalHistory.items) ? withdrawalHistory.items : [];
                              const withTs = base.map((it) => {
                                const raw = it.created_at || it.updated_at || '';
                                const needsZ = typeof raw === 'string' && !/[zZ]|[+-]\d{2}:?\d{2}/.test(raw);
                                const d = raw ? new Date(needsZ ? raw + 'Z' : raw) : null;
                                const ts = d && !isNaN(d.getTime()) ? d.getTime() : 0;
                                return { ...it, __ts: ts };
                              });
                              const sorted = withTs.sort((a, b) => b.__ts - a.__ts);
                              const totalPages = Math.max(1, Math.ceil(sorted.length / 7));
                              const currentPage = Math.min(historyPage, totalPages);
                              const start = (currentPage - 1) * 7;
                              const pageItems = sorted.slice(start, start + 7);
                              return pageItems.map((item, idx) => {
                                const s = (item.status || item.state || 'pending').toLowerCase();
                                const statusClass = s === 'completed' || s === 'complete'
                                  ? 'bg-green-100 text-green-700 border-green-200'
                                  : s === 'verified'
                                  ? 'bg-blue-100 text-blue-700 border-blue-200'
                                  : s === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
                                  : s === 'rejected'
                                  ? 'bg-red-100 text-red-700 border-red-200'
                                  : 'bg-gray-100 text-gray-700 border-gray-200';
                                return (
                                  <li key={idx} className="p-3 border rounded-lg flex items-center justify-between bg-white">
                                    <div className="flex items-center gap-3">
                                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border capitalize ${statusClass}`}>
                                        {s}
                                      </span>
                                      <span className="text-xs text-gray-500">
                                        {(() => {
                                          const raw = item.created_at || item.updated_at || '';
                                          if (!raw) return '';
                                          const needsZ = typeof raw === 'string' && !/[zZ]|[+-]\d{2}:?\d{2}/.test(raw);
                                          const d = new Date(needsZ ? raw + 'Z' : raw);
                                          if (isNaN(d.getTime())) return raw;
                                          return d.toLocaleString('en-GB', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit'
                                          });
                                        })()}
                                      </span>
                                    </div>
                                    <div className="text-right">
                                      {item.amount !== undefined && (
                                        <div className="font-semibold inline-flex items-center text-gray-800">
                                          <AedIcon /> {Number(item.amount || 0).toLocaleString()}
                                        </div>
                                      )}
                                      {item.withdraw_id && (
                                        <div className="text-gray-500 font-mono text-xs mt-0.5">{item.withdraw_id}</div>
                                      )}
                                    </div>
                                  </li>
                                );
                              });
                            })()}
                          </ul>
                          <div className="mt-3 flex items-center justify-between text-sm">
                            <button
                              onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                              className="px-3 py-1 rounded border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50"
                              disabled={historyPage <= 1}
                            >
                              Previous
                            </button>
                            <span className="text-gray-600">
                              Page {historyPage} of {Math.max(1, Math.ceil(((withdrawalHistory.items && withdrawalHistory.items.length) || 0) / HISTORY_PAGE_SIZE))}
                            </span>
                            <button
                              onClick={() => {
                                const max = Math.max(1, Math.ceil(((withdrawalHistory.items && withdrawalHistory.items.length) || 0) / HISTORY_PAGE_SIZE));
                                setHistoryPage((p) => (p < max ? p + 1 : p));
                              }}
                              className="px-3 py-1 rounded border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50"
                              disabled={historyPage >= Math.max(1, Math.ceil(((withdrawalHistory.items && withdrawalHistory.items.length) || 0) / HISTORY_PAGE_SIZE))}
                            >
                              Next
                            </button>
                          </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}

            {/* Withdrawal */}

            {/* Meetings Section */}
            {activeTab === "meetings" && (
              <div className="space-y-6 animate-fade-in">
                {/* Scheduled meetings */}
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg border border-gray-200 p-8 transform transition-all duration-300 hover:shadow-xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-blue-100 rounded-xl">
                      <Video className="text-blue-600" size={28} />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-gray-800">
                        Scheduled Meetings
                      </h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Upcoming Google Meet sessions with founders
                      </p>
                    </div>
                  </div>

                  {/* Meeting Join Status */}
                  {meetingJoin.message && (
                    <div
                      className={`mb-6 p-4 rounded-xl flex items-center gap-3 animate-slide-down ${meetingJoin.success
                        ? "bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-2 border-green-300"
                        : "bg-gradient-to-r from-red-50 to-rose-50 text-red-700 border-2 border-red-300"
                        }`}
                    >
                      {meetingJoin.success ? (
                        <CheckCircle className="flex-shrink-0" size={20} />
                      ) : (
                        <X className="flex-shrink-0" size={20} />
                      )}
                      <p className="font-medium">{meetingJoin.message}</p>
                    </div>
                  )}

                  {scheduledMeetings.loading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mr-3"></div>
                      <span className="text-gray-600 font-medium">
                        Loading meetings...
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-end mb-4">
                        <div>
                          <select
                            value={meetingProject}
                            onChange={(e) => setMeetingProject(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                          >
                            <option value="all">All projects</option>
                            {(() => {
                              const base = Array.isArray(
                                scheduledMeetings.data?.meetings
                              )
                                ? scheduledMeetings.data.meetings
                                : Array.isArray(scheduledMeetings.data?.history)
                                  ? scheduledMeetings.data.history
                                  : Array.isArray(scheduledMeetings.data?.data)
                                    ? scheduledMeetings.data.data
                                    : [];
                              const ids = Array.from(
                                new Set(
                                  base
                                    .map(
                                      (x) =>
                                        x?.project_id || x?.projectId || x?.id
                                    )
                                    .filter(Boolean)
                                )
                              );
                              return ids
                                .sort((a, b) =>
                                  String(a).localeCompare(String(b))
                                )
                                .map((pid) => {
                                  const proj =
                                    dashboardData.data?.projects?.find(
                                      (p) => p.project_id === pid
                                    );
                                  const label =
                                    proj?.title || proj?.project_name || pid;
                                  return (
                                    <option key={pid} value={pid}>
                                      {label}
                                    </option>
                                  );
                                });
                            })()}
                          </select>
                        </div>
                        <div>
                          <select
                            value={meetingSort}
                            onChange={(e) => setMeetingSort(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                          >
                            <option value="upcoming">Upcoming date</option>
                            <option value="newest">Newest first</option>
                          </select>
                        </div>
                      </div>
                      {(Array.isArray(
                        scheduledMeetings.data &&
                        (scheduledMeetings.data.meetings ||
                          scheduledMeetings.data.history ||
                          scheduledMeetings.data.data)
                      )
                        ? scheduledMeetings.data.meetings ||
                        scheduledMeetings.data.history ||
                        scheduledMeetings.data.data
                        : []
                      )
                        .filter((m) => {
                          if (meetingProject === "all") return true;
                          const pid = m?.project_id || m?.projectId || m?.id;
                          return String(pid) === String(meetingProject);
                        })
                        .slice()
                        .sort((a, b) => {
                          const getWhen = (x) =>
                            x?.scheduled_at ||
                            x?.when ||
                            x?.created_at ||
                            x?.updated_at;
                          const wa = getWhen(a);
                          const wb = getWhen(b);
                          const da = wa
                            ? new Date(
                              typeof wa === "string" &&
                                !/[zZ]|[+-]\d{2}:?\d{2}/.test(wa)
                                ? wa + "Z"
                                : wa
                            )
                            : null;
                          const db = wb
                            ? new Date(
                              typeof wb === "string" &&
                                !/[zZ]|[+-]\d{2}:?\d{2}/.test(wb)
                                ? wb + "Z"
                                : wb
                            )
                            : null;
                          if (meetingSort === "newest") {
                            if (da && db) return db - da;
                            if (da) return -1;
                            if (db) return 1;
                            return 0;
                          }
                          // default 'upcoming'
                          if (da && db) return da - db;
                          if (da) return -1;
                          if (db) return 1;
                          return 0;
                        })
                        .map((m, idx) => {
                          const link =
                            m.meet_link || m.link || m.meeting_link || m.url;
                          const pid = m.project_id || m.projectId || m.id;
                          const title =
                            m.title ||
                            m.topic ||
                            `Project ${pid?.substring?.(0, 8) || ""}`;
                          const when =
                            m.scheduled_at ||
                            m.when ||
                            m.created_at ||
                            m.updated_at;
                          const description = m.description || m.notes || "";
                          const host =
                            m.host_name || m.founder_name || "Founder";

                          if (!link) return null;

                          // Safe date parsing to avoid "Invalid Date" for countdown
                          const parsedWhen = when
                            ? new Date(
                              typeof when === "string" &&
                                !/[zZ]|[+-]\d{2}:?\d{2}/.test(when)
                                ? when + "Z"
                                : when
                            )
                            : null;
                          const meetingDateSafe =
                            parsedWhen && !isNaN(parsedWhen.getTime())
                              ? parsedWhen
                              : null;
                          const now = new Date();
                          const timeUntil = meetingDateSafe
                            ? Math.floor((meetingDateSafe - now) / (1000 * 60))
                            : null;
                          const isUpcoming =
                            typeof timeUntil === "number" && timeUntil > 0;
                          const isLive =
                            typeof timeUntil === "number" &&
                            timeUntil >= -30 &&
                            timeUntil <= 15;

                          return (
                            <div
                              key={`${pid || idx}`}
                              className="bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-xl transition-all duration-300 transform hover:scale-102 animate-scale-in"
                              style={{ animationDelay: `${idx * 100}ms` }}
                            >
                              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h3 className="font-bold text-xl text-gray-900">
                                      {title}
                                    </h3>
                                    {isLive && (
                                      <span className="px-3 py-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full font-bold animate-pulse flex items-center gap-1">
                                        <span className="w-2 h-2 bg-white rounded-full animate-ping"></span>
                                        LIVE
                                      </span>
                                    )}
                                  </div>

                                  <div className="space-y-2 mt-3">
                                    {when && (
                                      <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <Globe
                                          size={14}
                                          className="text-gray-400"
                                        />
                                        <span className="font-medium">
                                          Scheduled:
                                        </span>
                                        <span className="text-gray-700">
                                          {(() => {
                                            const d = when
                                              ? new Date(
                                                typeof when === "string" &&
                                                  !/[zZ]|[+-]\\d{2}:?\\d{2}/.test(
                                                    when
                                                  )
                                                  ? when + "Z"
                                                  : when
                                              )
                                              : null;
                                            if (d && !isNaN(d.getTime())) {
                                              return d.toLocaleString(
                                                undefined,
                                                {
                                                  weekday: "short",
                                                  month: "short",
                                                  day: "numeric",
                                                  hour: "2-digit",
                                                  minute: "2-digit",
                                                }
                                              );
                                            }
                                            return String(when || "-");
                                          })()}
                                        </span>
                                      </div>
                                    )}

                                    {/* Duration removed as requested */}

                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                      <User
                                        size={14}
                                        className="text-gray-400"
                                      />
                                      <span className="font-medium">Host:</span>
                                      <span className="text-gray-700">
                                        {host}
                                      </span>
                                    </div>

                                    {description && (
                                      <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                        <p className="text-sm text-blue-900 italic">
                                          {description}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="flex flex-col gap-2">
                                  {isUpcoming && timeUntil !== null && (
                                    <div className="px-3 py-2 bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300 rounded-xl text-center">
                                      <p className="text-xs font-semibold text-yellow-700 uppercase">
                                        Starts In
                                      </p>
                                      <p className="text-lg font-bold text-yellow-900">
                                        {timeUntil > 60
                                          ? `${Math.floor(timeUntil / 60)}h ${timeUntil % 60
                                          }m`
                                          : `${timeUntil}m`}
                                      </p>
                                    </div>
                                  )}
                                  <span className="px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 text-green-800 text-sm rounded-xl font-bold text-center">
                                    Upcoming
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-col sm:flex-row gap-3 mt-4 pt-4 border-t-2 border-gray-100">
                                <a
                                  href={link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() =>
                                    handleJoinMeeting(pid, title, link)
                                  }
                                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-base hover:from-blue-700 hover:to-indigo-700 text-center transition-all duration-300 font-bold flex items-center justify-center gap-3 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
                                  disabled={meetingJoin.loading}
                                >
                                  {meetingJoin.loading ? (
                                    <>
                                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                      <span>Joining...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Video size={20} />
                                      <span>Join Meeting Now</span>
                                    </>
                                  )}
                                </a>
                              </div>
                            </div>
                          );
                        })}

                      {!(
                        Array.isArray(scheduledMeetings.data?.meetings) ||
                        Array.isArray(scheduledMeetings.data?.history) ||
                        Array.isArray(scheduledMeetings.data?.data)
                      ) && (
                          <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-white rounded-2xl border-2 border-dashed border-gray-300">
                            <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                              <Video size={40} className="text-gray-400" />
                            </div>
                            <p className="text-gray-700 font-semibold text-lg">
                              No scheduled meetings
                            </p>
                            <p className="text-sm text-gray-500 mt-2">
                              Meetings will appear here when scheduled by founders
                            </p>
                          </div>
                        )}
                    </div>
                  )}
                </div>

                {/* Meeting history */}
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg border border-gray-200 p-8 transform transition-all duration-300 hover:shadow-xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-purple-100 rounded-xl">
                      <BarChart3 className="text-purple-600" size={28} />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-gray-800">
                        Meeting History
                      </h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Your Google Meet attendance records
                      </p>
                    </div>
                  </div>

                  {meetingHistory.loading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600 mr-3"></div>
                      <span className="text-gray-600 font-medium">
                        Loading history...
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-end mb-2">
                        <div>
                          <select
                            value={historyProject}
                            onChange={(e) => setHistoryProject(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                          >
                            <option value="all">All projects</option>
                            {(() => {
                              const base = Array.isArray(
                                meetingHistory.data?.history
                              )
                                ? meetingHistory.data.history
                                : Array.isArray(meetingHistory.data?.data)
                                  ? meetingHistory.data.data
                                  : Array.isArray(meetingHistory.data?.meetings)
                                    ? meetingHistory.data.meetings
                                    : [];
                              const ids = Array.from(
                                new Set(
                                  base
                                    .map(
                                      (x) =>
                                        x?.project_id || x?.projectId || x?.id
                                    )
                                    .filter(Boolean)
                                )
                              );
                              return ids
                                .sort((a, b) =>
                                  String(a).localeCompare(String(b))
                                )
                                .map((pid) => {
                                  const proj =
                                    dashboardData.data?.projects?.find(
                                      (p) => p.project_id === pid
                                    );
                                  const label =
                                    proj?.title || proj?.project_name || pid;
                                  return (
                                    <option key={pid} value={pid}>
                                      {label}
                                    </option>
                                  );
                                });
                            })()}
                          </select>
                        </div>
                        <div>
                          <select
                            value={historySort}
                            onChange={(e) => setHistorySort(e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                          >
                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>
                          </select>
                        </div>
                      </div>
                      {(Array.isArray(meetingHistory.data?.history)
                        ? meetingHistory.data.history
                        : Array.isArray(meetingHistory.data?.data)
                          ? meetingHistory.data.data
                          : Array.isArray(meetingHistory.data?.meetings)
                            ? meetingHistory.data.meetings
                            : []
                      )
                        .filter((h) => {
                          if (historyProject === "all") return true;
                          const pid = h?.project_id || h?.projectId || h?.id;
                          return String(pid) === String(historyProject);
                        })
                        .slice()
                        .sort((a, b) => {
                          const getWhen = (x) =>
                            x?.joined_at || x?.created_at || x?.updated_at;
                          const wa = getWhen(a);
                          const wb = getWhen(b);
                          const da = wa
                            ? new Date(
                              typeof wa === "string" &&
                                !/[zZ]|[+-]\d{2}:?\d{2}/.test(wa)
                                ? wa + "Z"
                                : wa
                            )
                            : null;
                          const db = wb
                            ? new Date(
                              typeof wb === "string" &&
                                !/[zZ]|[+-]\d{2}:?\d{2}/.test(wb)
                                ? wb + "Z"
                                : wb
                            )
                            : null;
                          const pa = (
                            a?.project_id ||
                            a?.projectId ||
                            a?.id ||
                            ""
                          )
                            .toString()
                            .toLowerCase();
                          const pb = (
                            b?.project_id ||
                            b?.projectId ||
                            b?.id ||
                            ""
                          )
                            .toString()
                            .toLowerCase();
                          if (historySort === "project_asc")
                            return pa.localeCompare(pb);
                          if (historySort === "project_desc")
                            return pb.localeCompare(pa);
                          if (historySort === "oldest") {
                            if (da && db) return da - db;
                            if (da) return -1;
                            if (db) return 1;
                            return 0;
                          }
                          if (da && db) return db - da;
                          if (da) return 1;
                          if (db) return -1;
                          return 0;
                        })
                        .map((h, idx) => {
                          const _jn = h.joined_at || h.created_at || null;
                          const joinedAt = _jn
                            ? new Date(
                              typeof _jn === "string" &&
                                !/[zZ]|[+-]\d{2}:?\d{2}/.test(_jn)
                                ? _jn + "Z"
                                : _jn
                            )
                            : null;
                          const _pid = h?.project_id || h?.projectId || h?.id;
                          const projectsList =
                            dashboardData &&
                              dashboardData.data &&
                              Array.isArray(dashboardData.data.projects)
                              ? dashboardData.data.projects
                              : [];
                          const projName = projectsList.find(
                            (p) => String(p?.project_id) === String(_pid)
                          )?.project_name;
                          const title =
                            h?.title ||
                            h?.topic ||
                            h?.project_name ||
                            projName ||
                            "Meeting";

                          return (
                            <div
                              key={idx}
                              className="bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-xl p-5 hover:border-purple-300 hover:shadow-lg transition-all duration-300 transform hover:scale-102 animate-scale-in"
                              style={{ animationDelay: `${idx * 80}ms` }}
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="flex-1 min-w-0 space-y-2">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-bold text-lg text-gray-900 truncate">
                                      {title}
                                    </h3>
                                  </div>

                                  {joinedAt && (
                                    <div className="flex items-center gap-2">
                                      <Globe
                                        size={16}
                                        className="text-gray-400 flex-shrink-0"
                                      />
                                      <span className="text-sm font-semibold text-gray-600">
                                        Joined:
                                      </span>
                                      <span className="text-sm text-gray-900">
                                        {joinedAt.toLocaleString(undefined, {
                                          month: "short",
                                          day: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </span>
                                    </div>
                                  )}

                                  {h.email && (
                                    <div className="flex items-center gap-2">
                                      <User
                                        size={16}
                                        className="text-gray-400 flex-shrink-0"
                                      />
                                      <span className="text-sm font-semibold text-gray-600">
                                        Email:
                                      </span>
                                      <span className="text-sm text-gray-900 truncate">
                                        {h.email}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center gap-3">
                                  {h.joined ? (
                                    <div className="px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl flex items-center gap-2">
                                      <CheckCircle
                                        size={18}
                                        className="text-green-600"
                                      />
                                      <span className="text-sm font-bold text-green-700">
                                        Attended
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="px-4 py-2 bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 rounded-xl flex items-center gap-2">
                                      <X size={18} className="text-gray-600" />
                                      <span className="text-sm font-bold text-gray-700">
                                        Missed
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                      {!(
                        (Array.isArray(meetingHistory.data?.history) &&
                          meetingHistory.data.history.length) ||
                        (Array.isArray(meetingHistory.data?.data) &&
                          meetingHistory.data.data.length) ||
                        (Array.isArray(meetingHistory.data?.meetings) &&
                          meetingHistory.data.meetings.length)
                      ) && (
                          <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-white rounded-2xl border-2 border-dashed border-gray-300">
                            <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                              <BarChart3 size={40} className="text-gray-400" />
                            </div>
                            <p className="text-gray-700 font-semibold text-lg">
                              No meeting history yet
                            </p>
                            <p className="text-sm text-gray-500 mt-2">
                              Your attendance records will appear here
                            </p>
                          </div>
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
                            : investor.kycStatus === "Returned"
                            ? "text-indigo-700"
                              : "text-red-600"
                        }
                      >
                        {investor.kycStatus}
                      </span>
                    </h3>

                    {investor.kycStatus === 'Returned' && (
                      <div className="p-3 rounded-lg mb-4 bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Your KYC was returned by the admin. Please re-upload your Passport document and submit again.
                      </div>
                    )}

                    {otpModal.show && (
                      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl p-6 w-full max-w-sm">
                          <div className="flex justify-between items-center mb-3">
                            <h4 className="text-lg font-semibold text-gray-800">
                              Verify OTP
                            </h4>
                            <button
                              onClick={() =>
                                setOtpModal((p) => ({ ...p, show: false }))
                              }
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <X size={20} />
                            </button>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">
                                Email
                              </label>
                              <input
                                value={otpModal.email}
                                readOnly
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-700"
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-1">
                                OTP
                              </label>
                              <input
                                value={otpModal.otp}
                                onChange={(e) =>
                                  setOtpModal((p) => ({
                                    ...p,
                                    otp: e.target.value,
                                  }))
                                }
                                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                placeholder="Enter 6-digit code"
                              />
                            </div>
                            {otpModal.error && (
                              <div className="text-sm text-red-600">
                                {otpModal.error}
                              </div>
                            )}
                            <div className="flex gap-2">
                              <button
                                onClick={sendEditOtp}
                                disabled={otpModal.sending}
                                className="px-3 py-2 bg-gray-100 text-gray-800 rounded-lg text-sm"
                              >
                                {otpModal.sending ? "Sending..." : "Send OTP"}
                              </button>
                              <button
                                onClick={resendEditOtp}
                                disabled={otpModal.sending}
                                className="px-3 py-2 bg-gray-100 text-gray-800 rounded-lg text-sm"
                              >
                                Resend
                              </button>
                              <button
                                onClick={verifyEditOtp}
                                disabled={otpModal.verifying || !otpModal.otp}
                                className="ml-auto px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
                              >
                                {otpModal.verifying ? "Verifying..." : "Verify"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {(submittedKyc && investor.kycStatus !== 'Returned') ? (
                      <div>
                        {(investor.kycStatus === 'Returned') && (
                          <div className="p-3 rounded-lg mb-4 bg-indigo-50 text-indigo-700 border border-indigo-200">
                            Your KYC was returned by the admin. Please re-upload your Passport document and submit again.
                          </div>
                        )}
                        {kycStatus.message && (
                          <div
                            className={`p-3 rounded-lg mb-4 ${kycStatus.success
                              ? "bg-green-50 text-green-700 border border-green-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                              }`}
                          >
                            {kycStatus.message}
                          </div>
                        )}

                        <div className="space-y-6 mt-4">
                          <div className="border rounded-xl p-4 bg-white">
                            <h4 className="text-lg font-semibold mb-3 text-gray-800">
                              Submitted Passport Information
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                              <div>
                                <span className="font-medium">Email: </span>
                                <span>{submittedKyc.email}</span>
                              </div>
                              <div>
                                <span className="font-medium">
                                  Passport Number:{" "}
                                </span>
                                <span>{submittedKyc.passportNumber}</span>
                              </div>
                              <div>
                                <span className="font-medium">
                                  Passport Expiry:{" "}
                                </span>
                                <span>{submittedKyc.passportExpiry}</span>
                              </div>
                              <div>
                                <span className="font-medium">
                                  Passport Document:{" "}
                                </span>
                                <span>
                                  {submittedKyc.passportDocName || "-"}
                                </span>
                                {(submittedKyc.passportDataUrl ||
                                  submittedKyc.passportPreviewUrl) && (
                                    <div className="mt-2">
                                      {submittedKyc.passportDocName &&
                                        submittedKyc.passportDocName
                                          .toLowerCase()
                                          .endsWith(".pdf") ? (
                                        <div
                                          className="cursor-pointer group bg-gray-50 p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-all"
                                          onClick={() =>
                                            setBankStatementModal({
                                              show: true,
                                              fileUrl:
                                                submittedKyc.passportDataUrl ||
                                                submittedKyc.passportPreviewUrl,
                                              fileType: "pdf",
                                            })
                                          }
                                        >
                                          <div className="flex items-center gap-3">
                                            <FileText
                                              size={24}
                                              className="text-red-500"
                                            />
                                            <div className="flex-1">
                                              <p className="text-sm font-medium text-gray-800">
                                                {submittedKyc.passportDocName}
                                              </p>
                                              <p className="text-xs text-gray-500">
                                                Click to view PDF
                                              </p>
                                            </div>
                                            <Eye
                                              size={16}
                                              className="text-gray-400 group-hover:text-blue-500"
                                            />
                                          </div>
                                        </div>
                                      ) : (
                                        <div
                                          className="mt-1 relative inline-block overflow-hidden group cursor-pointer"
                                          onClick={() =>
                                            setBankStatementModal({
                                              show: true,
                                              fileUrl:
                                                submittedKyc.passportDataUrl ||
                                                submittedKyc.passportPreviewUrl,
                                              fileType: "image",
                                            })
                                          }
                                        >
                                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center z-10">
                                            <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 bg-yellow-500 text-white px-4 py-2 rounded-lg font-bold shadow-lg flex items-center gap-2">
                                              <Eye size={16} />
                                              Click to View Full Size
                                            </div>
                                          </div>
                                          <img
                                            src={
                                              submittedKyc.passportDataUrl ||
                                              submittedKyc.passportPreviewUrl
                                            }
                                            alt="Passport Document Preview"
                                            className="w-full h-auto max-h-40 object-contain"
                                          />
                                        </div>
                                      )}
                                    </div>
                                  )}
                              </div>
                            </div>
                          </div>

                          <div className="border rounded-xl p-4 bg-white">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-lg font-semibold text-gray-800">
                                Submitted Banking Information
                              </h4>
                              {!bankEdit.enabled && (
                                <button
                                  onClick={() => openOtpModal("bank")}
                                  className="text-sm text-blue-700 font-medium hover:underline"
                                >
                                  Edit (OTP)
                                </button>
                              )}
                            </div>
                            {bankEdit.enabled ? (
                              <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      Account Name
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={bankForm.bankAccountName}
                                      onChange={(e) =>
                                        setBankForm((p) => ({
                                          ...p,
                                          bankAccountName: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      Account Number
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={bankForm.bankAccountNumber}
                                      onChange={(e) =>
                                        setBankForm((p) => ({
                                          ...p,
                                          bankAccountNumber: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      Bank Name
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={bankForm.bankName}
                                      onChange={(e) =>
                                        setBankForm((p) => ({
                                          ...p,
                                          bankName: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      IBAN
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={bankForm.ibanNumber}
                                      onChange={(e) =>
                                        setBankForm((p) => ({
                                          ...p,
                                          ibanNumber: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      SWIFT Code
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={bankForm.swiftCode}
                                      onChange={(e) =>
                                        setBankForm((p) => ({
                                          ...p,
                                          swiftCode: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      IFSC Code
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={bankForm.ifscCode}
                                      onChange={(e) =>
                                        setBankForm((p) => ({
                                          ...p,
                                          ifscCode: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={saveBankChanges}
                                    disabled={bankEdit.loading}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
                                  >
                                    {bankEdit.loading
                                      ? "Saving..."
                                      : "Save Changes"}
                                  </button>
                                  <button
                                    onClick={() =>
                                      setBankEdit({
                                        enabled: false,
                                        loading: false,
                                      })
                                    }
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                                <div>
                                  <span className="font-medium">
                                    Account Name:{" "}
                                  </span>
                                  <span>{submittedKyc.bankAccountName}</span>
                                </div>
                                <div>
                                  <span className="font-medium">
                                    Account Number:{" "}
                                  </span>
                                  <span>{submittedKyc.bankAccountNumber}</span>
                                </div>
                                <div>
                                  <span className="font-medium">
                                    Bank Name:{" "}
                                  </span>
                                  <span>{submittedKyc.bankName}</span>
                                </div>
                                <div>
                                  <span className="font-medium">IBAN: </span>
                                  <span>{submittedKyc.ibanNumber || "-"}</span>
                                </div>
                                <div>
                                  <span className="font-medium">
                                    SWIFT Code:{" "}
                                  </span>
                                  <span>{submittedKyc.swiftCode}</span>
                                </div>
                                <div>
                                  <span className="font-medium">
                                    IFSC Code:{" "}
                                  </span>
                                  <span>{submittedKyc.ifscCode || "-"}</span>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="border rounded-xl p-4 bg-white">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-lg font-semibold text-gray-800">
                                Submitted Nominee Information
                              </h4>
                              {!nomineeEdit.enabled && (
                                <button
                                  onClick={() => openOtpModal("nominee")}
                                  className="text-sm text-blue-700 font-medium hover:underline"
                                >
                                  Edit (OTP)
                                </button>
                              )}
                            </div>
                            {nomineeEdit.enabled ? (
                              <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      Name
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={nomineeForm.nomineeName}
                                      onChange={(e) =>
                                        setNomineeForm((p) => ({
                                          ...p,
                                          nomineeName: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      Date of Birth
                                    </label>
                                    <input
                                      type="date"
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={nomineeForm.nomineeDob}
                                      onChange={(e) =>
                                        setNomineeForm((p) => ({
                                          ...p,
                                          nomineeDob: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      Mobile
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={nomineeForm.nomineeMobile}
                                      onChange={(e) =>
                                        setNomineeForm((p) => ({
                                          ...p,
                                          nomineeMobile: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      Email
                                    </label>
                                    <input
                                      type="email"
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={nomineeForm.nomineeEmail}
                                      onChange={(e) =>
                                        setNomineeForm((p) => ({
                                          ...p,
                                          nomineeEmail: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div className="md:col-span-2">
                                    <label className="block text-sm text-gray-600 mb-1">
                                      Address
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={nomineeForm.nomineeAddress}
                                      onChange={(e) =>
                                        setNomineeForm((p) => ({
                                          ...p,
                                          nomineeAddress: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      ID Number
                                    </label>
                                    <input
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      value={nomineeForm.nomineeIdNumber}
                                      onChange={(e) =>
                                        setNomineeForm((p) => ({
                                          ...p,
                                          nomineeIdNumber: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-sm text-gray-600 mb-1">
                                      ID Document (optional)
                                    </label>
                                    <input
                                      type="file"
                                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                                      onChange={(e) =>
                                        setNomineeForm((p) => ({
                                          ...p,
                                          nomineeIdDocFile:
                                            e.target.files && e.target.files[0]
                                              ? e.target.files[0]
                                              : null,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <button
                                    onClick={saveNomineeChanges}
                                    disabled={nomineeEdit.loading}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
                                  >
                                    {nomineeEdit.loading
                                      ? "Saving..."
                                      : "Save Changes"}
                                  </button>
                                  <button
                                    onClick={() =>
                                      setNomineeEdit({
                                        enabled: false,
                                        loading: false,
                                      })
                                    }
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                                <div>
                                  <span className="font-medium">Name: </span>
                                  <span>{submittedKyc.nomineeName}</span>
                                </div>
                                <div>
                                  <span className="font-medium">
                                    Date of Birth:{" "}
                                  </span>
                                  <span>{submittedKyc.nomineeDob}</span>
                                </div>
                                <div>
                                  <span className="font-medium">Mobile: </span>
                                  <span>
                                    {submittedKyc.nomineeMobile || "-"}
                                  </span>
                                </div>
                                <div>
                                  <span className="font-medium">Email: </span>
                                  <span>
                                    {submittedKyc.nomineeEmail || "-"}
                                  </span>
                                </div>
                                <div className="md:col-span-2">
                                  <span className="font-medium">Address: </span>
                                  <span>
                                    {submittedKyc.nomineeAddress || "-"}
                                  </span>
                                </div>
                                <div>
                                  <span className="font-medium">
                                    ID Number:{" "}
                                  </span>
                                  <span>{submittedKyc.nomineeIdNumber}</span>
                                </div>
                                <div>
                                  <span className="font-medium">
                                    ID Document:{" "}
                                  </span>
                                  <span>
                                    {submittedKyc.nomineeIdDocName || "-"}
                                  </span>
                                  {(submittedKyc.nomineeDataUrl ||
                                    submittedKyc.nomineePreviewUrl) && (
                                      <div className="mt-2">
                                        {submittedKyc.nomineeIdDocName &&
                                          submittedKyc.nomineeIdDocName
                                            .toLowerCase()
                                            .endsWith(".pdf") ? (
                                          <div
                                            className="cursor-pointer group bg-gray-50 p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-all"
                                            onClick={() =>
                                              setBankStatementModal({
                                                show: true,
                                                fileUrl:
                                                  submittedKyc.nomineeDataUrl,
                                                fileType: "pdf",
                                              })
                                            }
                                          >
                                            <div className="flex items-center gap-3">
                                              <FileText
                                                size={24}
                                                className="text-red-500"
                                              />
                                              <div className="flex-1">
                                                <p className="text-sm font-medium text-gray-800">
                                                  {submittedKyc.nomineeIdDocName}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                  Click to view PDF
                                                </p>
                                              </div>
                                              <Eye
                                                size={16}
                                                className="text-gray-400 group-hover:text-blue-500"
                                              />
                                            </div>
                                          </div>
                                        ) : (
                                          <div
                                            className="mt-1 relative inline-block overflow-hidden group cursor-pointer"
                                            onClick={() =>
                                              setBankStatementModal({
                                                show: true,
                                                fileUrl:
                                                  submittedKyc.nomineeDataUrl,
                                                fileType: "image",
                                              })
                                            }
                                          >
                                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center z-10">
                                              <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 bg-yellow-500 text-white px-4 py-2 rounded-lg font-bold shadow-lg flex items-center gap-2">
                                                <Eye size={16} />
                                                Click to View Full Size
                                              </div>
                                            </div>
                                            <img
                                              src={submittedKyc.nomineeDataUrl}
                                              alt="Nominee ID Document Preview"
                                              className="w-full h-auto max-h-40 object-contain"
                                            />
                                          </div>
                                        )}
                                      </div>
                                    )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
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
                                onChange={(e) => {
                                  const v = e.target.value || "";
                                  const [y = "", m = "", d = ""] = v.split("-");
                                  const sy = y.replace(/\D/g, "").slice(0, 4);
                                  const newVal = [sy, m, d]
                                    .filter(
                                      (part, idx) =>
                                        part &&
                                        (idx === 0 || [m, d][idx - 1] !== "")
                                    )
                                    .join("-");
                                  setKycData((prev) => ({
                                    ...prev,
                                    passportExpiry: newVal,
                                  }));
                                }}
                              />
                            </div>
                            <div>
                              <label className="block text-sm text-gray-600 mb-2">
                                Passport Document Upload *
                              </label>
                              <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.webp"
                                className="w-full bg-white border-2 border-dashed border-gray-300 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-yellow-500 file:text-white file:font-semibold hover:file:bg-yellow-600 file:cursor-pointer cursor-pointer"
                                required
                                onChange={(e) => {
                                  const f =
                                    e.target.files && e.target.files[0]
                                      ? e.target.files[0]
                                      : null;
                                  if (!f) {
                                    setKycData((prev) => ({
                                      ...prev,
                                      passportDoc: null,
                                    }));
                                    return;
                                  }
                                  const max = 15 * 1024 * 1024;
                                  const allowedExt = [
                                    "pdf",
                                    "jpg",
                                    "jpeg",
                                    "webp",
                                  ];
                                  const ext = (
                                    f.name.split(".").pop() || ""
                                  ).toLowerCase();
                                  if (f.size > max) {
                                    const msg =
                                      "Passport document is too large. Maximum size is 15MB.";
                                    setKycStatus({
                                      success: false,
                                      message: msg,
                                      loading: false,
                                    });
                                    alert(msg);
                                    e.target.value = "";
                                    return;
                                  }
                                  if (!allowedExt.includes(ext)) {
                                    const msg =
                                      "Passport document must be PDF, JPG, JPEG, or WEBP format.";
                                    setKycStatus({
                                      success: false,
                                      message: msg,
                                      loading: false,
                                    });
                                    alert(msg);
                                    e.target.value = "";
                                    return;
                                  }
                                  setKycData((prev) => ({
                                    ...prev,
                                    passportDoc: f,
                                  }));
                                }}
                              />
                              <div className="flex items-center gap-2 mt-3">
                                <FileText size={14} className="text-gray-400" />
                                <p className="text-xs text-gray-500">
                                  Allowed formats: PDF, JPG, JPEG, WEBP (Max
                                  15MB)
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Bank Account Details Section */}
                        <div>
                          <h4 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                            Bank Account Details
                          </h4>
                          <div className="mt-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl flex items-center gap-3">
                            <CheckCircle
                              className="text-green-600 flex-shrink-0"
                              size={18}
                            />
                            <p className="text-green-800 text-sm font-medium">
                              Your profits will come in this bank.
                            </p>
                          </div>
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
                                disabled={isKycReturned}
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
                                disabled={isKycReturned}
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
                                disabled={isKycReturned}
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
                                disabled={isKycReturned}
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
                                disabled={isKycReturned}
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
                                disabled={isKycReturned}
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
                          <div className="mt-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl flex items-center gap-3">
                            <CheckCircle
                              className="text-green-600 flex-shrink-0"
                              size={18}
                            />
                            <p className="text-green-800 text-sm font-medium">
                              If anything happens to you , the money goes to
                              your nominee(the person you choose).
                            </p>
                          </div>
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
                                  disabled={isKycReturned}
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
                                  disabled={isKycReturned}
                                  onChange={(e) => {
                                    const v = e.target.value || "";
                                    const [y = "", m = "", d = ""] =
                                      v.split("-");
                                    const sy = y.replace(/\D/g, "").slice(0, 4);
                                    const newVal = [sy, m, d]
                                      .filter(Boolean)
                                      .join("-");
                                    setKycData((prev) => ({
                                      ...prev,
                                      nomineeDob: newVal,
                                    }));
                                  }}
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
                                  disabled={isKycReturned}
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
                                  disabled={isKycReturned}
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
                                disabled={isKycReturned}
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
                                  disabled={isKycReturned}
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
                                  className="w-full bg-white border-2 border-dashed border-gray-300 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-yellow-500 file:text-white file:font-semibold hover:file:bg-yellow-600 file:cursor-pointer cursor-pointer"
                                  required={!isKycReturned}
                                  disabled={isKycReturned}
                                  onChange={(e) => {
                                    const f =
                                      e.target.files && e.target.files[0]
                                        ? e.target.files[0]
                                        : null;
                                    if (!f) {
                                      setKycData((prev) => ({
                                        ...prev,
                                        nomineeIdDoc: null,
                                      }));
                                      return;
                                    }
                                    const max = 15 * 1024 * 1024;
                                    const allowedExt = [
                                      "pdf",
                                      "jpg",
                                      "jpeg",
                                      "webp",
                                    ];
                                    const ext = (
                                      f.name.split(".").pop() || ""
                                    ).toLowerCase();
                                    if (f.size > max) {
                                      const msg =
                                        "Nominee ID document is too large. Maximum size is 15MB.";
                                      setKycStatus({
                                        success: false,
                                        message: msg,
                                        loading: false,
                                      });
                                      alert(msg);
                                      e.target.value = "";
                                      return;
                                    }
                                    if (!allowedExt.includes(ext)) {
                                      const msg =
                                        "Nominee ID document must be PDF, JPG, JPEG, or WEBP format.";
                                      setKycStatus({
                                        success: false,
                                        message: msg,
                                        loading: false,
                                      });
                                      alert(msg);
                                      e.target.value = "";
                                      return;
                                    }
                                    setKycData((prev) => ({
                                      ...prev,
                                      nomineeIdDoc: f,
                                    }));
                                  }}
                                />
                                <div className="flex items-center gap-2 mt-3">
                                  <FileText
                                    size={14}
                                    className="text-gray-400"
                                  />
                                  <p className="text-xs text-gray-500">
                                    Allowed formats: PDF, JPG, JPEG, WEBP (Max
                                    15MB)
                                  </p>
                                </div>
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

            {/* AML Update Section */}
            {activeTab === "aml" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg border border-gray-200 p-8 transform transition-all duration-300 hover:shadow-xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-yellow-100 rounded-xl">
                      <Key className="text-yellow-600" size={28} />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-gray-800">
                        AML Verification
                      </h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Anti-Money Laundering Compliance
                      </p>
                    </div>
                  </div>

                  <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg mb-6">
                    <p className="text-sm text-blue-800 leading-relaxed">
                      <strong>UAE Law Requirement:</strong> Anti-Money
                      Laundering Policy demands these details from investors.
                      This verification process appears 24 hours after making an
                      investment.
                    </p>
                  </div>

                  {/* KYC Verification Check */}
                  {investor.kycStatus !== "Verified" &&
                    investor.kycStatus !== "Under Review" ? (
                    <div className="bg-white rounded-2xl border-2 border-red-200 p-8 shadow-sm animate-slide-down">
                      <div className="flex flex-col items-center justify-center text-center space-y-6">
                        <div className="p-4 bg-red-100 rounded-full">
                          <Shield className="text-red-600" size={64} />
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-red-600 mb-3">
                            KYC Submission Required
                          </h3>
                          <p className="text-gray-700 text-lg mb-2">
                            You must{" "}
                            <strong>submit your KYC verification</strong> before
                            proceeding with AML verification.
                          </p>
                          <p className="text-gray-600 text-sm">
                            Current KYC Status:{" "}
                            <span className="font-bold text-red-600">
                              {investor.kycStatus}
                            </span>
                          </p>
                        </div>

                        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-6 max-w-md">
                          <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                            <Key className="text-yellow-600" size={20} />
                            Next Steps:
                          </h4>
                          <ol className="text-left text-gray-700 space-y-2 text-sm">
                            <li className="flex items-start gap-2">
                              <span className="font-bold text-yellow-600 mt-0.5">
                                1.
                              </span>
                              <span>
                                Navigate to the <strong>"KYC Update"</strong>{" "}
                                section from the sidebar
                              </span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="font-bold text-yellow-600 mt-0.5">
                                2.
                              </span>
                              <span>
                                Complete and submit your KYC verification form
                              </span>
                            </li>
                            <li className="flex items-start gap-2">
                              <span className="font-bold text-yellow-600 mt-0.5">
                                3.
                              </span>
                              <span>
                                Once submitted, you can immediately proceed with
                                AML verification
                              </span>
                            </li>
                          </ol>
                        </div>

                        <button
                          onClick={() => setActiveTab("kyc")}
                          className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-amber-500 text-white rounded-xl hover:from-yellow-600 hover:to-amber-600 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center gap-3"
                        >
                          <Shield size={24} />
                          Go to KYC Update
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 shadow-sm">
                      {amlViewData.data ? (
                        // Display submitted AML data
                        <div className="space-y-6">
                          <div className="flex items-center justify-between pb-4 border-b-2 border-gray-100">
                            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                              <CheckCircle
                                className="text-green-500"
                                size={24}
                              />
                              Your AML Verification Details
                            </h3>
                            {(() => {
                              const raw = (amlServerStatus || "")
                                .toString()
                                .toLowerCase();
                              const label =
                                raw === "approved"
                                  ? "Approved"
                                  : raw === "rejected"
                                    ? "Rejected"
                                    : raw
                                      ? "Under Review"
                                      : "Not Submitted";
                              const cls =
                                raw === "approved"
                                  ? "bg-green-100 text-green-800"
                                  : raw === "rejected"
                                    ? "bg-red-100 text-red-800"
                                    : raw
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-gray-100 text-gray-800";
                              return (
                                <span
                                  className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full ${cls}`}
                                >
                                  AML Status: {label}
                                </span>
                              );
                            })()}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-xl border-2 border-gray-100 hover:border-yellow-300 transition-all duration-300 transform hover:scale-105 hover:shadow-md">
                              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                Email Session
                              </label>
                              <p className="text-gray-900 font-medium text-lg">
                                {amlViewData.data.email || investor.email}
                              </p>
                            </div>

                            <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-xl border-2 border-gray-100 hover:border-yellow-300 transition-all duration-300 transform hover:scale-105 hover:shadow-md">
                              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                Source of Investment Funds
                              </label>
                              <p className="text-gray-900 font-medium">
                                {amlViewData.data.source_of_funds || "N/A"}
                              </p>
                              {amlViewData.data.other_source_details && (
                                <p className="text-sm text-gray-600 mt-2 italic">
                                  Details:{" "}
                                  {amlViewData.data.other_source_details}
                                </p>
                              )}
                            </div>

                            <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-xl border-2 border-gray-100 hover:border-yellow-300 transition-all duration-300 transform hover:scale-105 hover:shadow-md">
                              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                Annual Income
                              </label>
                              <p className="text-gray-900 font-medium">
                                {amlViewData.data.annual_income
                                  ? /\bAED\b/.test(
                                    amlViewData.data.annual_income
                                  )
                                    ? (() => {
                                      const parts =
                                        amlViewData.data.annual_income.split(
                                          /AED\s*/g
                                        );
                                      return (
                                        <span className="inline-flex flex-wrap items-center gap-1">
                                          {parts.map((p, i) =>
                                            i === 0 ? (
                                              <span key={i}>{p}</span>
                                            ) : (
                                              <span
                                                key={i}
                                                className="inline-flex items-center"
                                              >
                                                <AedIcon /> {p}
                                              </span>
                                            )
                                          )}
                                        </span>
                                      );
                                    })()
                                    : amlViewData.data.annual_income
                                  : "N/A"}
                              </p>
                            </div>

                            <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-xl border-2 border-gray-100 hover:border-yellow-300 transition-all duration-300 transform hover:scale-105 hover:shadow-md">
                              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                Net Worth
                              </label>
                              <p className="text-gray-900 font-medium">
                                {amlViewData.data.net_worth
                                  ? /\bAED\b/.test(amlViewData.data.net_worth)
                                    ? (() => {
                                      const parts =
                                        amlViewData.data.net_worth.split(
                                          /AED\s*/g
                                        );
                                      return (
                                        <span className="inline-flex flex-wrap items-center gap-1">
                                          {parts.map((p, i) =>
                                            i === 0 ? (
                                              <span key={i}>{p}</span>
                                            ) : (
                                              <span
                                                key={i}
                                                className="inline-flex items-center"
                                              >
                                                <AedIcon /> {p}
                                              </span>
                                            )
                                          )}
                                        </span>
                                      );
                                    })()
                                    : amlViewData.data.net_worth
                                  : "N/A"}
                              </p>
                            </div>

                            <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-xl border-2 border-gray-100 hover:border-yellow-300 transition-all duration-300 transform hover:scale-105 hover:shadow-md md:col-span-2">
                              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                                Bank Statement
                              </label>
                              {amlViewData.data.bank_statement_path ? (
                                <div
                                  className="cursor-pointer group"
                                  onClick={() => {
                                    const fileUrl = getFileUrl(
                                      amlViewData.data.bank_statement_path
                                    );
                                    const fileName =
                                      amlViewData.data.bank_statement_path.toLowerCase();
                                    let fileType = "unknown";

                                    if (fileName.endsWith(".pdf")) {
                                      fileType = "pdf";
                                    } else if (
                                      fileName.match(/\.(jpg|jpeg|png|webp)$/)
                                    ) {
                                      fileType = "image";
                                    }

                                    console.log(
                                      "📄 Opening Bank Statement:",
                                      fileUrl
                                    );
                                    setBankStatementModal({
                                      show: true,
                                      fileUrl: fileUrl,
                                      fileType: fileType,
                                    });
                                  }}
                                >
                                  {(() => {
                                    const fileUrl = getFileUrl(
                                      amlViewData.data.bank_statement_path
                                    );
                                    const fileName =
                                      amlViewData.data.bank_statement_path.toLowerCase();

                                    // Check if it's a PDF
                                    if (fileName.endsWith(".pdf")) {
                                      return (
                                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-all">
                                          <div className="flex items-center gap-3">
                                            <FileText
                                              size={24}
                                              className="text-red-500"
                                            />
                                            <div className="flex-1">
                                              <p className="text-sm font-medium text-gray-800">
                                                Bank Statement PDF
                                              </p>
                                              <p className="text-xs text-gray-500">
                                                Click to view document
                                              </p>
                                            </div>
                                            <Eye
                                              size={16}
                                              className="text-gray-400 group-hover:text-blue-500"
                                            />
                                          </div>
                                        </div>
                                      );
                                    }

                                    // Check if it's an image
                                    if (
                                      fileName.match(/\.(jpg|jpeg|png|webp)$/)
                                    ) {
                                      return (
                                        <div className="relative overflow-hidden group cursor-pointer transition-all duration-300">
                                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center z-10">
                                            <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 bg-yellow-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2">
                                              <Eye size={20} />
                                              Click to View Full Size
                                            </div>
                                          </div>
                                          <img
                                            src={fileUrl}
                                            alt="Bank Statement Preview"
                                            className="w-full h-auto max-h-[300px] object-contain"
                                            onError={(e) => {
                                              console.error(
                                                "❌ Image Load Error:",
                                                e
                                              );
                                            }}
                                          />
                                        </div>
                                      );
                                    }

                                    // Unknown file type
                                    return (
                                      <div className="p-8 text-center border-2 border-dashed border-gray-300 rounded-xl group-hover:border-yellow-400 transition-all duration-300">
                                        <FileText
                                          size={48}
                                          className="text-gray-400 mb-4 mx-auto group-hover:text-yellow-500 transition-colors"
                                        />
                                        <p className="text-gray-600 font-medium">
                                          Click to view file
                                        </p>
                                      </div>
                                    );
                                  })()}
                                </div>
                              ) : (
                                <div className="p-8 text-center border-2 border-dashed border-gray-300 rounded-xl">
                                  <FileText
                                    size={48}
                                    className="text-gray-300 mb-3 mx-auto"
                                  />
                                  <p className="text-gray-500 italic">
                                    No bank statement uploaded
                                  </p>
                                </div>
                              )}
                            </div>

                            {amlViewData.data.created_at && (
                              <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-xl border-2 border-gray-100 md:col-span-2">
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                  Submitted On
                                </label>
                                <p className="text-gray-900 font-medium">
                                  {new Date(
                                    amlViewData.data.created_at
                                  ).toLocaleString()}
                                </p>
                              </div>
                            )}
                          </div>

                          {(() => {
                            const raw = (amlServerStatus || "")
                              .toString()
                              .toLowerCase();
                            const isPending =
                              raw === "pending" ||
                              raw === "submitted" ||
                              raw === "under review";
                            return isPending ? (
                              <div className="mt-6 p-5 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl flex items-center gap-3 animate-pulse">
                                <CheckCircle
                                  className="text-green-600 flex-shrink-0"
                                  size={24}
                                />
                                <p className="text-green-800 font-medium">
                                  Your AML verification has been submitted
                                  successfully and is under review.
                                </p>
                              </div>
                            ) : null;
                          })()}
                        </div>
                      ) : (
                        // AML Submission Form
                        <div className="space-y-8">
                          {amlStatus.message && (
                            <div
                              className={`p-4 rounded-xl mb-4 flex items-center gap-3 animate-slide-down ${amlStatus.success
                                ? "bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-2 border-green-300"
                                : "bg-gradient-to-r from-red-50 to-rose-50 text-red-700 border-2 border-red-300"
                                }`}
                            >
                              {amlStatus.success ? (
                                <CheckCircle
                                  className="flex-shrink-0"
                                  size={20}
                                />
                              ) : (
                                <X className="flex-shrink-0" size={20} />
                              )}
                              <span className="font-medium">
                                {amlStatus.message}
                              </span>
                            </div>
                          )}

                          {/* Source of Investment Funds */}
                          <div className="transform transition-all duration-300">
                            <div className="flex items-center gap-2 mb-5">
                              <div className="w-1 h-8 bg-yellow-500 rounded-full"></div>
                              <h4 className="text-xl font-bold text-gray-800">
                                Source of Investment Funds
                              </h4>
                            </div>
                            <div className="space-y-2">
                              {[
                                "Personal Savings",
                                "Salary/Wages",
                                "Business Revenue",
                                "Inheritance",
                                "Investment Returns (e.g., dividends, capital gains)",
                                "Sale of Assets (e.g., property, stocks)",
                                "Pension/Retirement Funds",
                                "Gift from Family",
                                "Loan from Bank/Financial Institution",
                                "Other (Specify)",
                              ].map((option, index) => (
                                <label
                                  key={option}
                                  className={`flex items-center space-x-3 cursor-pointer p-3 rounded-xl transition-all duration-300 transform hover:scale-102 ${amlData.sourceOfFunds === option
                                    ? "bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-400 shadow-md"
                                    : "bg-white border-2 border-gray-200 hover:border-yellow-300 hover:shadow-sm"
                                    }`}
                                  style={{ animationDelay: `${index * 30}ms` }}
                                >
                                  <input
                                    type="radio"
                                    name="sourceOfFunds"
                                    value={option}
                                    checked={amlData.sourceOfFunds === option}
                                    onChange={(e) =>
                                      setAmlData((prev) => ({
                                        ...prev,
                                        sourceOfFunds: e.target.value,
                                      }))
                                    }
                                    className="w-5 h-5 text-yellow-500 focus:ring-2 focus:ring-yellow-500 cursor-pointer"
                                  />
                                  <span
                                    className={`font-medium ${amlData.sourceOfFunds === option
                                      ? "text-gray-900"
                                      : "text-gray-700"
                                      }`}
                                  >
                                    {option}
                                  </span>
                                </label>
                              ))}
                            </div>

                            {amlData.sourceOfFunds === "Other (Specify)" && (
                              <div className="mt-4 animate-slide-down">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                  Please specify the source *
                                </label>
                                <input
                                  type="text"
                                  className="w-full bg-white border-2 border-gray-300 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 transition-all duration-300"
                                  placeholder="Specify your source of funds"
                                  value={amlData.otherSourceDetails}
                                  onChange={(e) =>
                                    setAmlData((prev) => ({
                                      ...prev,
                                      otherSourceDetails: e.target.value,
                                    }))
                                  }
                                />
                              </div>
                            )}
                          </div>

                          {/* Annual Income */}
                          <div className="transform transition-all duration-300">
                            <div className="flex items-center gap-2 mb-5">
                              <div className="w-1 h-8 bg-yellow-500 rounded-full"></div>
                              <h4 className="text-xl font-bold text-gray-800">
                                Annual Income
                              </h4>
                            </div>
                            <div className="space-y-2">
                              {[
                                "Less than AED 50,000",
                                "AED 50,000 - AED 100,000",
                                "AED 100,001 - AED 250,000",
                                "AED 250,001 - AED 500,000",
                                "AED 500,001 - AED 1,000,000",
                                "AED 1,000,001 - AED 2,500,000",
                                "AED 2,500,001 - AED 5,000,000",
                                "Above AED 5,000,000",
                                "Prefer Not to Disclose (Requires EDD)",
                              ].map((option, index) => (
                                <label
                                  key={option}
                                  className={`flex items-center space-x-3 cursor-pointer p-3 rounded-xl transition-all duration-300 transform hover:scale-102 ${amlData.annualIncome === option
                                    ? "bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-400 shadow-md"
                                    : "bg-white border-2 border-gray-200 hover:border-yellow-300 hover:shadow-sm"
                                    }`}
                                  style={{ animationDelay: `${index * 30}ms` }}
                                >
                                  <input
                                    type="radio"
                                    name="annualIncome"
                                    value={option}
                                    checked={amlData.annualIncome === option}
                                    onChange={(e) =>
                                      setAmlData((prev) => ({
                                        ...prev,
                                        annualIncome: e.target.value,
                                      }))
                                    }
                                    className="w-5 h-5 text-yellow-500 focus:ring-2 focus:ring-yellow-500 cursor-pointer"
                                  />
                                  <span
                                    className={`font-medium ${amlData.annualIncome === option
                                      ? "text-gray-900"
                                      : "text-gray-700"
                                      }`}
                                  >
                                    {/\bAED\b/.test(option)
                                      ? (() => {
                                        const parts = option.split(/AED\s*/g);
                                        return (
                                          <span className="inline-flex flex-wrap items-center gap-1">
                                            {parts.map((p, i) =>
                                              i === 0 ? (
                                                <span key={i}>{p}</span>
                                              ) : (
                                                <span
                                                  key={i}
                                                  className="inline-flex items-center"
                                                >
                                                  <AedIcon /> {p}
                                                </span>
                                              )
                                            )}
                                          </span>
                                        );
                                      })()
                                      : option}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>

                          {/* Net Worth */}
                          <div className="transform transition-all duration-300">
                            <div className="flex items-center gap-2 mb-5">
                              <div className="w-1 h-8 bg-yellow-500 rounded-full"></div>
                              <h4 className="text-xl font-bold text-gray-800">
                                Net Worth
                              </h4>
                            </div>
                            <div className="space-y-2">
                              {[
                                "Less than AED 50,000",
                                "AED 50,000 - AED 100,000",
                                "AED 100,001 - AED 250,000",
                                "AED 250,001 - AED 500,000",
                                "AED 500,001 - AED 1,000,000",
                                "AED 1,000,001 - AED 2,500,000",
                                "AED 2,500,001 - AED 5,000,000",
                                "Above AED 5,000,000",
                                "Prefer Not to Disclose (Requires EDD)",
                              ].map((option, index) => (
                                <label
                                  key={option}
                                  className={`flex items-center space-x-3 cursor-pointer p-3 rounded-xl transition-all duration-300 transform hover:scale-102 ${amlData.netWorth === option
                                    ? "bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-400 shadow-md"
                                    : "bg-white border-2 border-gray-200 hover:border-yellow-300 hover:shadow-sm"
                                    }`}
                                  style={{ animationDelay: `${index * 30}ms` }}
                                >
                                  <input
                                    type="radio"
                                    name="netWorth"
                                    value={option}
                                    checked={amlData.netWorth === option}
                                    onChange={(e) =>
                                      setAmlData((prev) => ({
                                        ...prev,
                                        netWorth: e.target.value,
                                      }))
                                    }
                                    className="w-5 h-5 text-yellow-500 focus:ring-2 focus:ring-yellow-500 cursor-pointer"
                                  />
                                  <span
                                    className={`font-medium ${amlData.netWorth === option
                                      ? "text-gray-900"
                                      : "text-gray-700"
                                      }`}
                                  >
                                    {/\bAED\b/.test(option)
                                      ? (() => {
                                        const parts = option.split(/AED\s*/g);
                                        return (
                                          <span className="inline-flex flex-wrap items-center gap-1">
                                            {parts.map((p, i) =>
                                              i === 0 ? (
                                                <span key={i}>{p}</span>
                                              ) : (
                                                <span
                                                  key={i}
                                                  className="inline-flex items-center"
                                                >
                                                  <AedIcon /> {p}
                                                </span>
                                              )
                                            )}
                                          </span>
                                        );
                                      })()
                                      : option}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>

                          {/* Bank Statement Upload */}
                          <div className="transform transition-all duration-300">
                            <div className="flex items-center gap-2 mb-5">
                              <div className="w-1 h-8 bg-yellow-500 rounded-full"></div>
                              <h4 className="text-xl font-bold text-gray-800">
                                Bank Statement
                              </h4>
                            </div>
                            <div className="bg-gradient-to-br from-gray-50 to-white p-5 rounded-xl border-2 border-gray-200">
                              <label className="block text-sm font-semibold text-gray-700 mb-3">
                                Last 6 Months Bank Statement *
                              </label>
                              <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png,.webp"
                                className="w-full bg-white border-2 border-dashed border-gray-300 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 transition-all duration-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-yellow-500 file:text-white file:font-semibold hover:file:bg-yellow-600 file:cursor-pointer cursor-pointer"
                                required
                                onChange={(e) => {
                                  const f =
                                    e.target.files && e.target.files[0]
                                      ? e.target.files[0]
                                      : null;
                                  if (!f) {
                                    setAmlData((prev) => ({
                                      ...prev,
                                      bankStatement: null,
                                    }));
                                    return;
                                  }
                                  const max = 15 * 1024 * 1024;
                                  const allowed = [
                                    "application/pdf",
                                    "image/jpeg",
                                    "image/jpg",
                                    "image/png",
                                    "image/webp",
                                  ];
                                  if (f.size > max) {
                                    setAmlStatus({
                                      success: false,
                                      message:
                                        "Bank statement is too large. Maximum size is 15MB.",
                                      loading: false,
                                    });
                                    e.target.value = "";
                                    return;
                                  }
                                  if (!allowed.includes(f.type)) {
                                    setAmlStatus({
                                      success: false,
                                      message:
                                        "Bank statement must be PDF, JPG, JPEG, PNG, or WEBP format.",
                                      loading: false,
                                    });
                                    e.target.value = "";
                                    return;
                                  }
                                  setAmlData((prev) => ({
                                    ...prev,
                                    bankStatement: f,
                                  }));
                                }}
                              />
                              <div className="flex items-center gap-2 mt-3">
                                <FileText size={14} className="text-gray-400" />
                                <p className="text-xs text-gray-500">
                                  Allowed formats: PDF, JPG, JPEG, PNG, WEBP
                                  (Max 15MB)
                                </p>
                              </div>
                              {!amlStatus.success && amlStatus.message && (
                                <p className="mt-2 text-xs text-red-600 font-medium">
                                  {amlStatus.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={handleAmlSubmit}
                            disabled={amlStatus.loading}
                            className="w-full px-6 py-4 bg-gradient-to-r from-yellow-500 to-amber-500 text-white rounded-xl hover:from-yellow-600 hover:to-amber-600 transition-all duration-300 shadow-lg hover:shadow-xl font-bold text-lg disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-3 transform hover:scale-105 active:scale-95"
                          >
                            {amlStatus.loading ? (
                              <>
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                <span>Submitting...</span>
                              </>
                            ) : (
                              <>
                                <Key size={20} />
                                <span>Submit AML Verification</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Contact Us Section */}

            {/* Founder Messages Section */}
            {activeTab === "founder-messages" && (
              <div className="space-y-6 animate-fade-in">
                <InvestorMessagesChat
                  currentUserEmail={investor.email}
                  currentUserName={investor.name}
                />
              </div>
            )}

            {/* EternalShares Messages Section */}
            {activeTab === "eternal-messages" && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <InvestorToPlatformChat
                    currentUserEmail={investor.email}
                    currentUserName={investor.name}
                  />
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
                        const existingInvestment =
                          investmentsData.data?.investments?.find(
                            (inv) => inv.project_id === project.project_id
                          );

                        const projectStatus =
                          projectStatusMap[project.project_id];
                        const totalRaised =
                          projectStatus?.status === true
                            ? parseFloat(projectStatus.total_amount_raised) || 0
                            : parseFloat(project.total_amount_raised) || 0;

                        const totalRaising =
                          projectStatus?.status === true
                            ? parseFloat(projectStatus.total_amount_raising) ||
                            0
                            : parseFloat(project.total_amount_raising) || 0;

                        const progress =
                          totalRaising > 0
                            ? Math.min(
                              Math.round((totalRaised / totalRaising) * 100),
                              100
                            )
                            : 0;

                        // Get investment limits for this project
                        const limits = projectLimits[project.project_id] || {
                          min_amount: 100,
                          max_amount: 1000000,
                        };
                        const availLimit = availableLimits[
                          project.project_id
                        ] || {
                          available_limit: limits.max_amount,
                          total_limit: limits.max_amount,
                          total_amount_invested: 0,
                        };
                        const isLoadingLimit =
                          loadingLimits[project.project_id];
                        const isLoadingAvailLimit =
                          loadingAvailableLimits[project.project_id];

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
                                Target:{" "}
                                <span className="inline-flex items-center">
                                  <AedIcon /> {totalRaising.toLocaleString()}
                                </span>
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
                                    <span className="inline-flex items-center">
                                      <AedIcon /> {totalRaised.toLocaleString()}
                                    </span>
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

                              {projectStatus?.status === true && (
                                <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                                  <CheckCircle size={12} />
                                  <span>Live data</span>
                                </div>
                              )}
                            </div>

                            {/* Investment Limits Display */}
                            {isLoadingLimit || isLoadingAvailLimit ? (
                              <div className="p-4 bg-yellow-50 border-b border-yellow-200">
                                <div className="text-center text-sm text-gray-600">
                                  Loading investment limits...
                                </div>
                              </div>
                            ) : !limits.limits_set ? (
                              <div className="p-4 bg-blue-50 border-b border-blue-200">
                                <div className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                                  <Key size={16} />
                                  Investment Limits
                                </div>
                                <div className="bg-white rounded-lg p-3 border border-blue-200 text-center">
                                  <p className="text-sm text-blue-700 font-medium">
                                    {limits.message ||
                                      "Investment limits not set for this project yet"}
                                  </p>
                                  <p className="text-xs text-blue-600 mt-2">
                                    Please contact admin to set investment
                                    limits
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div className="p-4 bg-yellow-50 border-b border-yellow-200">
                                <div className="text-sm font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                                  <Key size={16} />
                                  Investment Limits
                                </div>
                                <div className="grid grid-cols-2 gap-3 mb-3">
                                  <div className="bg-white rounded-lg p-2 text-center border border-yellow-200">
                                    <div className="text-xs text-yellow-600">
                                      Minimum
                                    </div>
                                    <div className="text-sm font-bold text-green-700 inline-flex items-center gap-1">
                                      <AedIcon className="w-3 h-3" />
                                      {limits.min_amount?.toLocaleString() || 0}
                                    </div>
                                  </div>
                                  <div className="bg-white rounded-lg p-2 text-center border border-yellow-200">
                                    <div className="text-xs text-yellow-600">
                                      Maximum
                                    </div>
                                    <div className="text-sm font-bold text-red-700 inline-flex items-center gap-1">
                                      <AedIcon className="w-3 h-3" />
                                      {limits.max_amount?.toLocaleString() || 0}
                                    </div>
                                  </div>
                                </div>

                                {/* Available Limit Display */}
                                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 border-2 border-blue-300">
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="text-xs font-semibold text-blue-800 flex items-center gap-1">
                                      <TrendingUp size={14} />
                                      Available to Invest
                                    </div>
                                    <div className="text-lg font-bold text-blue-700 inline-flex items-center gap-1">
                                      <AedIcon className="w-4 h-4" />
                                      {availLimit.available_limit?.toLocaleString() ||
                                        0}
                                    </div>
                                  </div>
                                  {availLimit.total_amount_invested > 0 && (
                                    <div className="text-xs text-blue-600 mt-1">
                                      Already invested:{" "}
                                      <span className="font-semibold inline-flex items-center gap-1">
                                        <AedIcon className="w-3 h-3" />
                                        {availLimit.total_amount_invested.toLocaleString()}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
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
                                    <div className="text-sm font-bold text-blue-900 inline-flex items-center gap-1">
                                      <AedIcon />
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
                                  placeholder={`Amount (${limits.min_amount
                                    } - ${Math.min(
                                      limits.max_amount,
                                      availLimit.available_limit
                                    )} AED)`}
                                  className={`flex-1 px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 ${investmentErrors[project.project_id]
                                    ? "border-red-500 focus:ring-red-500"
                                    : "border-gray-300 focus:ring-blue-500"
                                    }`}
                                  min={limits.min_amount}
                                  max={Math.min(
                                    limits.max_amount,
                                    availLimit.available_limit
                                  )}
                                  id={`investment-${project.project_id}`}
                                  onChange={() => {
                                    // Clear error when user starts typing
                                    if (investmentErrors[project.project_id]) {
                                      setInvestmentErrors((prev) => ({
                                        ...prev,
                                        [project.project_id]: null,
                                      }));
                                    }
                                  }}
                                />
                                <button
                                  onClick={() => {
                                    const inputElement =
                                      document.getElementById(
                                        `investment-${project.project_id}`
                                      );
                                    const amount = inputElement.value;

                                    // Clear any existing errors first
                                    setInvestmentErrors((prev) => ({
                                      ...prev,
                                      [project.project_id]: null,
                                    }));

                                    // Check if limits are set
                                    if (!limits.limits_set) {
                                      setInvestmentErrors((prev) => ({
                                        ...prev,
                                        [project.project_id]:
                                          "Investment limits not set for this project. Please contact admin.",
                                      }));
                                      return;
                                    }

                                    // KYC gating
                                    if (
                                      investor.kycStatus !== "Verified" &&
                                      investor.kycStatus !== "Under Review"
                                    ) {
                                      setInvestmentErrors((prev) => ({
                                        ...prev,
                                        [project.project_id]:
                                          "Please submit your KYC before making an investment.",
                                      }));
                                      setTimeout(
                                        () => setActiveTab("kyc"),
                                        2000
                                      );
                                      return;
                                    }

                                    const numericAmount = parseFloat(amount);

                                    // Validate amount is a number
                                    if (!amount || isNaN(numericAmount)) {
                                      setInvestmentErrors((prev) => ({
                                        ...prev,
                                        [project.project_id]:
                                          "Please enter a valid amount.",
                                      }));
                                      inputElement.focus();
                                      return;
                                    }

                                    // Validate against investment limits
                                    if (numericAmount < limits.min_amount) {
                                      setInvestmentErrors((prev) => ({
                                        ...prev,
                                        [project.project_id]: `Minimum investment amount is AED ${limits.min_amount.toLocaleString()}. Please enter at least AED ${limits.min_amount.toLocaleString()}.`,
                                      }));
                                      inputElement.focus();
                                      return;
                                    }

                                    if (numericAmount > limits.max_amount) {
                                      setInvestmentErrors((prev) => ({
                                        ...prev,
                                        [project.project_id]: `Maximum investment amount is AED ${limits.max_amount.toLocaleString()}. Please enter no more than AED ${limits.max_amount.toLocaleString()}.`,
                                      }));
                                      inputElement.focus();
                                      return;
                                    }

                                    // Validate against available limit
                                    if (
                                      availLimit.available_limit !== null &&
                                      numericAmount > availLimit.available_limit
                                    ) {
                                      setInvestmentErrors((prev) => ({
                                        ...prev,
                                        [project.project_id]: `You can only invest up to AED ${availLimit.available_limit.toLocaleString()} more in this project. Your available limit is AED ${availLimit.available_limit.toLocaleString()}.`,
                                      }));
                                      inputElement.focus();
                                      return;
                                    }

                                    // If all validations pass, open payment modal
                                    setPaymentModal({
                                      show: true,
                                      projectId: project.project_id,
                                      amount: numericAmount,
                                      projectName:
                                        project.project_name ||
                                        project.project_id,
                                      type: existingInvestment
                                        ? "additional"
                                        : "initial",
                                    });
                                  }}
                                  disabled={!limits.limits_set}
                                  className={`px-4 py-2 text-white text-sm rounded-lg font-medium transition-colors ${
                                    !limits.limits_set
                                      ? "bg-gray-400 cursor-not-allowed"
                                      : "bg-blue-600 hover:bg-blue-700"
                                  }`}
                                >
                                  {existingInvestment ? "Add" : "Invest"}
                                </button>
                              </div>

                              {/* Error Message - Red Alert Box */}
                              <div className="mt-3 min-h-[60px]">
                                {investmentErrors[project.project_id] ? (
                                  <div className="p-3 bg-red-50 border-2 border-red-500 rounded-lg animate-shake">
                                    <div className="flex items-start gap-2">
                                      <X
                                        size={16}
                                        className="text-red-600 flex-shrink-0 mt-0.5"
                                      />
                                      <p className="text-sm text-red-700 font-medium">
                                        {investmentErrors[project.project_id]}
                                      </p>
                                    </div>
                                  </div>
                                ) : limits.limits_set ? (
                                  <div className="space-y-1">
                                    <p className="text-xs text-gray-500">
                                      Project range: AED{" "}
                                      {limits.min_amount?.toLocaleString() || 0}{" "}
                                      -{" "}
                                      {limits.max_amount?.toLocaleString() || 0}
                                    </p>
                                    {availLimit.available_limit !== null && (
                                      <p className="text-xs text-blue-600 font-medium">
                                        Your available: AED{" "}
                                        {availLimit.available_limit.toLocaleString()}
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-xs text-gray-500 text-center">
                                    Awaiting limit configuration
                                  </p>
                                )}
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
                          <div className="font-semibold text-blue-700 inline-flex items-center gap-1">
                            <AedIcon /> {item.amount.toLocaleString()}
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
                                  console.error(
                                    "❌ Profile image failed to load:",
                                    investor.profilePicture
                                  );
                                  // Fallback to initials
                                  e.target.style.display = "none";
                                }}
                                onLoad={() => {
                                  console.log(
                                    "✅ Profile image loaded:",
                                    investor.profilePicture
                                  );
                                }}
                                key={investor.profilePicture} // This forces re-render when URL changes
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

                        {/* Profile Photo Upload - Enhanced with Drag & Drop */}
                        {/* Profile Photo Upload - Enhanced with Drag & Drop and Adjustment */}
                        {/* Profile Photo Upload */}
                        <div>
                          <label className="block text-sm text-gray-600 mb-2">
                            Upload New Profile Photo:
                          </label>

                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-yellow-400 transition-colors duration-200 bg-white">
                            <div className="flex flex-col items-center justify-center space-y-3">
                              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-6 h-6 text-yellow-600"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                              </div>

                              <div>
                                <p className="text-sm font-medium text-gray-700">
                                  Drag and drop your photo here
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  or use the button below
                                </p>
                              </div>

                              <label className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors cursor-pointer">
                                Choose File
                                <input
                                  type="file"
                                  accept=".jpeg,.jpg,.png,.webp"
                                  onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                      setPhotoScale(1);
                                      setPhotoRotation(0);
                                      setPhotoPosition({ x: 0, y: 0 });
                                      setProfilePhoto(file);
                                    }
                                  }}
                                  className="hidden"
                                  disabled={profileStatus === "uploading"}
                                />
                              </label>
                            </div>
                          </div>

                          <p className="text-xs text-gray-500 mt-2">
                            Allowed formats: JPEG, JPG, PNG, WEBP
                          </p>
                        </div>

                        {/* Photo Adjustment Modal */}
                        {profilePhoto && (
                          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
                              <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">
                                  Adjust Your Profile Photo
                                </h3>
                                <button
                                  onClick={() => setProfilePhoto(null)}
                                  className="text-gray-400 hover:text-gray-600"
                                >
                                  <X size={20} />
                                </button>
                              </div>

                              <div className="mb-6">
                                <div
                                  className="relative w-64 h-64 mx-auto border-2 border-gray-300 rounded-lg overflow-hidden bg-gray-100"
                                  onMouseDown={(e) => {
                                    setIsDragging(true);
                                    setDragStart({
                                      x: e.clientX - photoPosition.x,
                                      y: e.clientY - photoPosition.y,
                                    });
                                  }}
                                  onMouseMove={(e) => {
                                    if (!isDragging) return;
                                    setPhotoPosition({
                                      x: e.clientX - dragStart.x,
                                      y: e.clientY - dragStart.y,
                                    });
                                  }}
                                  onMouseUp={() => setIsDragging(false)}
                                  onMouseLeave={() => setIsDragging(false)}
                                >
                                  <img
                                    src={URL.createObjectURL(profilePhoto)}
                                    alt="Profile preview"
                                    className="w-full h-full object-cover cursor-move"
                                    style={{
                                      transform: `scale(${photoScale}) rotate(${photoRotation}deg)`,
                                      transformOrigin: "center center",
                                    }}
                                  />

                                  {/* Drag instruction overlay */}
                                  <div className="absolute bottom-2 left-0 right-0 text-center">
                                    <div className="inline-flex items-center gap-1 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                                      <svg
                                        className="w-3 h-3"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M7 11l5-5m0 0l5 5m-5-5v12"
                                        />
                                      </svg>
                                      Drag to adjust position
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Zoom Controls */}
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-3">
                                    Zoom: {Math.round(photoScale * 100)}%
                                  </label>
                                  <div className="flex items-center gap-3">
                                    <button
                                      onClick={() =>
                                        setPhotoScale((prev) =>
                                          Math.max(0.5, prev - 0.1)
                                        )
                                      }
                                      className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300"
                                    >
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M20 12H4"
                                        />
                                      </svg>
                                    </button>
                                    <input
                                      type="range"
                                      min="50"
                                      max="200"
                                      value={photoScale * 100}
                                      onChange={(e) =>
                                        setPhotoScale(e.target.value / 100)
                                      }
                                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                                    />
                                    <button
                                      onClick={() =>
                                        setPhotoScale((prev) =>
                                          Math.min(2, prev + 0.1)
                                        )
                                      }
                                      className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300"
                                    >
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M12 4v16m8-8H4"
                                        />
                                      </svg>
                                    </button>
                                  </div>
                                </div>

                                {/* Rotation Controls */}
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-3">
                                    Rotation: {photoRotation}°
                                  </label>
                                  <div className="flex items-center gap-3">
                                    <button
                                      onClick={() =>
                                        setPhotoRotation((prev) => prev - 15)
                                      }
                                      className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300"
                                    >
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                        />
                                      </svg>
                                    </button>
                                    <input
                                      type="range"
                                      min="0"
                                      max="360"
                                      value={photoRotation}
                                      onChange={(e) =>
                                        setPhotoRotation(
                                          parseInt(e.target.value)
                                        )
                                      }
                                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                                    />
                                    <button
                                      onClick={() =>
                                        setPhotoRotation((prev) => prev + 15)
                                      }
                                      className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300"
                                    >
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                        />
                                      </svg>
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Reset Controls */}
                              <div className="mt-4 flex justify-center">
                                <button
                                  onClick={() => {
                                    setPhotoScale(1);
                                    setPhotoRotation(0);
                                    setPhotoPosition({ x: 0, y: 0 });
                                  }}
                                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
                                >
                                  Reset Adjustments
                                </button>
                              </div>

                              <div className="flex space-x-3 mt-6">
                                <button
                                  onClick={() => {
                                    handleProfilePhotoUpload(profilePhoto);
                                    setProfilePhoto(null);
                                  }}
                                  className="flex-1 px-4 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-semibold"
                                >
                                  Upload Photo
                                </button>
                                <button
                                  onClick={() => setProfilePhoto(null)}
                                  className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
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
                            className={`text-sm mt-2 ${profileStatus.includes("success")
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
                            className={`p-3 rounded-lg border ${passwordStatus.type === "success"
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
                              className={`p-3 rounded-lg border ${deleteStatus.type === "success"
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
            <style>{`
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
  }
  .animate-shake {
    animation: shake 0.5s ease-in-out;
  }
`}</style>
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

      {/* Bank Statement Modal - UPDATED FOR PDF VIEWING */}
      {bankStatementModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden shadow-2xl animate-scale-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b-2 border-gray-200 bg-gradient-to-r from-yellow-50 to-amber-50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500 rounded-lg">
                  <FileText className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">
                    {bankStatementModal.fileType === "pdf"
                      ? "PDF Document"
                      : "Document Viewer"}
                  </h3>
                  <p className="text-sm text-gray-600">Full Size View</p>
                </div>
              </div>
              <button
                onClick={handleCloseViewer}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
              >
                <X size={28} className="text-gray-600" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-auto max-h-[calc(95vh-120px)] bg-gray-50">
              {bankStatementModal.fileType === "pdf" ? (
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <div className="flex items-center justify-between p-4 bg-gray-100 border-b">
                    <div className="flex items-center gap-2">
                      <FileText className="text-red-500" size={20} />
                      <span className="font-semibold text-gray-700">
                        PDF Document
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-[70vh]">
                    {pdfPreview.loading ? (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        Loading document...
                      </div>
                    ) : pdfPreview.error ? (
                      <div className="w-full h-full flex flex-col items-center justify-center text-center p-6">
                        <p className="text-gray-600 mb-3">{`Unable to load PDF: ${pdfPreview.error}`}</p>
                        <a
                          href={bankStatementModal.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                        >
                          Open in New Tab
                        </a>
                      </div>
                    ) : (
                      <>
                        <object
                          data={pdfPreview.url || undefined}
                          type="application/pdf"
                          className="w-full h-full"
                        >
                          <iframe
                            title="PDF Document Viewer"
                            src={pdfPreview.url || undefined}
                            className="w-full h-full border-0"
                            onError={() =>
                              setPdfPreview((p) => ({
                                ...p,
                                error: "Render error",
                              }))
                            }
                          />
                        </object>
                        <div className="flex items-center justify-end gap-3 p-3 bg-gray-50 border-t">
                          <a
                            href={bankStatementModal.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                          >
                            Open in New Tab
                          </a>
                          <a
                            href={bankStatementModal.fileUrl}
                            download
                            className="px-3 py-2 text-sm bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                          >
                            Download
                          </a>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ) : bankStatementModal.fileType === "image" ? (
                <div className="bg-white rounded-xl shadow-lg overflow-hidden flex items-center justify-center p-4">
                  <img
                    src={bankStatementModal.fileUrl}
                    alt="Document Full View"
                    className="max-w-full h-auto max-h-[75vh] object-contain rounded-lg"
                    onError={(e) => {
                      console.error("❌ Image Load Error:", e);
                    }}
                  />
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                  <FileText size={64} className="text-gray-400 mb-4 mx-auto" />
                  <p className="text-gray-600 text-lg mb-6">
                    Unable to preview this file type
                  </p>
                  <a
                    href={bankStatementModal.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-300 font-semibold"
                  >
                    <FileText size={20} />
                    Download
                  </a>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between p-6 border-t-2 border-gray-200 bg-gray-50">
              <div className="text-sm text-gray-600 truncate max-w-md">
                <span className="font-semibold">File:</span>{" "}
                {bankStatementModal.fileUrl.split("/").pop()}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() =>
                    setBankStatementModal({
                      show: false,
                      fileUrl: "",
                      fileType: "",
                    })
                  }
                  className="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-all duration-300 font-semibold"
                >
                  Close Viewer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Project Exit Confirmation Modal - FIXED VERSION */}
      {/* Project Exit Confirmation Modal */}
      {projectExit.showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">
                {projectExit.hasPendingRequest ? "Pending Exit Request" : "Confirm Project Exit"}
              </h3>
              <button
                onClick={() => setProjectExit({
                  showModal: false,
                  projectId: "",
                  projectName: "",
                  email: "",
                  email_confId: true,
                  loading: false,
                  message: "",
                  success: false,
                  error: "",
                  hasPendingRequest: false
                })}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            {projectExit.hasPendingRequest ? (
              /* PENDING REQUEST VIEW - Shows when backend returns "already have pending" error */
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-3">
                    <Clock className="text-blue-600 flex-shrink-0" size={24} />
                    <div>
                      <p className="text-blue-800 font-semibold">Exit Request Already Submitted</p>
                      <p className="text-sm text-blue-600 mt-1">
                        You already have a pending exit request for <strong>{projectExit.projectName}</strong>.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-sm text-yellow-700">
                    <strong>Status:</strong> Your exit request is waiting for admin approval.
                    You cannot submit another exit request until the current one is processed.
                  </p>
                </div>

                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-700">
                    <strong>What happens next?</strong> Once approved by admin, your funds will be
                    automatically transferred to your registered bank account.
                  </p>
                </div>

                <button
                  onClick={() => setProjectExit({
                    showModal: false,
                    projectId: "",
                    projectName: "",
                    email: "",
                    email_confId: true,
                    loading: false,
                    message: "",
                    success: false,
                    error: "",
                    hasPendingRequest: false,
                  })}
                  className="w-full px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Close
                </button>
              </div>
            ) : (
              /* NORMAL EXIT CONFIRMATION VIEW - For first-time requests */
              <div className="space-y-4">
                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-yellow-800 font-semibold mb-1">
                        Exit Project: {projectExit.projectName}
                      </p>
                      <p className="text-xs text-yellow-700">
                        This action will submit your exit request for admin approval.
                        Once approved, funds will be withdrawn and transferred to your bank account.
                        This action cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Show Exit Amount Information */}
                {exitAmountData.data && (
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-green-800">Exit Amount:</span>
                      <span className="text-lg font-bold text-green-700 inline-flex items-center">
                        <AedIcon />
                        {exitAmountData.data.total_exit_amount?.toLocaleString() || 'N/A'}
                      </span>
                    </div>
                    <p className="text-xs text-green-600 mt-1">
                      This amount will be transferred to your registered bank account after admin approval
                    </p>
                  </div>
                )}

                <div className="mb-4">
                  <label className="block text-sm text-gray-600 mb-2">
                    Your Email
                  </label>
                  <input
                    type="email"
                    value={projectExit.email}
                    readOnly
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-700"
                  />
                </div>

                {/* Status Messages */}
                {projectExit.error && !projectExit.hasPendingRequest && (
                  <div className="p-3 bg-red-50 text-red-700 rounded-lg border border-red-200 flex items-start gap-2">
                    <X size={16} className="text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{projectExit.error}</p>
                  </div>
                )}

                {projectExit.message && (
                  <div className="p-3 bg-green-50 text-green-700 rounded-lg border border-green-200 flex items-start gap-2">
                    <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">{projectExit.message}</p>
                  </div>
                )}

                <div className="flex space-x-3">
                  <button
                    onClick={handleProjectExit}
                    disabled={projectExit.loading}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center font-medium"
                  >
                    {projectExit.loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Submitting Request...
                      </>
                    ) : (
                      <>
                        <LogOut size={16} className="mr-2" />
                        Submit Exit Request
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => setProjectExit({
                      showModal: false,
                      projectId: "",
                      projectName: "",
                      email: "",
                      email_confId: true,
                      loading: false,
                      message: "",
                      success: false,
                      error: "",
                      hasPendingRequest: false
                    })}
                    disabled={projectExit.loading}
                    className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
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
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #f59e0b;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #f59e0b;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
};

export default InvestorDashboard;
