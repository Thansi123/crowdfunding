import React, { useState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import { CreditCard, Shield, Clock, CheckCircle, RefreshCw, Mail, FileText, Coins, AlertCircle, WifiOff } from "lucide-react";
import AedIcon from "../components/AedIcon";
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

  // Poll latest status a few times to keep UI fresh
  const pollWithdrawalStatus = async (tries = 6, intervalMs = 3000) => {
    for (let i = 0; i < tries; i++) {
      await fetchWithdrawalStatus();
      const s = (withdrawStatus?.data?.status || withdrawStatus?.data?.current_status || '').toLowerCase();
      if (["verified","completed","rejected"].includes(s)) return;
      await new Promise(r => setTimeout(r, intervalMs));
    }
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
      const emailFromSession = JSON.parse(sessionStorage.getItem("user") || '{}')?.email || email;
      const data = await AuthApiService.getTotalProfit(emailFromSession);
      const profitValue = typeof data.total_profit_all_projects !== 'undefined' ? data.total_profit_all_projects : (data.total_profit || data.available_profit);
      if (typeof profitValue === 'number') {
        setAvailableBalance(profitValue);
        updateUserBalanceInStorage(profitValue);
      } else {
        throw new Error("Unable to fetch profit information");
      }
      
    } catch (error) {
      console.error("Profit fetch error:", error);
      setBalanceError(true);
      
      // Try to get balance from session storage as fallback
      const cachedBalance = getCachedBalance();
      if (cachedBalance !== null) {
        setAvailableBalance(cachedBalance);
        toast.success("Using cached profit data");
        return;
      }
      
      toast.error("Failed to load profit. Please check your connection.");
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

    if (parseFloat(amount) > availableBalance) {
      toast.error("Withdrawal amount exceeds available profit.");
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
      // Align with API schema: { amount, project_name?, withdraw_type }
      const payload = {
        amount: Math.round(parseFloat(amount) * 100) / 100,
        withdraw_type: 'profit',
      };
      // If you later add project selection, set payload.project_name accordingly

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
        try {
          await pollWithdrawalStatus();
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

  // Derived validation message for amount
  const amountError = (() => {
    if (amount === "" || amount === null || typeof amount === 'undefined') return "";
    const val = parseFloat(amount);
    if (Number.isNaN(val)) return "Enter a valid amount";
    if (val < 100) return "Minimum withdrawal amount is 100";
    if (val > availableBalance) return "Withdrawal amount exceeds available profit";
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
          <span className="text-gray-700 font-medium">Available Profit:</span>
          <span className="text-2xl font-bold text-blue-700">
            {isLoading.balance ? "Loading..." : (<><AedIcon /> {formatCurrency(availableBalance)}</>)}
          </span>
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

      {/* Step 1: Amount Input & OTP Send */}
      {!isOtpSent && !withdrawalSubmitted && (
        <div className="space-y-6">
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
            disabled={isLoading.sendOtp || !email || !amount || availableBalance <= 0 || parseFloat(amount) > availableBalance || parseFloat(amount) < 100 || !isOnline}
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

    