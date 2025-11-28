import React, { useState, useEffect, useMemo } from "react";
import toast, { Toaster } from "react-hot-toast";
import { CreditCard, Shield, Clock, CheckCircle, RefreshCw, Mail, FileText, Coins, AlertCircle, WifiOff } from "lucide-react";
import AedIcon from "../components/AedIcon";
import AedSvg from "../assets/aed2.svg";
import AuthApiService from "../api/AuthApiService";

export default function Withdrawal() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [bankDetails, setBankDetails] = useState(null);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [withdrawalSubmitted, setWithdrawalSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [amount, setAmount] = useState("");
  const [availableBalance, setAvailableBalance] = useState(0);
  const [balanceError, setBalanceError] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [withdrawStatus, setWithdrawStatus] = useState({ loading: false, data: null, error: "" });
  const [historyState, setHistoryState] = useState({ loading: false, data: [], error: "", filter: "" , show: false});
  const [authError, setAuthError] = useState(false);
  const [isLoading, setIsLoading] = useState({
    sendOtp: false,
    verifyOtp: false,
    resendOtp: false,
    bankDetails: false,
    withdrawal: false,
    balance: false
  });
  const [investments, setInvestments] = useState([]);
  const [projectProfits, setProjectProfits] = useState({});
  const [projectProfitLoading, setProjectProfitLoading] = useState(false);
  const [projectNames, setProjectNames] = useState({});
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);

  const BASE_URL = `${process.env.REACT_APP_BACKEND_URL}/api/investor`;
  const API_KEY = process.env.REACT_APP_X_API_KEY;

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Get user data from localStorage
  useEffect(() => {
    const userData = sessionStorage.getItem("user");
    if (userData) {
      const user = JSON.parse(userData);
      setEmail(user.email || "");
      
      // Try multiple fallback strategies for balance
      initializeBalance(user);
    }
  }, []);

  // Load investor investments and per-project profits for dropdown
  useEffect(() => {
    const loadInvestmentsAndProfits = async () => {
      try {
        if (!isOnline) return;
        const res = await AuthApiService.getInvestorInvestments();
        const list = res?.investments || res?.data?.investments || res?.data || [];
        const arr = Array.isArray(list) ? list : [];
        setInvestments(arr);
        if (!arr.length) return;

        setProjectProfitLoading(true);
        const emailFromSession = (() => { try { return JSON.parse(sessionStorage.getItem('user')||'{}')?.email || email; } catch { return email; }})();
        const results = await Promise.allSettled(
          arr.map((inv) => {
            const pid = inv.projectId || inv.project_id;
            if (!pid) return Promise.reject(new Error('missing project id'));
            return AuthApiService.getProjectProfit(emailFromSession, pid);
          })
        );
        const profitMap = {};
        results.forEach((r, idx) => {
          const inv = arr[idx];
          const pid = inv.projectId || inv.project_id;
          if (!pid) return;
          if (r.status === 'fulfilled') {
            const v = r.value;
            const val = typeof v.total_profit_earned === 'number' ? v.total_profit_earned : (typeof v.total_profit === 'number' ? v.total_profit : 0);
            profitMap[pid] = val;
          } else {
            profitMap[pid] = profitMap[pid] || 0;
          }
        });
        setProjectProfits(profitMap);

        // Fetch human-friendly project titles for dropdown labels
        const nameResults = await Promise.allSettled(
          arr.map((inv) => {
            const pid = inv.projectId || inv.project_id;
            if (!pid) return Promise.reject(new Error('missing project id'));
            return AuthApiService.getInvestorProject(pid);
          })
        );
        const nameMap = {};
        nameResults.forEach((r, idx) => {
          const inv = arr[idx];
          const pid = inv.projectId || inv.project_id;
          if (!pid) return;
          if (r.status === 'fulfilled' && r.value && r.value.project) {
            const p = r.value.project;
            nameMap[pid] = p.title || p.project_name || p.name || nameMap[pid] || '';
          }
        });
        setProjectNames(nameMap);
      } catch (e) {
        console.warn('Failed to load investments/profits for withdrawal dropdown', e);
      } finally {
        setProjectProfitLoading(false);
      }
    };

    // Only load once we have (or likely have) an email
    if (email) {
      loadInvestmentsAndProfits();
    }
  }, [email, isOnline]);

  const initializeBalance = async (user) => {
    // Strategy 1: Check user data first
    if (user.balance !== undefined) {
      setAvailableBalance(user.balance);
      console.log("Profit from user data:", user.balance);
    } else if (user.availableBalance !== undefined) {
      setAvailableBalance(user.availableBalance);
      console.log("Available profit from user data:", user.availableBalance);
    }
    
    // Strategy 2: Try API call if online
    if (isOnline) {
      await fetchAvailableBalance();
    } else {
      setBalanceError(true);
      toast.error("You are offline. Using cached data.");
    }
  };

  // Poll latest status a few times to keep UI fresh; returns last known status
  const pollWithdrawalStatus = async (tries = 6, intervalMs = 3000) => {
    let last = (withdrawStatus?.data?.status || withdrawStatus?.data?.current_status || '').toLowerCase();
    for (let i = 0; i < tries; i++) {
      await fetchWithdrawalStatus();
      last = (withdrawStatus?.data?.status || withdrawStatus?.data?.current_status || '').toLowerCase();
      if (["verified","completed","rejected"].includes(last)) return last;
      await new Promise(r => setTimeout(r, intervalMs));
    }
    return last;
  };

  const fetchWithdrawalStatus = async (withdrawId = "") => {
    try {
      setWithdrawStatus({ loading: true, data: null, error: "" });
      const emailFromSession = (() => { try { return JSON.parse(sessionStorage.getItem('user')||'{}')?.email || email; } catch { return email; }})();
      const query = new URLSearchParams();
      if (withdrawId) query.append('withdraw_id', withdrawId);
      query.append('email', emailFromSession);
      const data = await makeApiRequest(`/withdraw-status?${query.toString()}`, 'GET');
      setWithdrawStatus({ loading: false, data, error: "" });
    } catch (e) {
      setWithdrawStatus({ loading: false, data: null, error: e.message || 'Failed to fetch status' });
    }
  };

  const fetchWithdrawalHistory = async () => {
    try {
      setHistoryState((p)=>({ ...p, loading: true, error: "" }));
      const emailFromSession = (() => { try { return JSON.parse(sessionStorage.getItem('user')||'{}')?.email || email; } catch { return email; }})();
      const query = new URLSearchParams();
      if (historyState.filter) query.append('status', historyState.filter);
      query.append('email', emailFromSession);
      const data = await makeApiRequest(`/withdraw-history?${query.toString()}`, 'GET');
      const list = data?.history || data?.data || data || [];
      setHistoryState((p)=>({ ...p, loading: false, data: Array.isArray(list)? list : [], error: "" }));
    } catch (e) {
      setHistoryState((p)=>({ ...p, loading: false, error: e.message || 'Failed to load history' }));
    }
  };

  // Timer countdown
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Enhanced API request (always include credentials for session-based auth)
  const makeApiRequest = async (endpoint, method = 'GET', body = null, retries = 2) => {
    // Check network connectivity first
    if (!isOnline) {
      throw new Error("You are currently offline. Please check your internet connection.");
    }

    const token = sessionStorage.getItem('token');
    const userEmail = (() => {
      try { return JSON.parse(sessionStorage.getItem('user')||'{}')?.email || email; } catch { return email; }
    })();
    
    // Start with AuthApiService headers to keep behavior consistent across app
    let headers = { ...(AuthApiService?.getAuthHeaders?.() || {}), "Content-Type": "application/json" };

    if (API_KEY) headers["X-API-KEY"] = API_KEY;

    if (token) headers["Authorization"] = `Bearer ${token}`;
    // Try token from login_response_debug as a fallback
    try {
      if (!headers["Authorization"]) {
        const loginDebug = sessionStorage.getItem('login_response_debug');
        if (loginDebug) {
          const lr = JSON.parse(loginDebug);
          const t = lr.token || lr.access_token || lr.auth_token;
          if (t) headers["Authorization"] = `Bearer ${t}`;
        }
      }
    } catch {}

    if (userEmail) headers["X-User-Email"] = userEmail;

    // Always include credentials for cookie-based session
    const tryStrategies = [
      { mode: 'cors', credentials: 'include' }
    ];

    for (let attempt = 0; attempt <= retries; attempt++) {
      for (const strategy of tryStrategies) {
        const options = {
          method,
          headers,
          ...strategy
        };

        if (body && (method === 'POST' || method === 'PUT')) {
          options.body = JSON.stringify(body);
        }

        try {
          console.log(`API Attempt ${attempt + 1}: ${method} ${BASE_URL}${endpoint}`, strategy);
          
          // Add timeout
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
          options.signal = controller.signal;

          const response = await fetch(`${BASE_URL}${endpoint}`, options);
          clearTimeout(timeoutId);

          console.log(`Response Status: ${response.status}`);

          // no 'no-cors' handling needed

          if (response.status === 401 || response.status === 403) {
            let serverMsg = "Authentication failed. Please log in again.";
            try {
              const text = await response.text();
              try {
                const errorData = text ? JSON.parse(text) : {};
                serverMsg = errorData.message || serverMsg;
              } catch (parseError) {
                serverMsg = text;
              }
            } catch {}
            setAuthError(true);
            throw new Error(serverMsg);
          }

          if (!response.ok) {
            // Don't throw immediately, try next strategy
            continue;
          }

          const responseData = await response.json();
          console.log("Response Data:", responseData);
          return responseData;
          
        } catch (error) {
          console.log(`Attempt ${attempt + 1} failed:`, error.message);
          
          // If this is the last attempt of the last strategy, throw the error
          if (attempt === retries && strategy === tryStrategies[tryStrategies.length - 1]) {
            if (error.name === 'AbortError') {
              throw new Error("Request timeout. Please check your connection and try again.");
            } else if (error.message.includes('CORS') || error.message.includes('Network')) {
              throw new Error("Connection issue. Please check your internet connection or try again later.");
            } else {
              throw error;
            }
          }
          
          // Wait before retry
          if (attempt < retries) {
            await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
          }
        }
      }
    }
    
    throw new Error("All connection attempts failed. Please try again later.");
  };

  // Fetch available profit with comprehensive fallbacks
  const fetchAvailableBalance = async () => {
    if (isLoading.balance) return;
    
    setIsLoading(prev => ({ ...prev, balance: true }));
    setBalanceError(false);
    
    try {
      // Do NOT call profit API here; rely entirely on cached values set elsewhere (e.g., Dashboard or login)
      const cachedBalance = getCachedBalance();
      if (cachedBalance !== null) {
        setAvailableBalance(cachedBalance);
      } else {
        setBalanceError(true);
        toast.error("Available profit is not cached. Please open your dashboard once while online.");
      }
    } finally {
      setIsLoading(prev => ({ ...prev, balance: false }));
    }
  };

  // Helper function to get cached profit
  const getCachedBalance = () => {
    try {
      const userData = sessionStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        if (user.balance !== undefined) return user.balance;
        if (user.availableBalance !== undefined) return user.availableBalance;
      }
      
      // Check if we have a separate profit storage
      const storedBalance = sessionStorage.getItem("lastKnownBalance");
      return storedBalance ? parseFloat(storedBalance) : null;
    } catch (error) {
      return null;
    }
  };

  // Helper function to update profit in storage
  const updateUserBalanceInStorage = (newBalance) => {
    try {
      // Update user object in session storage
      const userData = sessionStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        user.balance = newBalance;
        user.availableBalance = newBalance;
        sessionStorage.setItem("user", JSON.stringify(user));
      }
      
      // Also store separately for quick access
      sessionStorage.setItem("lastKnownBalance", newBalance.toString());
    } catch (error) {
      console.error("Error updating profit in storage:", error);
    }
  };

  // Step 1: Send OTP
  const sendOtp = async () => {
    if (!email) {
      toast.error("Please enter your email.");
      return;
    }

    if (!selectedProjectId) {
      toast.error("Please select a project to withdraw from.");
      return;
    }

    if (availableBalance <= 0) {
      toast.error("Insufficient profit for withdrawal.");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid withdrawal amount.");
      return;
    }

    if (parseFloat(amount) < 100) {
      toast.error("Minimum withdrawal amount is 100");
      return;
    }

    const projectProfit = getSelectedProjectProfit();
    if (parseFloat(amount) > projectProfit) {
      toast.error("Withdrawal amount exceeds selected project's available profit.");
      return;
    }

    if (!isOnline) {
      toast.error("You are offline. Please check your internet connection.");
      return;
    }

    setIsLoading(prev => ({ ...prev, sendOtp: true }));
    
    try {
      const data = await makeApiRequest('/withdraw/a-email/send', 'POST', { 
        email: email,
        amount: parseFloat(amount)
      });

      if (data.status) {
        toast.success("OTP sent! Check your email.");
        setIsOtpSent(true);
        setOtp("");
        setTimeLeft(120);
      } else {
        throw new Error(data.message || "Failed to send OTP");
      }
      
    } catch (error) {
      console.error("Send OTP Error:", error);
      toast.error(error.message || "Failed to send OTP");
    } finally {
      setIsLoading(prev => ({ ...prev, sendOtp: false }));
    }
  };

  // Resend OTP
  const resendOtp = async () => {
    setIsLoading(prev => ({ ...prev, resendOtp: true }));
    
    try {
      const data = await makeApiRequest('/withdraw/b-email/resend', 'POST', { 
        email: email 
      });

      if (data.status) {
        toast.success("OTP resent!");
        setTimeLeft(120);
        setOtp("");
      } else {
        throw new Error(data.message || "Failed to resend OTP");
      }
      
    } catch (error) {
      toast.error(error.message || "Failed to resend OTP");
    } finally {
      setIsLoading(prev => ({ ...prev, resendOtp: false }));
    }
  };

  // Step 2: Verify OTP
  const verifyOtp = async () => {
    if (!otp) {
      toast.error("Please enter OTP.");
      return;
    }

    if (otp.length !== 6) {
      toast.error("Please enter 6-digit OTP.");
      return;
    }

    if (timeLeft === 0) {
      toast.error("OTP expired. Request new one.");
      return;
    }

    if (!isOnline) {
      toast.error("You are offline. Please check your internet connection.");
      return;
    }

    setIsLoading(prev => ({ ...prev, verifyOtp: true }));
    
    try {
      // Use the correct verification endpoint
      const data = await makeApiRequest('/withdraw/c-email/verify', 'POST', { 
        email: email,
        otp: otp
      });

      if (data.status) {
        toast.success("OTP verified successfully!");
        setIsVerified(true);
        await fetchBankDetails();
      } else {
        throw new Error(data.message || "OTP verification failed");
      }
      
    } catch (error) {
      console.error("Verify OTP Error:", error);
        toast.error(error.message || "Invalid OTP");
    } finally {
      setIsLoading(prev => ({ ...prev, verifyOtp: false }));
    }
  };

  // Step 3: Get Bank Details
  const fetchBankDetails = async () => {
    setIsLoading(prev => ({ ...prev, bankDetails: true }));
    
    try {
      const emailFromSession = (() => { try { return JSON.parse(sessionStorage.getItem('user')||'{}')?.email || email; } catch { return email; }})();
      const data = await makeApiRequest(`/withdraw/bank-details?email=${encodeURIComponent(emailFromSession)}`, 'GET');

      let details = data?.bank_details || data?.data?.bank_details || null;

      // If API returns but without details, or is empty, try KYC fallback
      if (!details || Object.keys(details).length === 0) {
        try {
          const emailFromSession = (() => { try { return JSON.parse(sessionStorage.getItem('user')||'{}')?.email || email; } catch { return email; }})();
          const kyc = await AuthApiService.getKycDetailsByEmail(emailFromSession);
          const src = kyc?.kyc || kyc?.data?.kyc || kyc || {};
          const bank = src.bank || src.bank_details || src.banking || {};
          const mapped = {
            bank_account_name: src.bank_account_name || bank.bank_account_name || src.bankAccountName || bank.bankAccountName || "",
            bank_account_number: src.bank_account_number || bank.bank_account_number || src.bankAccountNumber || bank.bankAccountNumber || "",
            bank_name: src.bank_name || bank.bank_name || src.bankName || bank.bankName || "",
            iban_number: src.iban_number || bank.iban_number || src.ibanNumber || bank.ibanNumber || "",
            ifsc_code: src.ifsc_code || bank.ifsc_code || src.ifscCode || bank.ifscCode || "",
            swift_code: src.swift_code || bank.swift_code || src.swiftCode || bank.swiftCode || "",
          };
          // Only accept if at least one field present
          if (Object.values(mapped).some(v => v)) {
            details = mapped;
          }
        } catch (e) {
          console.warn('KYC fallback for bank details failed:', e);
        }
      }

      if (details) {
        setBankDetails(details);
        toast.success("Bank details loaded!");
      } else {
        throw new Error("No bank details found");
      }
      
    } catch (error) {
      console.error("Bank Details Error:", error);
      // On error (e.g., 401), attempt to load from KYC details as fallback
      try {
        const emailFromSession = (() => { try { return JSON.parse(sessionStorage.getItem('user')||'{}')?.email || email; } catch { return email; }})();
        const kyc = await AuthApiService.getKycDetailsByEmail(emailFromSession);
        const src = kyc?.kyc || kyc?.data?.kyc || kyc || {};
        const bank = src.bank || src.bank_details || src.banking || {};
        const mapped = {
          bank_account_name: src.bank_account_name || bank.bank_account_name || src.bankAccountName || bank.bankAccountName || "",
          bank_account_number: src.bank_account_number || bank.bank_account_number || src.bankAccountNumber || bank.bankAccountNumber || "",
          bank_name: src.bank_name || bank.bank_name || src.bankName || bank.bankName || "",
          iban_number: src.iban_number || bank.iban_number || src.ibanNumber || bank.ibanNumber || "",
          ifsc_code: src.ifsc_code || bank.ifsc_code || src.ifscCode || bank.ifscCode || "",
          swift_code: src.swift_code || bank.swift_code || src.swiftCode || bank.swiftCode || "",
        };
        if (Object.values(mapped).some(v => v)) {
          setBankDetails(mapped);
          toast.success("Bank details loaded from KYC");
        } else {
          toast.error(error?.message || "Failed to load bank details");
        }
      } catch (fallbackErr) {
        console.warn('KYC fallback failed:', fallbackErr);
        toast.error(error?.message || "Failed to load bank details");
      }
    } finally {
      setIsLoading(prev => ({ ...prev, bankDetails: false }));
    }
  };

  // Step 4: Submit Withdrawal
  const submitWithdrawalRequest = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }

    if (!selectedProjectId) {
      toast.error("Please select a project to withdraw from.");
      return;
    }

    if (parseFloat(amount) < 100) {
      toast.error("Minimum withdrawal amount is 100");
      return;
    }

    if (parseFloat(amount) > availableBalance) {
      toast.error("Withdrawal amount exceeds available profit.");
      return;
    }

    if (!isOnline) {
      toast.error("You are offline. Please check your internet connection.");
      return;
    }

    setIsLoading(prev => ({ ...prev, withdrawal: true }));
    
    try {
      // Align with API schema: { amount, project_name?, project_id?, withdraw_type }
      const selectedInvestment = investments.find(inv => (inv.projectId || inv.project_id) === selectedProjectId) || {};
      const projectName = selectedInvestment.project_name || selectedInvestment.project_title || selectedInvestment.project?.title || selectedInvestment.project?.project_name || selectedProjectId;
      const payload = {
        amount: Math.round(parseFloat(amount) * 100) / 100,
        withdraw_type: 'profit',
        project_id: selectedProjectId,
        project_name: projectName,
      };

      const emailFromSession = (() => { try { return JSON.parse(sessionStorage.getItem('user')||'{}')?.email || email; } catch { return email; }})();
      const data = await makeApiRequest(`/withdraw-request?email=${encodeURIComponent(emailFromSession)}`, 'POST', payload);

      if (data?.status || data?.message?.toLowerCase()?.includes('created') || data?.code === 201) {
        toast.success("Withdrawal submitted successfully!");
        setWithdrawalSubmitted(true);
        const newBalance = availableBalance - parseFloat(amount);
        setAvailableBalance(newBalance);
        updateUserBalanceInStorage(newBalance);
        try {
          await fetchWithdrawalStatus();
        } catch {}
        try {
          await fetchWithdrawalHistory();
        } catch {}
        // Start short polling to update status to verified/completed
        let finalStatus = '';
        try {
          finalStatus = await pollWithdrawalStatus();
        } catch {}
        // Broadcast to Dashboard (same-tab and cross-tab)
        try {
          window.dispatchEvent(new Event('withdrawal_event'));
          window.dispatchEvent(new CustomEvent('withdrawal_pending_add', { detail: parseFloat(amount) }));
          localStorage.setItem('withdrawal_event', String(Date.now()));
          localStorage.setItem('withdrawal_pending_add', String(parseFloat(amount)));
          setTimeout(() => {
            localStorage.removeItem('withdrawal_event');
            localStorage.removeItem('withdrawal_pending_add');
          }, 500);
        } catch {}
        // If admin rejects, refund back to available profit locally as well
        if (finalStatus === 'rejected') {
          const refund = parseFloat(amount) || 0;
          const newBal = (availableBalance + refund);
          setAvailableBalance(newBal);
          updateUserBalanceInStorage(newBal);
          try {
            window.dispatchEvent(new Event('withdrawal_event'));
            localStorage.setItem('withdrawal_event', String(Date.now()));
            setTimeout(() => { localStorage.removeItem('withdrawal_event'); }, 500);
          } catch {}
        }
      } else {
        throw new Error(data.message || "Failed to submit withdrawal");
      }
      
    } catch (error) {
      console.error("Withdrawal Error:", error);
      if ((error.message || '').toLowerCase().includes('authentication')) {
        toast.error("Authentication failed. Please log in again and retry.");
      } else {
        toast.error(error.message || "Failed to submit withdrawal request");
      }
    } finally {
      setIsLoading(prev => ({ ...prev, withdrawal: false }));
    }
  };

  const resetFlow = () => {
    setOtp("");
    setAmount("");
    setSelectedProjectId("");
    setIsOtpSent(false);
    setIsVerified(false);
    setWithdrawalSubmitted(false);
    setTimeLeft(0);
    setBankDetails(null);
    // Refresh balance if online
    if (isOnline) {
      fetchAvailableBalance();
    }
  };

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  // Helper: profit available for currently selected project (fallback to total if none selected)
  const getSelectedProjectProfit = () => {
    if (selectedProjectId) {
      const p = projectProfits[selectedProjectId];
      return typeof p === 'number' ? p : 0;
    }
    return availableBalance;
  };

  const getPendingSumFromHistory = () => {
    try {
      const items = Array.isArray(historyState.data) ? historyState.data : [];
      return items
        .filter(it => {
          const s = (it.status || it.state || '').toLowerCase();
          return s === 'pending' || s === 'verified' || s === 'completed' || s === 'complete';
        })
        .reduce((acc, it) => acc + (parseFloat(it.amount) || 0), 0);
    } catch {
      return 0;
    }
  };

  // Mirror Dashboard vars locally for consistent JSX usage
  const totalsFromHistory = useMemo(() => {
    const sums = { pendingWithdrawTotal: 0, totalWithdrawn: 0 };
    const items = Array.isArray(historyState.data) ? historyState.data : [];
    for (const it of items) {
      const s = (it.status || it.state || '').toLowerCase();
      const amt = parseFloat(it.amount) || 0;
      if (s === 'pending' || s === 'verified') sums.pendingWithdrawTotal += amt;
      if (s === 'completed' || s === 'complete') sums.totalWithdrawn += amt;
    }
    return sums;
  }, [historyState.data]);

  const totalProfitLoading = isLoading.balance;
  const totalProfit = availableBalance;
  const { pendingWithdrawTotal, totalWithdrawn } = totalsFromHistory;
  const [pendingOptimistic] = useState(0);

  // Derived validation message for amount
  const amountError = (() => {
    if (amount === "" || amount === null || typeof amount === 'undefined') return "";
    const val = parseFloat(amount);
    if (Number.isNaN(val)) return "Enter a valid amount";
    if (val < 100) return "Minimum withdrawal amount is 100";
    const projectProfit = getSelectedProjectProfit();
    if (val > projectProfit) return "Withdrawal amount exceeds selected project's available profit";
    return "";
  })();

  const handleRetryBalance = () => {
    if (isOnline) {
      fetchAvailableBalance();
    } else {
      toast.error("You are offline. Please check your internet connection.");
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Toaster position="top-right" />
      
      {/* Network Status Indicator */}
      {!isOnline && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 flex items-center">
          <WifiOff className="w-5 h-5 text-red-600 mr-2" />
          <span className="text-red-700 font-medium">You are currently offline</span>
        </div>
      )}
      
      {/* Available Profit Display */}
      <div className={`border rounded-lg p-4 mb-6 ${
        balanceError ? 'bg-yellow-50 border-yellow-200' : 'bg-blue-50 border-blue-200'
      }`}>
        <div className="flex justify-between items-center">
          <span className="text-gray-700 font-semibold">Available Profit</span>
          <div className="text-xl md:text-2xl font-bold text-blue-700">
            <span className="inline-flex items-center flex-wrap gap-1">
              <AedIcon />{" "}
              {totalProfitLoading ? 'Loading…' : Math.max(0, (totalProfit || 0) - (pendingWithdrawTotal + totalWithdrawn + pendingOptimistic)).toLocaleString()}
            </span>
          </div>
        </div>
        
        {balanceError && (
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center text-yellow-700 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              {isOnline ? "Unable to update profit" : "Using cached data"}
            </div>
            {isOnline && (
              <button 
                onClick={handleRetryBalance}
                className="text-blue-600 text-sm hover:text-blue-700 font-medium"
              >
                Retry
              </button>
            )}
          </div>
        )}
        
        {availableBalance <= 0 && !balanceError && (
          <p className="text-red-600 text-sm mt-2 flex items-center">
            <Shield className="w-4 h-4 mr-1" />
            Insufficient profit for withdrawal
          </p>
        )}
      </div>
      
      {/* Progress Indicator */}
      <div className="flex items-center justify-between mb-8">
        {[1, 2, 3, 4].map((step) => (
          <React.Fragment key={step}>
            <div className={`text-center ${
              (step === 1 && isOtpSent) ||
              (step === 2 && isVerified) ||
              (step === 3 && bankDetails) ||
              (step === 4 && withdrawalSubmitted) ? 'text-blue-600' : 'text-gray-400'
            }`}>
              <div className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center mx-auto mb-1">
                {step}
              </div>
              <span className="text-xs font-medium">
                {step === 1 ? 'Amount' : step === 2 ? 'Verify' : step === 3 ? 'Bank' : 'Complete'}
              </span>
            </div>
            {step < 4 && (
              <div className={`flex-1 h-1 mx-2 ${
                ((step === 1 && isOtpSent) ||
                 (step === 2 && isVerified) ||
                 (step === 3 && bankDetails)) ? 'bg-blue-600' : 'bg-gray-300'
              }`}></div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step 1: Project & Amount Input & OTP Send */}
      {!isOtpSent && !withdrawalSubmitted && (
        <div className="space-y-6">
          {/* Project selection */}
          <div className="mb-6 relative">
            <label className="block text-gray-700 font-medium mb-2">Select Project</label>
            <button
              type="button"
              onClick={() => setIsProjectDropdownOpen(o => !o)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 flex items-center justify-between bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <span className="text-gray-700 text-sm truncate text-left flex-1">
                {(() => {
                  if (!selectedProjectId) return 'Choose a project...';
                  const inv = investments.find(i => (i.projectId || i.project_id) === selectedProjectId);
                  const pid = selectedProjectId;
                  const baseName =
                    (pid && projectNames[pid]) ||
                    inv?.project_name ||
                    inv?.project_title ||
                    inv?.project?.title ||
                    inv?.project?.project_name ||
                    inv?.project?.name ||
                    'Unnamed Project';
                  const pProfit = projectProfits[pid];
                  const profitLabel = typeof pProfit === 'number' ? pProfit.toLocaleString() : '';
                  if (!profitLabel) return baseName;
                  return (
                    <span className="flex items-center justify-between w-full">
                      <span className="truncate mr-2">{baseName}</span>
                      <span className="flex items-center whitespace-nowrap text-gray-700">
                        <img src={AedSvg} alt="AED" className="w-4 h-4 mr-1" />
                        <span>{profitLabel}</span>
                      </span>
                    </span>
                  );
                })()}
              </span>
              <span className="ml-2 text-gray-500">▾</span>
            </button>

            {isProjectDropdownOpen && (
              <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
                {investments.length === 0 ? (
                  <div className="px-4 py-2 text-sm text-gray-500">No projects available</div>
                ) : (
                  investments.map((inv) => {
                    const pid = inv.projectId || inv.project_id;
                    if (!pid) return null;
                    const baseName =
                      (pid && projectNames[pid]) ||
                      inv.project_name ||
                      inv.project_title ||
                      inv.project?.title ||
                      inv.project?.project_name ||
                      inv.project?.name ||
                      'Unnamed Project';
                    const pProfit = projectProfits[pid];
                    const profitLabel = typeof pProfit === 'number' ? pProfit.toLocaleString() : (projectProfitLoading ? 'Loading…' : '');
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => { setSelectedProjectId(pid); setIsProjectDropdownOpen(false); }}
                        className={`w-full px-4 py-2 flex items-center justify-between text-sm hover:bg-blue-50 ${selectedProjectId === pid ? 'bg-blue-50' : ''}`}
                      >
                        <span className="text-gray-800 truncate mr-2">{baseName}</span>
                        <span className="flex items-center text-gray-700 whitespace-nowrap">
                          {typeof pProfit === 'number' && (
                            <img src={AedSvg} alt="AED" className="w-4 h-4 mr-1" />
                          )}
                          <span>{profitLabel}</span>
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">Withdrawal Amount</label>
            <div className="relative">
              <AedIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="number"
                step="0.01"
                min="100"
                max={availableBalance}
                className={`w-full border rounded-lg px-10 py-3 focus:outline-none focus:ring-2 focus:border-transparent ${amountError ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}`}
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            {amountError && (
              <p className="mt-2 text-sm text-red-600">{amountError}</p>
            )}
            {/* <div className="flex justify-between mt-2 text-sm">
              <span className="text-gray-600">Min: $0.01</span>
              <span className="text-gray-600">Max: ${formatCurrency(availableBalance)}</span>
            </div> */}
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                className="w-full border border-gray-300 rounded-lg px-10 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <button
            onClick={sendOtp}
            disabled={isLoading.sendOtp || !email || !amount || !selectedProjectId || availableBalance <= 0 || !!amountError || !isOnline}
            className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors font-semibold"
          >
            {isLoading.sendOtp ? "Sending OTP..." : "Send OTP"}
          </button>

          {availableBalance <= 0 && !balanceError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
              <p className="text-red-700 font-medium">Insufficient Profit</p>
              <p className="text-red-600 text-sm">You need available funds to make a withdrawal.</p>
            </div>
          )}

          {!isOnline && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
              <p className="text-red-700 font-medium">Offline</p>
              <p className="text-red-600 text-sm">You need an internet connection to make a withdrawal.</p>
            </div>
          )}
        </div>
      )}

      {/* Step 2: OTP Verification */}
      {isOtpSent && !isVerified && !withdrawalSubmitted && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <label className="block text-gray-700 font-medium mb-2">Enter OTP</label>
            <input
              type="text"
              maxLength={6}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-center text-lg font-mono"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            />
            
            <div className="flex justify-between items-center mt-3">
              <p className="text-sm text-gray-600">Sent to: {email}</p>
              {timeLeft > 0 ? (
                <div className="flex items-center text-orange-600 text-sm">
                  <Clock size={14} className="mr-1" />
                  {formatTime(timeLeft)}
                </div>
              ) : (
                <button onClick={resendOtp} className="text-blue-600 text-sm">
                  Resend OTP
                </button>
              )}
            </div>
          </div>

          <button
            onClick={verifyOtp}
            disabled={isLoading.verifyOtp || otp.length !== 6}
            className="w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 disabled:bg-green-400 transition-colors font-semibold"
          >
            {isLoading.verifyOtp ? "Verifying..." : "Verify OTP"}
          </button>
        </div>
      )}

      {/* Step 3: Bank Details */}
      {isVerified && bankDetails && !withdrawalSubmitted && (
        <div className="space-y-6">
          {authError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-700 font-semibold">Session expired or not logged in.</p>
              <p className="text-red-600 text-sm">Please log in again on the hosted domain, then retry.</p>
              <div className="mt-2 flex gap-2">
                <a
                  href={process.env.REACT_APP_BACKEND_URL?.replace(/\/api$/, '') || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1 bg-blue-600 text-white rounded"
                >
                  Open Login
                </a>
                <button
                  onClick={() => { setAuthError(false); fetchBankDetails(); }}
                  className="px-3 py-1 bg-gray-200 rounded"
                >
                  Retry
                </button>
              </div>
            </div>
          )}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center text-green-700 font-semibold">
              <CheckCircle className="w-5 h-5 mr-2" />
              OTP Verified!
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-3">Bank Details</h3>
            <div className="space-y-2">
              {Object.entries(bankDetails).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-gray-600 capitalize">{key}:</span>
                  <span className="font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={submitWithdrawalRequest}
            disabled={isLoading.withdrawal}
            className="w-full bg-yellow-600 text-white px-4 py-3 rounded-lg hover:bg-yellow-700 disabled:bg-yellow-400 transition-colors font-semibold"
          >
            {isLoading.withdrawal ? "Submitting..." : "Submit Withdrawal"}
          </button>

          {/* Latest Withdrawal Status */}
          {withdrawStatus.data && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800 mb-2">Latest Withdrawal Status</h4>
              <div className="text-sm text-blue-900 grid grid-cols-1 gap-1">
                <div><span className="text-blue-700">Status:</span> <span className="font-semibold capitalize">{withdrawStatus.data.status || withdrawStatus.data.current_status || withdrawStatus.data.state || 'pending'}</span></div>
                {withdrawStatus.data.withdraw_id && (<div><span className="text-blue-700">ID:</span> <span className="font-mono">{withdrawStatus.data.withdraw_id}</span></div>)}
                {(withdrawStatus.data.amount !== undefined) && (<div><span className="text-blue-700">Amount:</span> <span className="font-semibold">{withdrawStatus.data.amount}</span></div>)}
                {(withdrawStatus.data.updated_at || withdrawStatus.data.created_at) && (
                  <div><span className="text-blue-700">Updated:</span> <span>{withdrawStatus.data.updated_at || withdrawStatus.data.created_at}</span></div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Completion */}
      {withdrawalSubmitted && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-green-800 mb-2">Success!</h3>
          <p className="text-green-600">Withdrawal request submitted successfully.</p>
          <button
            onClick={resetFlow}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            New Withdrawal
          </button>
        </div>
      )}
    </div>
  );
}

    