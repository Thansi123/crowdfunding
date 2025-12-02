
// src/api/AuthApiService.js
const API_BASE_URL = process.env.REACT_APP_API_URL
const API_KEY = process.env.REACT_APP_X_API_KEY;

class AuthApiService {
  constructor() {
    this.baseURL = API_BASE_URL // ✅ ALWAYS USE BACKEND
  }

  // Withdrawal APIs
  async getWithdrawalHistory(status = "", email = "") {
    try {
      const params = new URLSearchParams();
      if (status) params.append('status', status);
      if (email) params.append('email', email);
      const endpoint = `/investor/withdraw-history${params.toString() ? `?${params.toString()}` : ''}`;
      const url = `${this.baseURL}${endpoint}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Failed to fetch withdrawal history (${res.status})`);
      }
      return data;
    } catch (e) {
      console.error('❌ getWithdrawalHistory failed:', e);
      throw e;
    }
  }

  async getWithdrawalStatus(withdraw_id = "", email = "") {
    try {
      const params = new URLSearchParams();
      if (withdraw_id) params.append('withdraw_id', withdraw_id);
      if (email) params.append('email', email);
      const endpoint = `/investor/withdraw-status${params.toString() ? `?${params.toString()}` : ''}`;
      const url = `${this.baseURL}${endpoint}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Failed to fetch withdrawal status (${res.status})`);
      }
      return data;
    } catch (e) {
      console.error('❌ getWithdrawalStatus failed:', e);
      throw e;
    }
  }


  /**
 * Global HTML error handler - strips HTML and returns clean error messages
 */
handleHtmlError(responseText, statusCode) {
  if (typeof responseText !== 'string') {
    return `Server error: ${statusCode}`;
  }
  
  const htmlIndicators = [
    '<!doctype html>',
    '<html',
    '<head>',
    '<body>',
    'Internal Server Error'
  ];
  
  const lowerText = responseText.toLowerCase();
  const isHtmlError = htmlIndicators.some(indicator => lowerText.includes(indicator.toLowerCase()));
  
  if (isHtmlError) {
    // Return clean error message without HTML
    return `500 Internal Server Error`;
  }
  
  return null; // Not an HTML error
}

/**
 * Extract clean error message from potentially HTML response
 */
getCleanErrorMessage(error, responseText = '', statusCode = 500) {
  // First check if it's an HTML error
  const htmlError = this.handleHtmlError(responseText, statusCode);
  if (htmlError) {
    return htmlError;
  }
  
  // If not HTML, use the original error message but clean it up
  let errorMessage = error.message || error.toString();
  
  // Remove any HTML tags from error message
  errorMessage = errorMessage.replace(/<[^>]*>/g, '');
  
  // Remove common HTML error page text
  const htmlPatterns = [
    /<!doctype html>.*?Internal Server Error.*?/gis,
    /<html.*?<\/html>/gis,
    /<head>.*?<\/head>/gis,
    /<body>.*?<\/body>/gis,
    /500 Internal Server Error/gi
  ];
  
  htmlPatterns.forEach(pattern => {
    errorMessage = errorMessage.replace(pattern, '');
  });
  
  // If we stripped everything, return generic error
  errorMessage = errorMessage.trim();
  if (!errorMessage) {
    return `500 Internal Server Error`;
  }
  
  return errorMessage;
}

  async adminGetAllAml() {
    try {
      const endpoint = '/admin/aml';
      const url = `${this.baseURL}${endpoint}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Admin AML list failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ adminGetAllAml failed:', e);
      throw e;
    }
  }

  async adminUpdateAmlApproval({ email, status }) {
    try {
      if (!email || !status) throw new Error('Email and status are required');
      const endpoint = '/admin/aml';
      const url = `${this.baseURL}${endpoint}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const body = JSON.stringify({ email, status });
      const res = await fetch(url, { method: 'POST', headers, body, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Admin AML update failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ adminUpdateAmlApproval failed:', e);
      throw e;
    }
  }

  async adminGetAmlStatus(email) {
    try {
      if (!email) throw new Error('Email is required');
      const endpoint = '/admin/aml/status';
      const url = `${this.baseURL}${endpoint}?email=${encodeURIComponent(email)}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Admin AML status failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ adminGetAmlStatus failed:', e);
      throw e;
    }
  }

  async adminGetAmlDetailsByEmail(email) {
    try {
      if (!email) throw new Error('Email is required');
      const endpoint = '/aml/admin-view';
      const url = `${this.baseURL}${endpoint}?email=${encodeURIComponent(email)}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Admin AML view failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ adminGetAmlDetailsByEmail failed:', e);
      throw e;
    }
  }

  /**
   * Get scheduled Google Meet links (by email and optional project)
   * GET /api/chats/meet-history?email={email}&project_id={id}
   */
  async getChatMeetHistory(email, projectId = "") {
    try {
      console.log("📅 Fetching scheduled meetings...", { email, projectId });
      // Disable network until backend path is confirmed; use project data fallback
      console.log("ℹ️ Scheduled meetings endpoint not configured; using project google_meet links.");
      return { meetings: [] };

      if (!email) {
        throw new Error("Email is required to fetch meetings");
      }

      const authHeaders = this.getAuthHeaders();
      authHeaders["Content-Type"] = "application/json";

      const params = new URLSearchParams();
      params.append("email", email);
      if (projectId) params.append("project_id", projectId);

      // Primary endpoint + fallbacks for 404s
      const endpoints = [
        "/chats/meet-history",
        "/chats/meeting-history",
        "/chat/meet-history",
        "/chat/meeting-history",
        "/chats/meet-history/",
        "/chats/meeting-history/",
        "/chat/meet-history/",
        "/chat/meeting-history/",
      ];

      let lastError = null;
      for (const ep of endpoints) {
        // 1) Try with query params
        const withQuery = `${this.baseURL}${ep}?${params.toString()}`;
        console.log("🔗 Trying scheduled meetings URL:", withQuery);
        let res = await fetch(withQuery, {
          method: "GET",
          headers: authHeaders,
          credentials: "include",
        });

        let text = await res.text();
        let data;
        try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }

        if (res.ok && data?.status !== false) {
          console.log("✅ Scheduled meetings fetched from:", withQuery);
          return data;
        }

        // 2) If 404, try same endpoint WITHOUT query params (server may use header-only)
        if (res.status === 404) {
          const noQuery = `${this.baseURL}${ep}`;
          console.log("🔗 Retrying without query:", noQuery);
          res = await fetch(noQuery, {
            method: "GET",
            headers: authHeaders,
            credentials: "include",
          });
          text = await res.text();
          try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }

          if (res.ok && data?.status !== false) {
            console.log("✅ Scheduled meetings fetched (no query) from:", ep);
            return data;
          }
        }

        // If still not OK and not 404, bubble up
        if (res.status !== 404) {
          lastError = new Error(data.message || `Meetings request failed with ${res.status}`);
          break;
        }
        lastError = new Error(data.message || `Endpoint ${ep} returned 404`);
      }

      // If we get here, all tried endpoints likely 404 → treat as no scheduled meetings
      console.warn("ℹ️ Scheduled meetings endpoint(s) not found. Returning empty list.");
      return { meetings: [] };
    } catch (error) {
      console.error("❌ Failed to fetch scheduled meetings:", error);
      throw error;
    }
  }

  /**
   * Get investor meeting join history
   * GET /api/investor/meeting-history
   */
  async getInvestorMeetingHistory() {
    try {
      console.log("🕘 Fetching investor meeting history...");

      const normalizedEndpoint = "/investor/meeting-history";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      const authHeaders = this.getAuthHeaders();
      authHeaders["Content-Type"] = "application/json";

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: authHeaders,
        credentials: "include",
      });

      const responseText = await response.text();
      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (e) {
        console.warn("⚠️ Meeting history response is not JSON");
        responseData = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(
          responseData.message || `Meeting history failed with ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "Failed to load meeting history");
      }

      console.log("✅ Meeting history fetched");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch meeting history:", error);
      throw error;
    }
  }

  getAuthHeaders() {
    const userData = sessionStorage.getItem("user");
    let headers = {
      "X-API-KEY": API_KEY,
    };

    console.log('🔐 Getting auth headers for project creation...');

    // Since no token is returned from login, we'll rely on session cookies + email identification
    if (userData) {
      try {
        const user = JSON.parse(userData);
        console.log('🔐 Current user:', user.email);

        // 🚨 CRITICAL: Send email to help identify the user session
        // This is essential since there's no token in the login response
        if (user.email) {
          headers["X-User-Email"] = user.email;
          console.log('✅ Added user email to headers:', user.email);
        }

        // 🚨 TEMPORARY: Also try to get token from login response debug if available
        const loginDebug = sessionStorage.getItem("login_response_debug");
        if (loginDebug && !user.token) {
          const loginResponse = JSON.parse(loginDebug);
          const token = loginResponse.token || loginResponse.access_token || loginResponse.auth_token;
          if (token) {
            console.log('✅ Found token in login debug, adding to headers');
            headers["Authorization"] = `Bearer ${token}`;
          }
        }

      } catch (error) {
        console.warn("Failed to parse user data:", error);
      }
    } else {
      console.warn('⚠️ No user data found in sessionStorage');
    }

    console.log('🔐 Final headers being sent:', headers);
    return headers;
  }

  // Add these methods to your existing AuthApiService class
  
  // Profit APIs
  async getTotalProfit(email) {
    try {
      if (!email) throw new Error('email is required');
      const endpoint = `/profit/total?email=${encodeURIComponent(email)}`;
      const url = `${this.baseURL}${endpoint}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Failed to fetch total profit (${res.status})`);
      }
      return data;
    } catch (e) {
      console.error('❌ getTotalProfit failed:', e);
      throw e;
    }
  }

  async getProjectProfit(email, project_id) {
    try {
      if (!email || !project_id) throw new Error('email and project_id are required');
      const endpoint = `/profit/project?email=${encodeURIComponent(email)}&project_id=${encodeURIComponent(project_id)}`;
      const url = `${this.baseURL}${endpoint}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Failed to fetch project profit (${res.status})`);
      }
      return data;
    } catch (e) {
      console.error('❌ getProjectProfit failed:', e);
      throw e;
    }
  }

  async getWithdrawnProfit(email, project_id) {
    try {
      if (!email || !project_id) throw new Error('email and project_id are required');
      const endpoint = `/profit/withdrawn?email=${encodeURIComponent(email)}&project_id=${encodeURIComponent(project_id)}`;
      const url = `${this.baseURL}${endpoint}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Failed to fetch withdrawn profit (${res.status})`);
      }
      return data;
    } catch (e) {
      console.error('❌ getWithdrawnProfit failed:', e);
      throw e;
    }
  }

// Get founders list for admin
async adminGetFounders() {
  try {
    const endpoint = '/admin/accounts/founders';
    const url = `${this.baseURL}${endpoint}`;
    const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
    const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
    const text = await res.text();
    let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
    if (!res.ok) {
      throw new Error(data?.message || `Failed to fetch founders with status ${res.status}`);
    }
    return data;
  } catch (e) {
    console.error('❌ adminGetFounders failed:', e);
    throw e;
  }
}

  /**
   * Investor Dashboard: Quick Stats
   * GET /api/investor/dashboard/quick-stats
   */
  async getInvestorQuickStats() {
    try {
      const endpoint = '/investor/dashboard/quick-stats';
      const url = `${this.baseURL}${endpoint}`;

      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };

      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }

      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Quick stats fetch failed with ${res.status}`);
      }

      return data;
    } catch (e) {
      console.error('❌ getInvestorQuickStats failed:', e);
      throw e;
    }
  }

// Get investors list for admin
async adminGetInvestors() {
  try {
    const endpoint = '/admin/accounts/investors';
    const url = `${this.baseURL}${endpoint}`;
    const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
    const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
    const text = await res.text();
    let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
    if (!res.ok) {
      throw new Error(data?.message || `Failed to fetch investors with status ${res.status}`);
    }
    return data;
  } catch (e) {
    console.error('❌ adminGetInvestors failed:', e);
    throw e;
  }
}

  async makeRequest(endpoint, data, customHeaders = {}) {
    console.log('🔍 DEBUG makeRequest - Entry point');
    console.log('🔍 DEBUG - endpoint:', endpoint);
    console.log('🔍 DEBUG - data:', JSON.stringify(data, null, 2));
    console.log('🔍 DEBUG - customHeaders:', customHeaders);

    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    try {
      // ✅ FIX: Always include auth headers by default
      const authHeaders = this.getAuthHeaders();
      const headers = {
        "Content-Type": "application/json",
        ...authHeaders, // ✅ Include auth headers FIRST
        ...customHeaders, // Then allow custom headers to override
      };

      console.log('📋 Request Headers:', headers);
      console.log('🍪 Current cookies:', document.cookie);

      // ✅ CRITICAL: ALWAYS include credentials to maintain session
      const response = await fetch(fullUrl, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(data),
        credentials: 'include', // ✅ THIS IS THE KEY FIX
      });

      console.log('📡 Response Status:', response.status, response.statusText);
      console.log('🔗 Response URL:', response.url);
      console.log('🍪 Response cookies (set-cookie):', response.headers.get('set-cookie'));

      // Get response text first
      const responseText = await response.text();
      if (!response.ok) {
        const cleanError = this.handleHtmlError(responseText, response.status);
        if (cleanError) throw new Error(cleanError);
      }

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log('📊 Parsed Response:', responseData);

      // Handle specific backend responses
      if (response.status === 404) {
        if (
          responseData.message &&
          responseData.message.includes("Email not found")
        ) {
          throw new Error(
            "Email not found in our system. Please check your email address."
          );
        } else if (
          responseData.message &&
          responseData.message.includes("not found")
        ) {
          throw new Error(responseData.message);
        } else {
          throw new Error(
            `API endpoint returned 404: ${fullUrl}. Response: ${JSON.stringify(
              responseData
            )}`
          );
        }
      }

      // Handle other error statuses
      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Request failed with status ${response.status}`
        );
      }

      // Check for success status in response body
      if (responseData.status === false) {
        throw new Error(responseData.message || "Request failed");
      }

      console.log('✅ API Success');
      return responseData;
    } catch (error) {
      console.error("❌ API Request Failed:", {
        endpoint: normalizedEndpoint,
        error: error.message,
        fullUrl: fullUrl,
      });
      throw error;
    }
  }
  /**
   * Make DELETE request
   */
  async deleteRequest(endpoint, data = {}) {
    const normalizedEndpoint = endpoint.startsWith("/")
      ? endpoint
      : `/${endpoint}`;
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    try {
      console.log("🔧 DELETE Request Details:", {
        url: fullUrl,
        endpoint: normalizedEndpoint,
        payload: data,
      });

      const headers = {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
      };

      const response = await fetch(fullUrl, {
        method: "DELETE",
        headers: headers,
        body: JSON.stringify(data),
        credentials: "include",
      });

      console.log("📡 Response Status:", response.status, response.statusText);

      const responseText = await response.text();

      if (!response.ok) {
        const cleanError = this.handleHtmlError(responseText, response.status);
        if (cleanError) throw new Error(cleanError);
      }
      
      console.log("📦 Raw Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Request failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "Request failed");
      }

      console.log("✅ DELETE Request Successful");
      return responseData;
    } catch (error) {
      console.error("❌ DELETE Request Failed:", error);
      throw error;
    }
  }

  /**
   * Make PUT request
   */
  async makePutRequest(endpoint, data = {}) {
    const normalizedEndpoint = endpoint.startsWith("/")
      ? endpoint
      : `/${endpoint}`;
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    try {
      console.log("🔧 PUT Request Details:", {
        url: fullUrl,
        endpoint: normalizedEndpoint,
        payload: data,
      });

      const headers = {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
      };

      // Add Authorization header if user is logged in
      const userData = sessionStorage.getItem("user");
      if (userData) {
        try {
          const user = JSON.parse(userData);
          if (user.token) {
            headers["Authorization"] = `Bearer ${user.token}`;
          }
        } catch (error) {
          console.warn("Failed to parse user data for PUT request:", error);
        }
      }

      const response = await fetch(fullUrl, {
        method: "PUT",
        headers: headers,
        body: JSON.stringify(data),
        credentials: "include",
      });

      console.log(
        "📡 PUT Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw PUT Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ PUT Response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed PUT Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `PUT request failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "PUT request failed");
      }

      console.log("✅ PUT Request Successful");
      return responseData;
    } catch (error) {
      console.error("❌ PUT Request Failed:", error);
      throw error;
    }
  }
  

async getAdminInvestorStats(email) {
  try {

    if (!email) {
      throw new Error('Email is required');
    }

    const normalizedEndpoint = '/admin/investor/investment-stats';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}?email=${encodeURIComponent(email)}`;


    const headers = {
      ...this.getAuthHeaders(),
      'Content-Type': 'application/json',
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });


    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Admin Investor Stats response is not JSON');
      responseData = { message: responseText };
    }


    if (response.status === 400) {
      throw new Error(responseData.message || 'Missing email parameter');
    }

    if (response.status === 404) {
      throw new Error(responseData.message || 'Investor not found');
    }

    if (response.status === 401) {
      throw new Error('Unauthorized. Please log in as admin.');
    }

    if (response.status === 403) {
      throw new Error('Access forbidden. Admin privileges required.');
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Admin investor stats request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch investor statistics');
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch admin investor stats:', error);

    if (
      error.message.includes('Missing email') ||
      error.message.includes('400')
    ) {
      throw new Error('Email address is required to fetch investor statistics.');
    } else if (
      error.message.includes('Investor not found') ||
      error.message.includes('404')
    ) {
      throw new Error('No investor found with this email address.');
    } else if (
      error.message.includes('Unauthorized') ||
      error.message.includes('401')
    ) {
      throw new Error('Please log in as admin to access investor statistics.');
    } else if (
      error.message.includes('forbidden') ||
      error.message.includes('403')
    ) {
      throw new Error('You do not have permission to view investor statistics.');
    } else if (
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch')
    ) {
      throw new Error(
        'Network connection failed. Please check your internet connection.'
      );
    } else {
      throw new Error(
        error.message || 'Failed to load investor statistics. Please try again.'
      );
    }
  }
}
 

  // Add this method to AuthApiService.js (around line 1500, near other investment-related methods)

/**
 * Get available investment limit for an investor on a specific project
 * GET /api/investor/dashboard/available-limit?email={email}&project_id={project_id}
 */
async getAvailableInvestmentLimit(email, projectId) {
  try {
    console.log('💰 Fetching available investment limit...', { email, projectId });

    if (!email || !projectId) {
      throw new Error('Email and project ID are required');
    }

    const normalizedEndpoint = '/investor/dashboard/available-limit';
    const params = new URLSearchParams();
    params.append('email', email);
    params.append('project_id', projectId);
    
    const fullUrl = `${this.baseURL}${normalizedEndpoint}?${params.toString()}`;

    console.log('🔗 Available Limit Request URL:', fullUrl);

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });

    console.log('📡 Available Limit Response Status:', response.status);

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Available Limit response is not JSON');
      responseData = { message: responseText };
    }

    console.log('📊 Parsed Available Limit Response:', responseData);

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Available limit request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch available limit');
    }

    console.log('✅ Available investment limit fetched successfully');
    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch available investment limit:', error);

    if (error.message.includes('Project not found') || error.message.includes('404')) {
      throw new Error('Project not found or you have no investment in this project.');
    } else if (
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch')
    ) {
      throw new Error(
        'Network connection failed. Please check your internet connection.'
      );
    } else {
      throw new Error(
        error.message || 'Failed to load available limit. Please try again.'
      );
    }
  }
}

  /**
   * Investor: Get uploaded agreements and aggregated financials for a project
   * GET /api/documents/investor/document?email=...&project_id=...
   */
  async getInvestorDocumentsAndFinancials(email, projectId) {
    try {
      if (!projectId) throw new Error('project_id is required');
      const params = new URLSearchParams();
      if (email) params.append('email', email);
      params.append('project_id', projectId);

      const endpoint = '/documents/investor/document';
      const url = `${this.baseURL}${endpoint}?${params.toString()}`;

      const headers = {
        'Content-Type': 'application/json',
        'X-API-KEY': API_KEY,
        ...this.getAuthHeaders(),
      };

      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Investor documents fetch failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ getInvestorDocumentsAndFinancials failed:', e);
      throw e;
    }
  }

  /**
   * Admin: Upload agreements for founder and investor
   * POST /api/documents/admin/agreements (multipart/form-data)
   * Fields: project_id (string, required), court_agreement_founder, court_agreement_investor, founder_agreement, investment_agreement (files)
   */
  async adminUploadAgreements(payload) {
    try {
      const endpoint = '/documents/admin/agreements';
      const url = `${this.baseURL}${endpoint}`;

      const form = payload instanceof FormData ? payload : new FormData();
      if (!(payload instanceof FormData)) {
        const { project_id, email, court_agreement_founder, court_agreement_investor, founder_agreement, investment_agreement } = payload || {};
        if (!project_id) throw new Error('project_id is required');
        form.append('project_id', project_id);
        if (email) form.append('email', email);
        if (court_agreement_founder) form.append('court_agreement_founder', court_agreement_founder);
        if (court_agreement_investor) form.append('court_agreement_investor', court_agreement_investor);
        if (founder_agreement) form.append('founder_agreement', founder_agreement);
        if (investment_agreement) form.append('investment_agreement', investment_agreement);
      }

      const headers = { 'X-API-KEY': API_KEY, ...this.getAuthHeaders() };
      delete headers['Content-Type'];

      const res = await fetch(url, { method: 'POST', headers, body: form, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Admin agreements upload failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ adminUploadAgreements failed:', e);
      throw e;
    }
  }

  /**
   * Admin: Upload legal documents (MOA, Trade License)
   * POST /api/documents/admin/legal (multipart/form-data)
   * Fields: project_id (string, required), moa (file), trade_license (file)
   */
  async adminUploadLegalDocuments(payload) {
    try {
      const endpoint = '/documents/admin/legal';
      const url = `${this.baseURL}${endpoint}`;

      const form = payload instanceof FormData ? payload : new FormData();
      if (!(payload instanceof FormData)) {
        const { project_id, moa, trade_license } = payload || {};
        if (!project_id) throw new Error('project_id is required');
        form.append('project_id', project_id);
        if (moa) form.append('moa', moa);
        if (trade_license) form.append('trade_license', trade_license);
      }

      const headers = { 'X-API-KEY': API_KEY, ...this.getAuthHeaders() };
      delete headers['Content-Type'];

      const res = await fetch(url, { method: 'POST', headers, body: form, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Admin legal upload failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ adminUploadLegalDocuments failed:', e);
      throw e;
    }
  }

  /**
   * Founder: Get daily financials list for a project
   * GET /api/documents/founder/daily-financials/{project_id}
   */
  async founderGetDailyFinancials(projectId) {
    try {
      if (!projectId) throw new Error('project_id is required');
      const endpoint = `/documents/founder/daily-financials/${encodeURIComponent(projectId)}`;
      const url = `${this.baseURL}${endpoint}`;
      const headers = { 'Content-Type': 'application/json', 'X-API-KEY': API_KEY, ...this.getAuthHeaders() };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Founder daily financials fetch failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ founderGetDailyFinancials failed:', e);
      throw e;
    }
  }

  /**
   * Founder: Add a daily financial record
   * POST /api/documents/founder/financials
   * Body: { date: 'YYYY-MM-DD', income: number, expense: number, project_id: string }
   */
  async founderAddFinancials({ date, income, expense, project_id }) {
    try {
      if (!project_id) throw new Error('project_id is required');
      if (!date) throw new Error('date is required');
      const endpoint = '/documents/founder/financials';
      const url = `${this.baseURL}${endpoint}`;
      const headers = { 'Content-Type': 'application/json', 'X-API-KEY': API_KEY, ...this.getAuthHeaders() };
      const body = JSON.stringify({ date, income, expense, project_id });
      const res = await fetch(url, { method: 'POST', headers, body, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Founder add financials failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ founderAddFinancials failed:', e);
      throw e;
    }
  }
  /**
 * Get admin users overview with platform summary
 */
async getUsersOverview() {
  try {
    console.log('👥 Fetching admin users overview...');

    const normalizedEndpoint = '/admin/users/overview';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    console.log('🔗 Users Overview Request URL:', fullUrl);

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });

    console.log('📡 Users Overview Response Status:', response.status);

    const responseText = await response.text();
    console.log('📦 Raw Users Overview Response:', responseText);

    let responseData;
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Users Overview response is not JSON');
      responseData = { message: responseText };
    }

    console.log('📊 Parsed Users Overview Response:', responseData);

    // Handle specific response codes
    if (response.status === 401) {
      throw new Error('Unauthorized. Please log in as admin.');
    }

    if (response.status === 403) {
      throw new Error('Access forbidden. Admin privileges required.');
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Users overview request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch users overview');
    }

    console.log(`✅ Found ${responseData.data?.length || 0} users`);
    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch users overview:', error);

    // Provide user-friendly error messages
    if (error.message.includes('Unauthorized') || error.message.includes('401')) {
      throw new Error('Please log in as admin to access users overview.');
    } else if (error.message.includes('forbidden') || error.message.includes('403')) {
      throw new Error('You do not have permission to view users overview.');
    } else if (
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch')
    ) {
      throw new Error(
        'Network connection failed. Please check your internet connection.'
      );
    } else {
      throw new Error(
        error.message || 'Failed to load users overview. Please try again.'
      );
    }
  }
}
  /**
   * Make PUT request with multipart/form-data (browser sets boundary)
   */
  async makePutFormData(endpoint, formData) {
    const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    try {
      const headers = {
        "X-API-KEY": API_KEY,
        ...this.getAuthHeaders(),
      };
      // Ensure we don't set Content-Type so boundary is added automatically
      delete headers["Content-Type"];

      const response = await fetch(fullUrl, {
        method: "PUT",
        headers,
        body: formData,
        credentials: "include",
      });

      const responseText = await response.text();
      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (_) {
        responseData = { message: responseText, raw: responseText };
      }

      if (!response.ok) {
        throw new Error(
          responseData.message || responseData.error || `PUT(form-data) failed with ${response.status}`
        );
      }
      if (responseData.status === false) {
        throw new Error(responseData.message || "PUT(form-data) failed");
      }

      return responseData;
    } catch (error) {
      console.error("❌ PUT(form-data) Request Failed:", error);
      throw error;
    }
  }
  // ============================
  // ✅ OTP ENDPOINTS - NEWLY ADDED
  // ============================

  /**
   * Send signup OTP to email
   * POST /api/otp/a-email/send
   */


  /**
   * BANK EDIT OTP FLOW
   * - POST /api/investor/bank/a-email/send
   * - POST /api/investor/bank/b-email/resend
   * - POST /api/investor/bank/c-email/verify
   * - PUT  /api/investor/bank/change
   */
  async sendBankEditOTP(email) {
    console.log('📧 Sending bank-edit OTP');
    return await this.makeRequest('/investor/bank/a-email/send', { email });
  }

  async resendBankEditOTP(email) {
    console.log('🔄 Resending bank-edit OTP');
    return await this.makeRequest('/investor/bank/b-email/resend', { email });
  }

  async verifyBankEditOTP(email, otp) {
    console.log('🔐 Verifying bank-edit OTP');
    return await this.makeRequest('/investor/bank/c-email/verify', { email, otp });
  }

  async changeBankDetails(details) {
    // details: { email, bank_account_name, bank_account_number, bank_name, iban_number, swift_code, ifsc_code }
    console.log('🏦 Applying bank changes');
    return await this.makePutRequest('/investor/bank/change', details);
  }

  /**
   * NOMINEE EDIT OTP FLOW
   * - POST /api/investor/nominee/a-email/send
   * - POST /api/investor/nominee/b-email/resend
   * - POST /api/investor/nominee/c-email/verify
   * - PUT  /api/investor/nominee/change
   */
  async sendNomineeEditOTP(email) {
    console.log('📧 Sending nominee-edit OTP');
    return await this.makeRequest('/investor/nominee/a-email/send', { email });
  }

  async resendNomineeEditOTP(email) {
    console.log('🔄 Resending nominee-edit OTP');
    return await this.makeRequest('/investor/nominee/b-email/resend', { email });
  }

  async verifyNomineeEditOTP(email, otp) {
    console.log('🔐 Verifying nominee-edit OTP');
    return await this.makeRequest('/investor/nominee/c-email/verify', { email, otp });
  }

  async changeNomineeDetails(details) {
    // details: { email, nominee_name, nominee_dob, nominee_mobile, nominee_email, nominee_address, nominee_id_number }
    console.log('👤 Applying nominee changes');
    if (details instanceof FormData) {
      return await this.makePutFormData('/investor/nominee/change', details);
    }
    return await this.makePutRequest('/investor/nominee/change', details);
  }

  /**
   * Fetch submitted KYC details (passport, bank, nominee) by email.
   * GET /admin/project/view?email=...
   */
  async getKycDetailsByEmail(email) {
    try {
      if (!email) throw new Error('Email is required');
      const endpoint = '/admin/project/view';
      const fullUrl = `${this.baseURL}${endpoint}?email=${encodeURIComponent(email)}`;

      const headers = {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      };

      const res = await fetch(fullUrl, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      const text = await res.text();
      let data;
      try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }

      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `KYC fetch failed with ${res.status}`);
      }
      return data;
    } catch (error) {
      console.error('❌ getKycDetailsByEmail failed:', error);
      throw error;
    }
  }

  async adminGetAllKyc() {
    try {
      const endpoint = '/admin/kyc';
      const url = `${this.baseURL}${endpoint}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Admin KYC list failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ adminGetAllKyc failed:', e);
      throw e;
    }
  }

  async adminUpdateKycApproval({ email, status }) {
    try {
      if (!email || !status) throw new Error('Email and status are required');
      const endpoint = '/admin/kyc';
      const url = `${this.baseURL}${endpoint}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const body = JSON.stringify({ email, status });
      const res = await fetch(url, { method: 'POST', headers, body, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Admin KYC update failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ adminUpdateKycApproval failed:', e);
      throw e;
    }
  }

  async adminGetKycStatus(email) {
    try {
      if (!email) throw new Error('Email is required');
      const endpoint = '/admin/kyc/status';
      const url = `${this.baseURL}${endpoint}?email=${encodeURIComponent(email)}`;
      const headers = { ...this.getAuthHeaders(), 'Content-Type': 'application/json' };
      const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
      const text = await res.text();
      let data; try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
      if (!res.ok || data?.status === false) {
        throw new Error(data?.message || `Admin KYC status failed with ${res.status}`);
      }
      return data;
    } catch (e) {
      console.error('❌ adminGetKycStatus failed:', e);
      throw e;
    }
  }


  // ============================
  // ✅ CHAT/MESSAGING ENDPOINTS
  // ============================

/**
 * Get chat history between founder and investor (Project-specific)
 * GET /api/chats/chat-history/founder-investor
 */
/**
 * Get chat history between founder and investor (Project-specific)
 * GET /api/chats/chat-history/founder-investor
 */

// Add these functions to your AuthApiService.js file

/**
 * FOUNDER: Send message to platform
 * POST /api/chats/founder-to-platform
 */
async sendFounderMessageToPlatform(messageData) {
  try {
    console.log('📤 Founder sending message to platform...', messageData);

    if (!messageData.email || !messageData.message) {
      throw new Error('Email and message are required');
    }

    const normalizedEndpoint = '/chats/founder-to-platform';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    console.log('🔗 Send to Platform URL:', fullUrl);

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(messageData),
      credentials: 'include',
    });

    console.log('📡 Send to Platform Response Status:', response.status);

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Send to Platform response is not JSON');
      responseData = { message: responseText };
    }

    console.log('📊 Parsed Send to Platform Response:', responseData);

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Send to platform failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to send message to platform');
    }

    console.log('✅ Message sent to platform successfully');
    return responseData;
  } catch (error) {
    console.error('❌ Failed to send message to platform:', error);
    throw error;
  }
}

/**
 * FOUNDER: Get messages received from platform
 * GET /api/chats/founder-received-from-platform
 */
async getFounderReceivedFromPlatform() {
  try {
    console.log('📥 Founder fetching messages from platform...');

    const normalizedEndpoint = '/chats/founder-received-from-platform';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    console.log('🔗 Get from Platform URL:', fullUrl);

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });

    console.log('📡 Get from Platform Response Status:', response.status);

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Get from Platform response is not JSON');
      responseData = { message: responseText };
    }

    console.log('📊 Parsed Get from Platform Response:', responseData);

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Get from platform failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch messages from platform');
    }

    console.log(`✅ Found ${responseData.messages?.length || 0} messages from platform`);
    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch messages from platform:', error);
    throw error;
  }
}

/**
 * Get chat history between founder and platform (Founder view)
 * GET /api/chats/chat-history/founder-platform
 */
async getFounderPlatformChatHistory() {
  try {
    console.log('💬 Fetching founder-platform chat history...');

    const normalizedEndpoint = '/chats/chat-history/founder-platform';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    const authHeaders = this.getAuthHeaders();
    authHeaders['Content-Type'] = 'application/json';

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: authHeaders,
      credentials: 'include',
    });

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      responseData = { message: responseText };
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Failed to fetch chat history with status ${response.status}`
      );
    }

    console.log('✅ Founder-platform chat history fetched successfully');
    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch founder-platform chat history:', error);
    throw error;
  }
}

/**
 * Platform receives messages from founders (for chat history)
 * GET /api/chats/platform-received-from-founder
 */
async getPlatformReceivedFromFounder() {
  try {

    const normalizedEndpoint = '/chats/platform-received-from-founder';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;


    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });


    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Platform Received response is not JSON');
      responseData = { message: responseText };
    }


    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Platform received failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch platform received messages');
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch platform received messages:', error);
    throw error;
  }
}
async getChatHistory(projectId, counterpartEmail = '') {
  try {

    if (!projectId) {
      throw new Error('Project ID is required');
    }

    const normalizedEndpoint = '/chats/chat-history/founder-investor';
    let fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    // Add query parameters - project_id and counterpart email
    const params = new URLSearchParams();
    params.append('project_id', projectId);
    if (counterpartEmail) {
      params.append('email', counterpartEmail);
    }

    fullUrl += `?${params.toString()}`;


      const authHeaders = this.getAuthHeaders();
      authHeaders['Content-Type'] = 'application/json';

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: authHeaders,
        credentials: 'include',
      });


    const responseText = await response.text();
    
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Chat History response is not JSON');
      responseData = { message: responseText };
    }


      if (!response.ok) {
        throw new Error(
          responseData.message ||
          `Chat history request failed with status ${response.status}`
        );
      }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Chat history request failed');
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch chat history:', error);
    throw new Error(
      error.message || 'Failed to load chat history. Please try again.'
    );
  }
}

  /**
   * FOUNDER: Get messages received from investors
   * GET /api/chats/founder-received-from-investor
   */
  async getFounderMessagesFromInvestor(email = '', projectId = '') {
    try {

    const normalizedEndpoint = '/chats/founder-received-from-investor';
    let fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      // Add query parameters
      const params = new URLSearchParams();
      if (email) params.append('email', email);
      if (projectId) params.append('project_id', projectId);

      if (params.toString()) {
        fullUrl += `?${params.toString()}`;
      }


      const authHeaders = this.getAuthHeaders();
      authHeaders['Content-Type'] = 'application/json';

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: authHeaders,
        credentials: 'include',
      });


      const responseText = await response.text();
      let responseData;

      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn('⚠️ Response is not JSON');
        responseData = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          `Request failed with status ${response.status}`
        );
      }

      return responseData;
    } catch (error) {
      console.error('❌ Failed to fetch founder messages:', error);
      throw new Error(
        error.message || 'Failed to load messages. Please try again.'
      );
    }
  }

  /**
   * FOUNDER: Send message to investor
   * POST /api/chats/founder-to-investor
   */
  async sendMessageToInvestor(messageData) {
    try {

      const payload = {
        email: messageData.email,
        message: messageData.message,
        project_id: messageData.project_id,
      };


    const response = await this.makeRequest(
      '/chats/founder-to-investor',
      payload
    );

      return response;
    } catch (error) {
      console.error('❌ Failed to send message:', error);

      if (error.message.includes('Invalid investor email')) {
        throw new Error('Invalid investor email address.');
      } else if (error.message.includes('Founder not logged in')) {
        throw new Error('Please log in again to send messages.');
      } else if (error.message.includes('Project not found')) {
        throw new Error('Project not found.');
      } else {
        throw new Error(
          error.message || 'Failed to send message. Please try again.'
        );
      }
    }
  }

  /**
   * INVESTOR: Get messages received from founder
   * GET /api/chats/investor-received-from-founder
   */
  async getInvestorMessagesFromFounder(projectId = '') {
    try {

    const normalizedEndpoint = '/chats/investor-received-from-founder';
    let fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      if (projectId) {
        fullUrl += `?project_id=${projectId}`;
      }


      const authHeaders = this.getAuthHeaders();
      authHeaders['Content-Type'] = 'application/json';

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: authHeaders,
        credentials: 'include',
      });


      const responseText = await response.text();
      let responseData;

      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn('⚠️ Response is not JSON');
        responseData = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          `Request failed with status ${response.status}`
        );
      }

      return responseData;
    } catch (error) {
      console.error('❌ Failed to fetch investor messages:', error);
      throw new Error(
        error.message || 'Failed to load messages. Please try again.'
      );
    }
  }

  /**
   * INVESTOR: Send message to founder
   * POST /api/chats/investor-to-founder
   */
  async sendMessageToFounder(messageData) {
    try {

      const payload = {
        email: messageData.email,
        message: messageData.message,
        project_id: messageData.project_id,
      };


    const response = await this.makeRequest(
      '/chats/investor-to-founder',
      payload
    );

      return response;
    } catch (error) {
      console.error('❌ Failed to send message:', error);

    if (error.message.includes('Invalid founder email')) {
      throw new Error('Invalid founder email address.');
    } else if (error.message.includes('Investor not logged in')) {
      throw new Error('Please log in again to send messages.');
    } else if (error.message.includes('Project not found')) {
      throw new Error('Project not found.');
    } else {
      throw new Error(
        error.message || 'Failed to send message. Please try again.'
      );
    }
  }
}

async getProjectDetails(projectId) {
  try {
    console.log('📋 Fetching complete project details:', projectId);

    if (!projectId) {
      throw new Error('Project ID is required');
    }

    const normalizedEndpoint = `/projects/details/${projectId}`;
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;


    const authHeaders = this.getAuthHeaders();
    authHeaders['Content-Type'] = 'application/json';

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: authHeaders,
      credentials: 'include',
    });


    const responseText = await response.text();

    let responseData;
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Project Details response is not JSON');
      responseData = { message: responseText };
    }


    // Handle specific response codes
    if (response.status === 404) {
      throw new Error(responseData.message || 'Project not found');
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Project details request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch project details');
    }

    
    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch project details:', error);

    // Provide user-friendly error messages
    if (
      error.message.includes('Project not found') ||
      error.message.includes('404')
    ) {
      throw new Error('Project not found. Please check the project ID.');
    } else if (
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch')
    ) {
      throw new Error(
        'Network connection failed. Please check your internet connection.'
      );
    } else {
      throw new Error(
        error.message || 'Failed to load project details. Please try again.'
      );
    }
  }
}

  /**
   * Get list of investors for a specific project (for founder chat)
   * This is a helper method that uses existing project data
   */
  async getProjectInvestorsList(projectId) {
    try {

      // You might need to create a specific endpoint for this
      // For now, we can use the project investors count endpoint
      const response = await this.getProjectInvestors(projectId);

      // Return formatted investor list
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch investors list:', error);
      throw error;
    }
  }
  async sendSignupOTP(email) {
    try {

      const response = await this.makeRequest('/otp/a-email/send', {
        email: email
      });

      console.log('✅ Signup OTP sent successfully');
      return response;
    } catch (error) {
      console.error("❌ Failed to send signup OTP:", error.message);

      // Provide user-friendly error messages
      if (
        error.message.includes("already registered") ||
        error.message.includes("already exists")
      ) {
        throw new Error(
          "This email is already registered. Please use a different email or sign in."
        );
      } else if (
        error.message.includes("rate limit") ||
        error.message.includes("too many requests")
      ) {
        throw new Error(
          "Too many OTP requests. Please wait a few minutes before trying again."
        );
      } else {
        throw new Error(
          error.message || "Failed to send verification code. Please try again."
        );
      }
    }
  }

  /**
   * Resend signup OTP via email
   * POST /api/otp/b-email/resend
   */
  async resendSignupOTP(email) {
    try {
      console.log('🔄 Resending signup OTP to:', email);

      const response = await this.makeRequest('/otp/b-email/resend', {
        email: email
      });

      console.log('✅ Signup OTP resent successfully');
      return response;
    } catch (error) {
      console.error("❌ Failed to resend signup OTP:", error.message);

      if (
        error.message.includes("rate limit") ||
        error.message.includes("too many requests")
      ) {
        throw new Error(
          "Too many resend attempts. Please wait before requesting a new code."
        );
      } else if (
        error.message.includes("not found") ||
        error.message.includes("invalid email")
      ) {
        throw new Error("Email not found. Please check your email address.");
      } else {
        throw new Error(
          error.message ||
          "Failed to resend verification code. Please try again."
        );
      }
    }
  }

  /**
   * Verify signup OTP
   * POST /api/otp/c-email/verify
   */
  async verifySignupOTP(email, otp) {
    try {
      console.log('🔐 Verifying signup OTP for:', email);

      const response = await this.makeRequest('/otp/c-email/verify', {
        email: email,
        otp: otp
      });

      console.log('✅ Signup OTP verified successfully');
      sessionStorage.setItem('email_verified', 'true');
      sessionStorage.setItem('verified_email', email);
      return response;
    } catch (error) {
      console.error('❌ Failed to verify signup OTP:', error.message);
      throw error;

    }
  }

  // ============================
  // ✅ SIGNUP/REGISTRATION - Updated to use OTP flow
  // ============================

  async register(userData) {
    try {
      console.log('🚀 Starting registration process...', userData);

      // ✅ ADD EMAIL VERIFICATION CHECK HERE
      const verifiedEmail = sessionStorage.getItem('verified_email');
      const emailVerifiedFlag = sessionStorage.getItem('email_verified');

      console.log('🔍 Email verification status check:', {
        verifiedEmail,
        emailVerifiedFlag,
        userEmail: userData.email
      });


      // ✅ STRICT VERIFICATION CHECK
      if (!verifiedEmail || verifiedEmail !== userData.email || emailVerifiedFlag !== 'true') {
        throw new Error('EMAIL_VERIFICATION_REQUIRED: Please verify your email with OTP first before registration.');
      }

      // Prepare the data according to API documentation
      const registrationPayload = {
        user_type: userData.user_type,
        full_name: userData.full_name,
        dob: userData.dob,
        gender: userData.gender,
        nationality: userData.nationality,
        country: userData.country,
        country_phone_code: userData.country_phone_code,
        mobile: userData.mobile,
        email: userData.email,
        password: userData.password,
        residency_type: userData.residency_type || "Resident", // ✅ ADD THIS
      };

      console.log("📝 Registration payload:", registrationPayload);
      // ... rest of your code

      console.log("📝 Registration payload:", registrationPayload);

      // For registration with photo, we need to use multipart form data
      if (userData.profilePhoto instanceof File) {
        return await this.registerWithPhoto(userData);
      } else {
        // Regular registration without photo
        return await this.makeRequest(
          "/accounts/a-signup",
          registrationPayload
        );
      }
    } catch (error) {
      console.error("❌ Registration failed:", error);
      throw error;
    }
  }

  // ✅ SIGNUP with Profile Photo (multipart form data)
  // ✅ SIGNUP with Profile Photo (multipart form data)
  // ✅ SIGNUP with Profile Photo (multipart form data) - UPDATED TO MATCH API
  async registerWithPhoto(userData) {
    try {
      console.log('🖼️ Starting registration with photo...');

      // ✅ ADD THE SAME VERIFICATION CHECK HERE
      const verifiedEmail = sessionStorage.getItem('verified_email');
      const emailVerifiedFlag = sessionStorage.getItem('email_verified');

      console.log('🔍 Email verification status:', {
        verifiedEmail,
        emailVerifiedFlag,
        userEmail: userData.email
      });

      if (!verifiedEmail || verifiedEmail !== userData.email || emailVerifiedFlag !== 'true') {
        throw new Error('EMAIL_VERIFICATION_REQUIRED: Please verify your email with OTP first before registration.');
      }

      const formData = new FormData();

      // ✅ APPEND EXACT FIELD NAMES AS REQUIRED BY API
      formData.append('user_type', userData.user_type);
      formData.append('full_name', userData.full_name);
      formData.append('dob', userData.dob); // Already in YYYY-MM-DD format
      formData.append('gender', userData.gender);
      formData.append('nationality', userData.nationality);
      formData.append('country', userData.country);
      formData.append('country_phone_code', userData.country_phone_code);

      // ✅ MOBILE: Local number only (no leading 0, no spaces)
      const cleanMobile = userData.mobile.replace(/\D/g, '').replace(/^0+/, '');
      formData.append('mobile', cleanMobile);

      formData.append('email', userData.email);
      formData.append('password', userData.password);
      formData.append('residency_type', userData.residency_type || "Resident");


      // ✅ PHOTO: Handle both File objects and blob URLs
      if (userData.profilePhoto) {
        let photoFile;

        if (userData.profilePhoto instanceof File) {
          // It's already a File object
          photoFile = userData.profilePhoto;
        } else if (typeof userData.profilePhoto === 'string' && userData.profilePhoto.startsWith('blob:')) {
          // It's a blob URL - convert to File
          console.log('🔄 Converting blob URL to File...');
          photoFile = await this.blobUrlToFile(userData.profilePhoto, 'profile-photo.jpg');
        }

        if (photoFile) {
          formData.append('photo', photoFile);
          console.log('📸 Photo appended:', photoFile.name, photoFile.type, photoFile.size);
        }
      } else {
        console.warn('⚠️ No profile photo found - this field is REQUIRED');
        throw new Error('Profile photo is required');
      }

      const fullUrl = `${this.baseURL}/accounts/a-signup`;

      console.log("📤 Multipart form data preparation complete");
      console.log("📋 FormData entries:");
      for (let pair of formData.entries()) {
        console.log(
          `  ${pair[0]}:`,
          pair[0] === "photo"
            ? `File: ${pair[1].name} (${pair[1].size} bytes)`
            : pair[1]
        );
      }

      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'X-API-KEY': API_KEY,
          // Don't set Content-Type for FormData - browser will set it with boundary
        },
        body: formData,
        credentials: 'include',
      });

      console.log('🍪 Response Headers:');
      console.log('- Set-Cookie:', response.headers.get('set-cookie'));
      console.log('- Session-ID:', response.headers.get('session-id'));

      console.log(
        "📡 Photo Upload Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Registration failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "Registration failed");
      }

      console.log("✅ Registration with photo successful!");
      return responseData;
    } catch (error) {
      console.error("❌ Registration with photo failed:", error);
      throw error;
    }
  }

  // ✅ ADD THIS HELPER METHOD to convert blob URL to File
  async blobUrlToFile(blobUrl, fileName = "profile-photo.jpg") {
    try {
      console.log("🔄 Converting blob URL to File:", blobUrl);

      // Fetch the blob data
      const response = await fetch(blobUrl);
      const blob = await response.blob();

      // Create a File object from the blob
      const file = new File([blob], fileName, {
        type: blob.type || "image/jpeg",
        lastModified: new Date().getTime(),
      });

      console.log(
        "✅ Blob converted to File:",
        file.name,
        file.type,
        file.size
      );
      return file;
    } catch (error) {
      console.error("❌ Failed to convert blob URL to File:", error);
      throw new Error("Failed to process profile photo");
    }
  }
  // ============================
  // ✅ VALIDATION ENDPOINTS
  // ============================

  // a) Validate Date of Birth (must be 18+)
  async validateDOB(dob) {
    return this.makeRequest('/auth/a-dob-validate', { dob });
  }

  // b) Check if an email exists in the system
  async checkEmail(email) {
    return this.makeRequest('/auth/b-email-check', { email });
  }

  // c) Check if a phone number exists in the system
  // c) Check if a phone number exists in the system
  async checkPhone(phone) {
    // The API expects the full international format with country code
    // Format: {"mobile": "971501234567"} (country code + number without +)
    const mobileWithCountryCode = phone; // You'll need to pass the full number with country code

    return this.makeRequest('/auth/c-phone-check', {
      mobile: mobileWithCountryCode
    });
  }
  // Add this method to your AuthApiService for testing
  // Update this method in AuthApiService if you're using it
  // Update this method in AuthApiService if you're using it
  async testPhoneCheck(phone, countryCode) {
    // ✅ Add countryCode as parameter
    try {
      console.log("🧪 Testing phone check endpoint directly...");

      // Create proper mobile format
      const countryCodeWithoutPlus = countryCode.replace("+", "");
      const fullMobileNumber = countryCodeWithoutPlus + phone;

      const testUrl = `${this.baseURL}/auth/c-phone-check`;
      console.log("🔗 Testing URL:", testUrl);
      console.log("📱 Testing with mobile:", fullMobileNumber);

      const response = await fetch(testUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": API_KEY,
        },
        body: JSON.stringify({ mobile: fullMobileNumber }), // ✅ Fixed: use "mobile" not "phone"
      });

      console.log("📡 Test Response Status:", response.status);
      const rawText = await response.text();
      console.log("📦 Test Raw Response:", rawText);

      // Try to parse as JSON
      try {
        const parsedData = JSON.parse(rawText);
        console.log("✅ Test Parsed Response:", parsedData);
        return parsedData;
      } catch (e) {
        console.log("❌ Test Response is not JSON");
        return { raw: rawText, status: response.status };
      }
    } catch (error) {
      console.error("💥 Test failed completely:", error);
      throw error;
    }
  }
  // d) Phone binding: 1 email = 1 phone
  async checkPhoneBinding(email, phone) {
    return this.makeRequest("/auth/d-phone/binding-check", {
      email,
      phone,
    });
  }

  // h) Password complexity rules check
  async checkPassword(password) {
    return this.makeRequest("/auth/h-password/check", { password });
  }

  // ============================
  // ✅ LOGIN
  // ============================

  async login(credentials) {
    try {
      console.log("🔐 Attempting login...");

      const response = await this.makeRequest("/accounts/b-signin", credentials);

      console.log("✅ Login successful - FULL RESPONSE:", response);

      // 🚨 Store the raw response for debugging
      sessionStorage.setItem("login_response_debug", JSON.stringify(response));

      // ✅ FIX: Store user data based on what we KNOW exists
      const userData = {
        email: credentials.email,
        name: response.name || credentials.email.split('@')[0] || "User",
        role: response.role || "founder",
        // Don't try to store token since it doesn't exist in response
      };

      console.log("💾 User data being stored:", userData);

      // Store in sessionStorage
      sessionStorage.setItem("user", JSON.stringify(userData));
      sessionStorage.setItem("isLoggedIn", "true");
      sessionStorage.setItem("userData", JSON.stringify(userData));
      sessionStorage.setItem("loginResponse", JSON.stringify(response));

      console.log("💾 User data stored in sessionStorage");

      return response;
    } catch (error) {
      console.error("❌ Login failed:", error);
      throw error;
    }
  }
  
  async adminLogin(credentials) {
    try {
      console.log("🔐 Attempting admin login...");

      const payload = {
        email: credentials.email,
        password: credentials.password,
      };

      const response = await this.makeRequest("/chats/admin/login", payload, {
        "X-API-KEY": API_KEY,
      });

      console.log("✅ Admin login successful - FULL RESPONSE:", response);

      const adminData = {
        email: payload.email,
        name: response.name || payload.email.split("@")[0] || "Admin",
        role: "admin",
      };

      sessionStorage.setItem("adminUser", JSON.stringify(adminData));
      sessionStorage.setItem("isAdminLoggedIn", "true");
      sessionStorage.setItem("adminLoginResponse", JSON.stringify(response));

      console.log("💾 Admin data stored in sessionStorage", adminData);

      return response;
    } catch (error) {
      console.error("❌ Admin login failed:", error);
      throw error;
    }
  }
  // ============================
  // ✅ FORGOT PASSWORD endpoints
  // ============================

  // Submit Feedback
  /**
   * Submit feedback to project founder
   * POST /api/investor/feedback
   */
  async submitFeedback(feedbackData) {
    try {
      console.log("📝 Submitting feedback...", feedbackData);

      // Use the standard makeRequest method that all other endpoints use
      const response = await this.makeRequest("/investor/feedback", feedbackData);

      console.log("✅ Feedback submitted successfully");
      return response;
    } catch (error) {
      console.error("❌ Failed to submit feedback:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("Not logged in") ||
        error.message.includes("unauthorized")
      ) {
        throw new Error("Please log in again to send feedback.");
      } else if (error.message.includes("Project not found")) {
        throw new Error("Project not found. Please check the project ID.");
      } else if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else {
        throw new Error(
          error.message || "Failed to send feedback. Please try again."
        );
      }
    }
  }

  async sendForgotPasswordOTP(email) {
    try {
      console.log("🔄 Attempting to send OTP to:", email);
      const response = await this.makeRequest("/accounts/c1-forgot-send-otp", {
        email: email,
      });
      console.log("✅ OTP Send Success:", response);
      return response;
    } catch (error) {
      console.error("❌ OTP Send Failed:", error.message);
      if (error.message.includes("Email not found")) {
        throw new Error(
          "This email address is not registered in our system. Please check your email or sign up for a new account."
        );
      } else if (error.message.includes("404")) {
        throw new Error(
          "Unable to reach the password reset service. Please try again later or contact support."
        );
      } else {
        throw error;
      }
    }
  }

  async verifyForgotPasswordOTP(email, otp) {
    return this.makeRequest("/accounts/c2-forgot-verify-otp", {
      email: email,
      otp: otp,
    });
  }

  async resendForgotPasswordOTP(email) {
    return this.makeRequest("/accounts/c3-forgot-resend-otp", {
      email: email,
    });
  }

  async resetPassword(email, otp, Password) {
    return this.makeRequest("/accounts/c3-forgot-reset", {
      email: email,
      otp: otp,
      password: Password,
    });
  }

  // ============================
  // ✅ ADDITIONAL UTILITY METHODS
  // ============================

  async getProfile() {
    return this.makeRequest("/accounts/profile", {});
  }

  async updateProfile(profileData) {
    return this.makeRequest("/accounts/update-profile", profileData);
  }

  async changePassword(currentPassword, newPassword) {
    return this.makeRequest("/accounts/change-password", {
      current_password: currentPassword,
      new_password: newPassword,
    });
  }

  // ============================
  // ✅ CHANGE PASSWORD - NEW ENDPOINT
  // ============================

  /**
   * Change password (old → new)
   * POST /api/accounts/e-change-password
   */
  async changePasswordNew(email, oldPassword, newPassword) {
    try {
      console.log("🔐 Changing password...");

      const payload = {
        email: email, // Note: API uses "mail1" instead of "email"
        old_password: oldPassword,
        new_password: newPassword,
      };

      console.log("📝 Change password payload:", payload);

      const response = await this.makeRequest(
        "/accounts/e-change-password",
        payload
      );

      console.log("✅ Password changed successfully");
      return response;
    } catch (error) {
      console.error("❌ Password change failed:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("current password") ||
        error.message.includes("old password") ||
        error.message.includes("incorrect")
      ) {
        throw new Error(
          "Current password is incorrect. Please check and try again."
        );
      } else if (
        error.message.includes("same") ||
        error.message.includes("match")
      ) {
        throw new Error(
          "New password cannot be the same as the current password."
        );
      } else if (
        error.message.includes("weak") ||
        error.message.includes("strength")
      ) {
        throw new Error(
          "New password is too weak. Please choose a stronger password."
        );
      } else {
        throw new Error(
          error.message || "Failed to change password. Please try again."
        );
      }
    }
  }
  /**
   * Delete account (requires email + password)
   * DELETE /api/accounts/d-delete
   */
  async deleteAccount(email, password) {
    try {
      console.log("🗑️ Deleting account...");

      const payload = {
        email: email,
        password: password,
      };

      console.log("📝 Delete account payload:", {
        email: email,
        password: "***",
      }); // Don't log actual password

      const response = await this.deleteRequest("/accounts/d-delete", payload);

      console.log("✅ Account deletion successful");
      return response;
    } catch (error) {
      console.error("❌ Account deletion failed:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("invalid") ||
        error.message.includes("incorrect")
      ) {
        throw new Error(
          "Invalid email or password. Please check your credentials."
        );
      } else if (error.message.includes("not found")) {
        throw new Error("Account not found or already deleted.");
      } else if (
        error.message.includes("unauthorized") ||
        error.message.includes("401")
      ) {
        throw new Error(
          "Authentication failed. Please check your credentials."
        );
      } else {
        throw new Error(
          error.message || "Failed to delete account. Please try again."
        );
      }
    }
  }

  /**
   * Logout (clears session)
   * POST /api/accounts/logout - No body required, only API key in header
   */
  /**
   * Logout (clears session)
   * POST /api/accounts/logout - No body required, only API key in header
   */
  async logout() {
    try {
      console.log("🚪 Logging out...");

      const normalizedEndpoint = "/accounts/logout";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      // ✅ Include auth headers for logout
      const headers = {
        ...this.getAuthHeaders(),
        "Content-Type": "application/json",
      };

      const response = await fetch(fullUrl, {
        method: "POST",
        headers: headers,
        credentials: "include", // ✅ Include credentials to clear session cookie
      });

      console.log("📡 Logout Response Status:", response.status);

      // ✅ Clear ALL storage regardless of response
      sessionStorage.removeItem("isLoggedIn");
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("userData");
      sessionStorage.removeItem("loginResponse");
      sessionStorage.clear();

      // ✅ CRITICAL: Clear all cookies (if browser allows)
      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });

      console.log("✅ Logout successful - all storage cleared");
      return { message: "Logged out successfully", status: true };
    } catch (error) {
      console.error("❌ Logout failed:", error);
      // Still clear local storage even if server logout fails
      localStorage.clear();
      sessionStorage.clear();
      return { message: "Logged out locally", status: true };
    }
  }

  async adminLogout() {
    try {
      console.log("🚪 Admin logging out...");

      const normalizedEndpoint = "/chats/admin/logout";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      const headers = {
        "X-API-KEY": API_KEY,
        "Content-Type": "application/json",
      };

      const response = await fetch(fullUrl, {
        method: "POST",
        headers,
        credentials: "include",
      });

      console.log("📡 Admin logout response status:", response.status);

      sessionStorage.removeItem("isAdminLoggedIn");
      sessionStorage.removeItem("adminUser");
      sessionStorage.removeItem("adminLoginResponse");

      console.log("✅ Admin logout successful - admin session cleared");
      return { message: "Admin logged out successfully", status: true };
    } catch (error) {
      console.error("❌ Admin logout failed:", error);
      sessionStorage.removeItem("isAdminLoggedIn");
      sessionStorage.removeItem("adminUser");
      sessionStorage.removeItem("adminLoginResponse");
      return { message: "Admin logged out locally", status: true };
    }
  }

  // ✅ ADD: Method to check if user is authenticated
  isAuthenticated() {
    const userData = sessionStorage.getItem("user");
    const isLoggedIn = sessionStorage.getItem("isLoggedIn");

    if (!userData || isLoggedIn !== "true") {
      return false;
    }

    try {
      const user = JSON.parse(userData);
      // Check if user has required authentication data
      return !!(user.email && (user.token || user.access_token));
    } catch (error) {
      console.error("Failed to parse user data:", error);
      return false;
    }
  }

  // ✅ ADD: Method to refresh session (call this on app start)
  async refreshSession() {
    try {
      if (!this.isAuthenticated()) {
        console.log("⚠️ No valid session found");
        return false;
      }

      console.log("🔄 Refreshing session...");

      // Try to fetch user profile to validate session
      const userData = JSON.parse(sessionStorage.getItem("user"));
      const response = await this.getProfileByEmail(userData.email);

      if (response && response.status !== false) {
        console.log("✅ Session is valid");
        return true;
      } else {
        console.log("❌ Session invalid - clearing storage");
        this.clearAuthData();
        return false;
      }
    } catch (error) {
      console.error("❌ Session refresh failed:", error);
      this.clearAuthData();
      return false;
    }
  }

  // ✅ ADD: Helper method to clear auth data
  clearAuthData() {

    sessionStorage.clear();
  }

  // ============================
  // ✅ PROFILE PHOTO UPLOAD
  // ============================
  // ============================
  // ✅ PROFILE ENDPOINTS
  // ============================

  /**
   * Get user profile details by email
   * GET /api/profile/a-by-email
   */

  async getInvestorProject(projectId) {
    try {
      console.log("📋 Fetching project details:", projectId);

      const normalizedEndpoint = `/investor/project/${projectId}`;
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      const authHeaders = this.getAuthHeaders();
      authHeaders["Content-Type"] = "application/json";

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: authHeaders,
        credentials: "include",
      });

      console.log("📡 Project Details Response:", response.status);

      const responseText = await response.text();
      let responseData;

      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Response is not JSON");
        responseData = { message: responseText, raw: responseText };
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          `Project details request failed with status ${response.status}`
        );
      }

      console.log("✅ Project details fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch project details:", error);
      throw error;
    }
  }

  async getProfileByEmail(email) {
    try {
      console.log("📧 Fetching profile by email:", email);

      const normalizedEndpoint = "/profile/a-by-email";
      const fullUrl = `${this.baseURL
        }${normalizedEndpoint}?email=${encodeURIComponent(email)}`;

      console.log("🔗 Profile Request URL:", fullUrl);

      const headers = {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
      };

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      console.log(
        "📡 Profile Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Profile Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Profile response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Profile Response:", responseData);

      // Handle specific response codes
      if (response.status === 400) {
        throw new Error(responseData.message || "Missing email parameter");
      }

      if (response.status === 404) {
        throw new Error(responseData.message || "User not found");
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Profile request failed with status ${response.status}`
        );
      }

      console.log("✅ Profile fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch profile by email:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("Missing email") ||
        error.message.includes("400")
      ) {
        throw new Error("Email address is required to fetch profile.");
      } else if (
        error.message.includes("User not found") ||
        error.message.includes("404")
      ) {
        throw new Error("No user found with this email address.");
      } else if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else {
        throw new Error(
          error.message ||
          "Failed to fetch profile information. Please try again."
        );
      }
    }
  }

  /**
   * Upload/Change profile photo
   * POST /api/accounts/f-photo
   */
  // ============================
  // ✅ AUTH HEADER HELPER
  // ============================

  /**
   * Get authentication headers for API requests
   */

  /**
   * Upload/Change profile photo
   * POST /api/accounts/f-photo
   */
  async uploadProfilePhoto(photoFile) {
    try {
      console.log("🖼️ STARTING PROFILE PHOTO UPLOAD DEBUG...");
  
      // Get user email from session storage
      const userData = sessionStorage.getItem("user");
      const userEmail = userData ? JSON.parse(userData).email : null;
  
      console.log("🔍 DEBUG - User email:", userEmail);
      console.log("🔍 DEBUG - Photo file:", {
        name: photoFile.name,
        type: photoFile.type,
        size: photoFile.size
      });
  
      if (!userEmail) {
        throw new Error("User email not found. Please log in again.");
      }
  
      const formData = new FormData();
      formData.append("photo", photoFile);
      formData.append("email", userEmail);
  
      // Log FormData contents
      console.log("🔍 DEBUG - FormData entries:");
      for (let pair of formData.entries()) {
        console.log(`  ${pair[0]}:`, pair[0] === "photo" ? `File - ${pair[1].name}` : pair[1]);
      }
  
      const fullUrl = `${this.baseURL}/accounts/f-photo`;
      console.log("🔍 DEBUG - Full URL:", fullUrl);
  
      // Get authentication headers
      const authHeaders = this.getAuthHeaders();
      delete authHeaders["Content-Type"]; // Let browser set boundary
  
      console.log("🔍 DEBUG - Headers being sent:", authHeaders);
  
      const response = await fetch(fullUrl, {
        method: "POST",
        headers: authHeaders,
        body: formData,
        credentials: "include",
      });
  
      console.log("🔍 DEBUG - Response status:", response.status, response.statusText);
      console.log("🔍 DEBUG - Response headers:", Object.fromEntries(response.headers.entries()));
  
      const responseText = await response.text();
      console.log("🔍 DEBUG - Raw response text:", responseText);
  
      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
        console.log("🔍 DEBUG - Parsed response data:", responseData);
      } catch (parseError) {
        console.warn("⚠️ Response is not JSON");
        responseData = { message: responseText, raw: responseText };
      }
  
      // Check for specific success indicators
      if (response.ok) {
        if (responseData.status === true || responseData.message?.includes("success")) {
          console.log("✅ Profile photo upload SUCCESS");
          return responseData;
        }
        
        // Some APIs return success without explicit status flag
        if (responseData.profile_picture_url || responseData.imageUrl) {
          console.log("✅ Profile photo upload SUCCESS (URL returned)");
          return responseData;
        }
        
        // If we get here but response is OK, still consider it success
        console.log("✅ Profile photo upload SUCCESS (200 OK)");
        return responseData;
      }
  
      // Handle errors
      throw new Error(
        responseData.message ||
        responseData.error ||
        `Upload failed with status ${response.status}`
      );
  
    } catch (error) {
      console.error("❌ Profile photo upload FAILED:", error);
      throw error;
    }
  }

  // Add this method to your AuthApiService class

  /**
   * Submit KYC verification with passport, banking, and nominee details
   * POST /api/accounts/verify
   */
  async submitKYCVerification(kycData) {
    try {
      console.log("📋 Starting KYC verification submission...");

      const formData = new FormData();

      // ✅ Personal/Passport Information
      formData.append("email", kycData.email);
      formData.append("passport_number", kycData.passportNumber);
      formData.append("passport_expiry", kycData.passportExpiry);

      // ✅ Passport Document
      if (kycData.passportDoc instanceof File) {
        formData.append("passport_doc", kycData.passportDoc);
      }

      // ✅ Banking Information
      formData.append("bank_account_name", kycData.bankAccountName);
      formData.append("bank_account_number", kycData.bankAccountNumber);
      formData.append("bank_name", kycData.bankName);
      formData.append("iban_number", kycData.ibanNumber);
      formData.append("swift_code", kycData.swiftCode);
      formData.append("ifsc_code", kycData.ifscCode);

      // ✅ Nominee Information
      formData.append("nominee_name", kycData.nomineeName);
      formData.append("nominee_dob", kycData.nomineeDob);
      formData.append("nominee_mobile", kycData.nomineeMobile);
      formData.append("nominee_email", kycData.nomineeEmail);
      formData.append("nominee_address", kycData.nomineeAddress);
      formData.append("nominee_id_number", kycData.nomineeIdNumber);

      // ✅ Nominee ID Document
      if (kycData.nomineeIdDoc instanceof File) {
        formData.append("nominee_id_doc", kycData.nomineeIdDoc);
      }

      const fullUrl = `${this.baseURL}/accounts/verify`;

      console.log("📤 KYC FormData preparation complete");
      console.log("📋 KYC FormData entries:");
      for (let pair of formData.entries()) {
        if (pair[0].includes("doc")) {
          console.log(
            `  ${pair[0]}: File - ${pair[1].name} (${pair[1].size} bytes)`
          );
        } else {
          console.log(`  ${pair[0]}:`, pair[1]);
        }
      }

      const response = await fetch(fullUrl, {
        method: "POST",
        headers: {
          "X-API-KEY": API_KEY,
          // Don't set Content-Type for FormData - browser will set it with boundary
        },
        body: formData,
      });

      console.log(
        "📡 KYC Submission Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw KYC Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ KYC Response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed KYC Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `KYC submission failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "KYC verification failed");
      }

      console.log("✅ KYC verification submitted successfully!");
      return responseData;
    } catch (error) {
      console.error("❌ KYC submission failed:", error);
      throw error;
    }
  }

  /**
   * Submit AML verification with financial details
   * POST /api/aml/verify
   */
  async submitAMLVerification(amlData) {
    try {
      console.log("📋 Starting AML verification submission...");

      const formData = new FormData();

      // Email session
      formData.append("email", amlData.email);

      // Source of investment funds
      formData.append("source_of_funds", amlData.sourceOfFunds);

      // If "Other" is selected, include the details
      if (amlData.otherSourceDetails) {
        formData.append("other_source_details", amlData.otherSourceDetails);
      }

      // Annual income
      formData.append("annual_income", amlData.annualIncome);

      // Net worth
      formData.append("net_worth", amlData.netWorth);

      // Bank statement document
      if (amlData.bankStatement instanceof File) {
        formData.append("bank_statement", amlData.bankStatement);
      }

      const fullUrl = `${this.baseURL}/aml/verify`;

      console.log("📤 AML FormData preparation complete");
      console.log("📋 AML FormData entries:");
      for (let pair of formData.entries()) {
        if (pair[0].includes("statement")) {
          console.log(
            `  ${pair[0]}: File - ${pair[1].name} (${pair[1].size} bytes)`
          );
        } else {
          console.log(`  ${pair[0]}:`, pair[1]);
        }
      }

      const response = await fetch(fullUrl, {
        method: "POST",
        headers: {
          "X-API-KEY": API_KEY,
          // Don't set Content-Type for FormData - browser will set it with boundary
        },
        body: formData,
      });

      console.log(
        "📡 AML Submission Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw AML Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ AML Response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed AML Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `AML submission failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "AML verification failed");
      }

      console.log("✅ AML verification submitted successfully!");
      return responseData;
    } catch (error) {
      console.error("❌ AML submission failed:", error);
      throw error;
    }
  }

  /**
   * Get AML verification details for an investor
   * GET /api/aml/view
   */
  async getAMLVerification(email) {
    try {
      console.log("📋 Fetching AML verification data for:", email);

      const fullUrl = `${this.baseURL}/aml/view`;

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: {
          "X-API-KEY": API_KEY,
          "Accept": "application/json",
        },
      });

      console.log(
        "📡 AML View Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw AML View Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ AML View Response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed AML View Response:", responseData);

      if (!response.ok) {
        // If 404, it means no AML record found - return null data
        if (response.status === 404) {
          console.log("ℹ️ No AML record found for this investor");
          return { status: true, data: null };
        }
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Failed to fetch AML data with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "Failed to fetch AML data");
      }

      console.log("✅ AML verification data fetched successfully!");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch AML data:", error);
      throw error;
    }
  }

  // Add this to your AuthApiService.js

  /**
   * Create a new project (multipart form data)
   * POST /api/projects
   */
  /**
   * Create a new project (multipart form data)
   * POST /api/projects - UPDATED TO MATCH API DOCUMENTATION
   */
  /**
 * Create a new project (multipart form data)
 * POST /api/projects - FIXED AUTHENTICATION HEADERS
 */
  async createProject(projectData) {
    try {
      console.log("🚀 Creating new project with actual form data...");

      const formData = new FormData();

      // ✅ BASIC FIELDS - Use actual data from projectData
      formData.append("profit_sharing", projectData.profit_sharing || "Monthly");

      // For array fields, take the first item or join them
      (projectData.risks || []).forEach((risk, index) => {
        formData.append("risks", risk || "");
      });
      (projectData.impact || []).forEach((impactItem, index) => {
        formData.append("impact", impactItem || "");
      });
      (projectData.advantages || []).forEach((advantage, index) => {
        formData.append("advantages", advantage || "");
      });
      (projectData.challenges || []).forEach((challenge, index) => {
        formData.append("challenges", challenge || "");
      });
      (projectData.disadvantages || []).forEach((disadvantage, index) => {
        formData.append("disadvantages", disadvantage || "");
      });

      formData.append("crowdfunding_share_amount", projectData.crowdfunding_share_amount || "");
      formData.append("fund_raising_amount", projectData.fund_raising_amount || "");
      formData.append("linkedin_profile", projectData.linkedin_profile || "");
      formData.append("crowdfunding_share", projectData.crowdfunding_share || "");
      formData.append("share_value[current]", projectData.current_share_value || "");
      formData.append("share_value[current_after_1_year]", projectData.after_1_year_share_value || "");
      formData.append("share_value[current_after_5_years]", projectData.after_5_year_share_value || "");


      formData.append("facebook_profile", projectData.facebook_profile || "");
      formData.append("profit_within_days", projectData.profit_within_days || "");
      formData.append("share_value", projectData.share_value || "");
      formData.append("share_value_type", projectData.share_value_type || "");
      formData.append("stage_of_project", projectData.stage_of_project || "Ideation");
      formData.append("money_raising_for", projectData.money_raising_for || "Individual");
      
     
      formData.append("has_company_website", projectData.has_company_website || "no");
      if (projectData.has_company_website === "yes") {
        formData.append("company_url", projectData.company_url || "");
        console.log("🌐 Company URL included in update:", projectData.company_url);
      } else {
        formData.append("company_url", "");
        console.log("🌐 Company URL excluded in update (has_company_website is no)");
      }
      formData.append("location", projectData.location || "UAE");
      formData.append("subtitle", projectData.subtitle || "");
      formData.append("bank_location", projectData.bank_location || "UAE");
      formData.append("title", projectData.title || "");
      formData.append("instagram_profile", projectData.instagram_profile || "");
      formData.append("description", projectData.description || "");
      formData.append("category", projectData.subCategory || "Audio");

      // ✅ COMPLEX OBJECTS - USE ACTUAL FORM DATA

      // Market Competitors - Use the actual data from your form
      const marketCompetitorsData = projectData.marketCompetitors && projectData.marketCompetitors.length > 0
        ? projectData.marketCompetitors.map(competitor => ({
          name: competitor.name || "",
          website: competitor.website || "",
          features: competitor.features?.map(feature => feature.name).filter(name => name && name.trim() !== "") || [],
          functions: competitor.features?.map(feature => ({
            name: feature.name || "",
            description: feature.description || ""
          })).filter(f => (f.name && f.name.trim() !== "") || (f.description && f.description.trim() !== "")) || []
        }))
        : [{
          features: [],
          functions: [],
          name: "",
          website: ""
        }];

      console.log("📊 Market Competitors Data:", marketCompetitorsData);
      formData.append("market_competitors", JSON.stringify(marketCompetitorsData));

      // Fund Breakdown - Use the actual data from your form
      const fundBreakdownData = projectData.fund_breakdown && projectData.fund_breakdown.length > 0
        ? projectData.fund_breakdown.map(stage => ({
          amount: stage.amount || "",
          stage: stage.stage || "",
          time_interval: stage.time_interval || ""
        }))
        : [
          { amount: "", stage: "", time_interval: "" },
          { amount: "", stage: "", time_interval: "" }
        ];

      console.log("📊 Fund Breakdown Data:", fundBreakdownData);
      formData.append("fund_breakdown", JSON.stringify(fundBreakdownData));

      // Market Alternatives - Use the actual data from your form
      const marketAlternativesData = projectData.marketAlternatives && projectData.marketAlternatives.length > 0
        ? projectData.marketAlternatives.map(alternative => ({
          name: alternative.name || "",
          website: alternative.website || ""
        }))
        : [{ name: "", website: "" }];

      console.log("📊 Market Alternatives Data:", marketAlternativesData);
      formData.append("market_alternatives", JSON.stringify(marketAlternativesData));

      // Stage Data - Use the actual data from your form
      const stageData = {
        total_shareholders: projectData.stage_data?.total_shareholders || "No",
        investment_amount: projectData.stage_data?.investment_amount || "",
        total_investment: projectData.stage_data?.total_investment || "No",
        profits: projectData.stage_data?.profits?.filter(p => p && p.trim() !== "") || [""],
        public_shares_percentage: projectData.stage_data?.public_shares_percentage || "",

        shareholders_list: projectData.stage_data?.shareholders_list?.map((shareholder, index) => ({
          amount_invested: shareholder.amount_invested || "",
          name: shareholder.name || "",
          photo: "",
          photo_path: "",
          shares_percentage: shareholder.shares_percentage || ""
        })) || [],
        revenues: projectData.stage_data?.revenues?.filter(r => r && r.trim() !== "") || [""],
        launched_date: projectData.stage_data?.launched_date || "",
        next_5_year_projection: projectData.stage_data?.next_5_year_projection?.filter(p => p && p.trim() !== "") || [""],
        launching_date: projectData.stage_data?.launching_date || ""
      };

      console.log("📊 Stage Data:", stageData);
      formData.append("stage_data", JSON.stringify(stageData));

      // ✅ SHAREHOLDER PHOTO UPLOADS - ADD THIS SECTION
      // ✅ SHAREHOLDER PHOTO UPLOADS - FIXED (using template literals)
      if (projectData.stage_data?.shareholders_list?.length) {
        projectData.stage_data.shareholders_list.forEach((sh, i) => {
          formData.append(`shareholders_list[${i}][name]`, sh.name || "");
          formData.append(`shareholders_list[${i}][amount_invested]`, sh.amount_invested || "");
          formData.append(`shareholders_list[${i}][shares_percentage]`, sh.shares_percentage || "");

          if (sh.photo instanceof File) {
            formData.append(`shareholders_list[${i}][photo]`, sh.photo);
            console.log(`👤 Shareholder ${i + 1} photo appended:`, sh.photo.name);
          }
        });
      }

      // Problems Solving - Use the actual data from your form
      const problemsSolvingData = projectData.problems_solving && projectData.problems_solving.length > 0
        ? projectData.problems_solving.map(problem => ({
          question: problem.question || "",
          answer: problem.answer || ""
        }))
        : [{ question: "", answer: "" }];

      console.log("📊 Problems Solving Data:", problemsSolvingData);
      formData.append("problems_solving", JSON.stringify(problemsSolvingData));

      // Google Meet - Use the actual data from your form
      const googleMeetData = {
        link: projectData.google_meet?.link || "",
        time: projectData.google_meet?.daily_update?.time || new Date().toISOString(),
        update: projectData.google_meet?.daily_update?.enabled === 'Yes' ? "daily" :
          projectData.google_meet?.weekly_update?.enabled === 'Yes' ? "weekly" : "none"
      };

      console.log("📊 Google Meet Data:", googleMeetData);
      formData.append("google_meet", JSON.stringify(googleMeetData));

      // ✅ FILE UPLOADS
      if (projectData.logo instanceof File) {
        formData.append("logo", projectData.logo);
        console.log("📸 Logo file added:", projectData.logo.name);
      } else {
        formData.append("logo", "");
        console.log("📸 No logo file");
      }

      if (projectData.banner instanceof File) {
        formData.append("banner", projectData.banner);
        console.log("🖼️ Banner file added:", projectData.banner.name);
      } else {
        formData.append("banner", "");
        console.log("🖼️ No banner file");
      }

      // ✅ COMPANY URL
      

      const fullUrl = `${this.baseURL}/projects`;

      console.log("📤 FINAL FormData being sent:");
      for (let pair of formData.entries()) {
        if (pair[0] === "logo" || pair[0] === "banner") {
          console.log(`  ${pair[0]}:`, pair[1].name || 'empty');
        } else if (pair[0] === "market_competitors" ||
          pair[0] === "fund_breakdown" ||
          pair[0] === "market_alternatives" ||
          pair[0] === "stage_data" ||
          pair[0] === "problems_solving" ||
          pair[0] === "google_meet") {
          try {
            const parsed = JSON.parse(pair[1]);
            console.log(`  ${pair[0]}:`, JSON.stringify(parsed, null, 2));
          } catch (e) {
            console.log(`  ${pair[0]}:`, pair[1]);
          }
        } else {
          console.log(`  ${pair[0]}:`, pair[1]);
        }
      }

      // ✅ Get authentication headers
      const authHeaders = this.getAuthHeaders();

      const response = await fetch(fullUrl, {
        method: "POST",
        headers: {
          ...authHeaders,
        },
        body: formData,
        credentials: "include",
      });

      console.log("📡 Response Status:", response.status, response.statusText);

      const responseText = await response.text();
      console.log("📦 Raw Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Response is not JSON");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
          responseData?.error ||
          `Project creation failed with status ${response.status}`
        );
      }

      // Treat 2xx with identifiers as success even if status flag missing/false
      if (
        response.ok && (
          responseData?.status === true ||
          responseData?.project_id ||
          responseData?.id
        )
      ) {
        console.log("✅ Project created successfully!");
        return responseData;
      }

      // If body is empty/non-JSON but status is ok, consider success
      if (response.ok && (!responseText || typeof responseData !== 'object')) {
        console.log("✅ Project created (empty or non-JSON success response)");
        return { status: true };
      }

      // Fallback: respect message
      throw new Error(responseData?.message || "Project creation failed");
    } catch (error) {
      console.error("❌ Project creation failed:", error);
      throw error;
    }
  }
  /**
   * Get all projects for the current user
   * GET /api/projects
   */
  // ============================
  // ✅ PROJECTS ENDPOINTS
  // ============================

  /**
   * Get projects by user email
   * GET /api/projects?email=user@example.com
   */
  async getProjects(email = null) {
    try {
      console.log("📋 Fetching projects...");

      // If no email provided, try to get from localStorage
      let userEmail = email;
      if (!userEmail) {
        const userData = sessionStorage.getItem("user");
        if (userData) {
          try {
            const user = JSON.parse(userData);
            userEmail = user.email;
          } catch (error) {
            console.warn("Failed to parse user data for email:", error);
          }
        }
      }

      if (!userEmail) {
        console.warn(
          "⚠️ No user email available for getProjects - returning empty list for public view"
        );
        return { projects: [] };
      }

      const normalizedEndpoint = "/projects";
      const fullUrl = `${this.baseURL
        }${normalizedEndpoint}?email=${encodeURIComponent(userEmail)}`;

      console.log("🔗 Projects Request URL:", fullUrl);

      // Use auth headers to include token if available
      const headers = this.getAuthHeaders();
      headers["Content-Type"] = "application/json";

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      console.log(
        "📡 Projects Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Projects Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Projects response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Projects Response:", responseData);

      // Handle specific response codes
      if (response.status === 400) {
        return { projects: [] };
      }

      if (response.status === 404) {
        // If no projects found, return empty array instead of throwing error
        if (
          responseData.message &&
          responseData.message.includes("No projects found")
        ) {
          console.log("📭 No projects found for user");
          return { projects: [], message: responseData.message };
        }
        throw new Error(responseData.message || "Projects not found");
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Projects request failed with status ${response.status}`
        );
      }

      // Handle different response structures
      const projects = responseData.projects || responseData.data || [];
      console.log(`✅ Found ${projects.length} projects`);
      return { projects, ...responseData };
    } catch (error) {
      console.error("❌ Failed to fetch projects:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("Missing email") ||
        error.message.includes("400")
      ) {
        return { projects: [] };
      } else if (
        error.message.includes("No projects found") ||
        error.message.includes("404")
      ) {
        throw new Error("No projects found for this user.");
      } else if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else {
        throw new Error(
          error.message || "Failed to fetch projects. Please try again."
        );
      }
    }
  }
  /**
 * Get project status bar (amount raising vs raised)
 * GET /api/home/project/status?project_id={project_id}
 */
  async getProjectStatus(projectId) {
    try {
      console.log("📊 Fetching project status...", projectId);

      const normalizedEndpoint = "/home/project/status";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}?project_id=${projectId}`;

      console.log("🔗 Project Status Request URL:", fullUrl);

      const headers = {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
      };

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      console.log(
        "📡 Project Status Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Project Status Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Project Status response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Project Status Response:", responseData);

      // Handle specific response codes
      if (response.status === 400) {
        throw new Error(responseData.message || "Missing project_id parameter");
      }

      if (response.status === 404) {
        throw new Error(responseData.message || "Project not found");
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Project status request failed with status ${response.status}`
        );
      }

      console.log("✅ Project status fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch project status:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("Missing project_id") ||
        error.message.includes("400")
      ) {
        throw new Error("Project ID is required to fetch status.");
      } else if (
        error.message.includes("Project not found") ||
        error.message.includes("404")
      ) {
        throw new Error("Project not found. Please check the project ID.");
      } else if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else {
        throw new Error(
          error.message || "Failed to load project status. Please try again."
        );
      }
    }
  }

  /**
 * Get public project details (accessible by investors)
 * GET /api/projects/{project_id}
 */
async getPublicProjectDetails(projectId) {
  try {
    console.log('📋 Fetching public project details:', projectId);

    if (!projectId) {
      throw new Error('Project ID is required');
    }

    const normalizedEndpoint = `/projects/${projectId}`;
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    console.log('🔗 Public Project Details Request URL:', fullUrl);

    const headers = {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });

    console.log('📡 Public Project Details Response Status:', response.status);

    const responseText = await response.text();
    console.log('📦 Raw Public Project Details Response:', responseText);

    let responseData;
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Public Project Details response is not JSON');
      responseData = { message: responseText };
    }

    console.log('📊 Parsed Public Project Details Response:', responseData);

    // Handle specific response codes
    if (response.status === 404) {
      throw new Error(responseData.message || 'Project not found');
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
          `Public project details request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch project details');
    }

    console.log('✅ Public project details fetched successfully');
    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch public project details:', error);

    // Provide user-friendly error messages
    if (
      error.message.includes('Project not found') ||
      error.message.includes('404')
    ) {
      throw new Error('Project not found. Please check the project ID.');
    } else if (
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch')
    ) {
      throw new Error(
        'Network connection failed. Please check your internet connection.'
      );
    } else {
      throw new Error(
        error.message || 'Failed to load project details. Please try again.'
      );
    }
  }
}

  // ============================
  // ✅ PROJECTS ENDPOINTS
  // ============================

  /**
   * Update an existing project
   * PUT /api/projects/{project_id}
   */
  /**
 * Update an existing project
 * PUT /api/projects/{project_id}
 */
  async updateProject(projectId, projectData) {
    try {
      console.log("🔄 Updating project:", projectId);

      // ✅ VALIDATE PROJECT ID
      if (!projectId) {
        throw new Error("Project ID is required for update");
      }

      const normalizedEndpoint = `/projects/${projectId}`;
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      console.log("🔗 Update Project URL:", fullUrl);
      console.log("📋 Project ID being used:", projectId);

      // Use FormData for file uploads
      const formData = new FormData();

      // ✅ ADD PROJECT ID TO FORM DATA (in case backend needs it in body too)
      formData.append("project_id", projectId);

      // ✅ BASIC INFORMATION - Match CreateProject structure
      formData.append("title", projectData.title || "");
      formData.append("subtitle", projectData.subtitle || "");
      formData.append("description", projectData.description || "");
      formData.append("money_raising_for", projectData.money_raising_for || "Individual");
      formData.append("fund_raising_amount", projectData.fund_raising_amount || "");
      formData.append("profit_sharing", projectData.profit_sharing || "Monthly");
      formData.append("share_value", projectData.share_value || "");
      formData.append("location", projectData.location || "UAE");
      formData.append("bank_location", projectData.bank_location || "UAE");
      formData.append("stage_of_project", projectData.stage_of_project || "Ideation");
      formData.append("category", projectData.subCategory || "Audio");

      formData.append("has_company_website", projectData.has_company_website || "No");
      if (projectData.has_company_website === "Yes") {
        formData.append("company_url", projectData.company_url || "");
        console.log("🌐 Company URL included in update:", projectData.company_url);
      } else {
        formData.append("company_url", "");
        console.log("🌐 Company URL excluded in update (has_company_website is No)");
      }
      formData.append("facebook_profile", projectData.facebook_profile || "");
      formData.append("instagram_profile", projectData.instagram_profile || "");
      formData.append("linkedin_profile", projectData.linkedin_profile || "");
      formData.append("profit_within_days", projectData.profit_within_days || "");
      formData.append("crowdfunding_share", projectData.crowdfunding_share || "");
      formData.append("crowdfunding_share_amount", projectData.crowdfunding_share_amount || "");
      formData.append("current_share_value", projectData.current_share_value || "");
      formData.append("after_1_year_share_value", projectData.after_1_year_share_value || "");
      formData.append("after_5_year_share_value", projectData.after_5_year_share_value || "");

      // ✅ ARRAYS - Match CreateProject structure
      (projectData.advantages || []).forEach((advantage, index) => {
        if (advantage && advantage.trim()) {
          formData.append("advantages", advantage);
        }
      });

      (projectData.disadvantages || []).forEach((disadvantage, index) => {
        if (disadvantage && disadvantage.trim()) {
          formData.append("disadvantages", disadvantage);
        }
      });

      (projectData.challenges || []).forEach((challenge, index) => {
        if (challenge && challenge.trim()) {
          formData.append("challenges", challenge);
        }
      });

      (projectData.impact || []).forEach((impactItem, index) => {
        if (impactItem && impactItem.trim()) {
          formData.append("impact", impactItem);
        }
      });

      (projectData.risks || []).forEach((risk, index) => {
        if (risk && risk.trim()) {
          formData.append("risks", risk);
        }
      });

      // ✅ COMPLEX OBJECTS - Match CreateProject structure exactly

      // Problems Solving
      const problemsSolvingData = (projectData.problems_solving || []).map(problem => ({
        question: problem.question || "",
        answer: problem.answer || ""
      }));
      formData.append("problems_solving", JSON.stringify(problemsSolvingData));

      // Market Alternatives
      const marketAlternativesData = (projectData.marketAlternatives || []).map(alternative => ({
        name: alternative.name || "",
        website: alternative.website || ""
      }));
      formData.append("market_alternatives", JSON.stringify(marketAlternativesData));

      // Market Competitors
      const marketCompetitorsData = (projectData.marketCompetitors || []).map(competitor => ({
        name: competitor.name || "",
        website: competitor.website || "",
        features: (competitor.features || []).map(feature => feature.name).filter(name => name && name.trim()),
        functions: (competitor.features || []).map(feature => ({
          name: feature.name || "",
          description: feature.description || ""
        })).filter(f => (f.name && f.name.trim()) || (f.description && f.description.trim()))
      }));
      formData.append("market_competitors", JSON.stringify(marketCompetitorsData));

      // Fund Breakdown
      const fundBreakdownData = (projectData.fund_breakdown || []).map(stage => ({
        amount: stage.amount || "",
        stage: stage.stage || "",
        time_interval: stage.time_interval || ""
      }));
      formData.append("fund_breakdown", JSON.stringify(fundBreakdownData));

      // Stage Data
      const stageData = {
        total_investment: projectData.stage_data?.total_investment || "",
        investment_amount: projectData.stage_data?.investment_amount || "",
        total_shareholders_option: projectData.stage_data?.total_shareholders_option || "",
        total_shareholders: projectData.stage_data?.total_shareholders || "",
        shareholder_name: projectData.stage_data?.shareholder_name || "",
        shareholder_photo: projectData.stage_data?.shareholder_photo || null,
        shareholders_list: (projectData.stage_data?.shareholders_list || []).map(shareholder => ({
          name: shareholder.name || "",
          amount_invested: shareholder.amount_invested || "",
          shares_percentage: shareholder.shares_percentage || "",
          photo: shareholder.photo ? shareholder.photo.name : "",
          photo_path: shareholder.photo ? `uploads/projects/shareholders/${shareholder.photo.name}` : ""
        })),
        launched_date: projectData.stage_data?.launched_date || "",
        launching_date: projectData.stage_data?.launching_date || "",
        profits: (projectData.stage_data?.profits || []).filter(p => p && p.trim()),
        public_shares_percentage: projectData.stage_data?.public_shares_percentage || "",
        revenues: (projectData.stage_data?.revenues || []).filter(r => r && r.trim()),
        next_5_year_projection: (projectData.stage_data?.next_5_year_projection || []).filter(p => p && p.trim())
      };
      formData.append("stage_data", JSON.stringify(stageData));

      // Google Meet
      const googleMeetData = {
        link: projectData.google_meet?.link || "",
        daily_update: {
          enabled: projectData.google_meet?.daily_update?.enabled === 'Yes',
          time: projectData.google_meet?.daily_update?.time || ""
        },
        weekly_update: {
          enabled: projectData.google_meet?.weekly_update?.enabled === 'Yes',
          time: {
            day: projectData.google_meet?.weekly_update?.time?.day || "",
            time: projectData.google_meet?.weekly_update?.time?.time || ""
          }
        }
      };
      formData.append("google_meet", JSON.stringify(googleMeetData));

      // ✅ FILE UPLOADS
      if (projectData.logo instanceof File) {
        formData.append("logo", projectData.logo);
        console.log("📸 Logo file added:", projectData.logo.name);
      }

      if (projectData.banner instanceof File) {
        formData.append("banner", projectData.banner);
        console.log("🖼️ Banner file added:", projectData.banner.name);
      }

      // ✅ SHAREHOLDER PHOTOS
      if (projectData.stage_data?.shareholders_list) {
        projectData.stage_data.shareholders_list.forEach((shareholder, index) => {
          if (shareholder.photo instanceof File) {
            formData.append(shareholder.photo.name, shareholder.photo);
            console.log(`👤 Shareholder ${index + 1} photo added:`, shareholder.photo.name);
          }
        });
      }

      console.log("📤 Project update form data preparation complete");
      console.log("📋 FormData entries:");
      for (let pair of formData.entries()) {
        if (pair[0] === "logo" || pair[0] === "banner") {
          console.log(`  ${pair[0]}: File - ${pair[1].name} (${pair[1].size} bytes)`);
        } else if (pair[0].includes("_competitors") || pair[0].includes("_alternatives") ||
          pair[0].includes("_breakdown") || pair[0].includes("problems_solving") ||
          pair[0].includes("stage_data") || pair[0].includes("google_meet")) {
          try {
            console.log(`  ${pair[0]}:`, JSON.parse(pair[1]));
          } catch (e) {
            console.log(`  ${pair[0]}:`, pair[1]);
          }
        } else {
          console.log(`  ${pair[0]}:`, pair[1]);
        }
      }

      // ✅ Get authentication headers
      const authHeaders = this.getAuthHeaders();

      const response = await fetch(fullUrl, {
        method: "PUT",
        headers: {
          ...authHeaders,
          // Don't set Content-Type for FormData - browser will set it with boundary
        },
        body: formData,
        credentials: "include",
      });

      console.log("📡 Project Update Response Status:", response.status, response.statusText);

      const responseText = await response.text();
      console.log("📦 Raw Update Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Update response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Update Response:", responseData);

      // ✅ IMPROVED ERROR HANDLING
      if (!response.ok) {
        // Check for specific "project_id not found" error
        if (response.status === 404) {
          if (responseData.message && responseData.message.includes("project_id") ||
            responseData.message && responseData.message.includes("not found")) {
            throw new Error(`Project not found with ID: ${projectId}. Please check the project ID.`);
          }
          throw new Error(`Project not found (404). ID: ${projectId}`);
        }

        throw new Error(
          responseData?.message ||
          responseData?.error ||
          `Project update failed with status ${response.status}`
        );
      }

      // ✅ SUCCESS HANDLING
      if (response.ok && (responseData?.status === true || responseData?.project_id || responseData?.id)) {
        console.log("✅ Project updated successfully!");
        return responseData;
      }

      if (response.ok && (!responseText || typeof responseData !== 'object')) {
        console.log("✅ Project updated (empty or non-JSON success response)");
        return { status: true };
      }

      throw new Error(responseData?.message || "Project update failed");
    } catch (error) {
      console.error("❌ Project update failed:", error);

      // ✅ SPECIFIC ERROR FOR PROJECT ID ISSUES
      if (error.message.includes("Project not found") || error.message.includes("project_id")) {
        throw new Error(`Project ID issue: ${error.message}. Please check if the project exists and you have permission to edit it.`);
      }

      throw error;
    }
  }

  /**
   * Delete a project
   * DELETE /api/projects/{project_id}
   */
  async deleteProject(projectId) {
    try {
      console.log("🗑️ Deleting project:", projectId);

      const normalizedEndpoint = `/projects/${projectId}`;
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      console.log("🔗 Delete Project URL:", fullUrl);

      // Get authentication headers
      const authHeaders = this.getAuthHeaders();

      const response = await fetch(fullUrl, {
        method: "DELETE",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      console.log(
        "📡 Delete Project Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Delete Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Delete response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Delete Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Project deletion failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "Project deletion failed");
      }

      console.log("✅ Project deleted successfully!");
      return responseData;
    } catch (error) {
      console.error("❌ Project deletion failed:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("not found") ||
        error.message.includes("404")
      ) {
        throw new Error("Project not found or already deleted.");
      } else if (
        error.message.includes("unauthorized") ||
        error.message.includes("401")
      ) {
        throw new Error("You are not authorized to delete this project.");
      } else if (
        error.message.includes("forbidden") ||
        error.message.includes("403")
      ) {
        throw new Error("You do not have permission to delete this project.");
      } else {
        throw new Error(
          error.message || "Failed to delete project. Please try again."
        );
      }
    }
  }

  /**
   * Get complete project view from investor dashboard
   * GET /api/investor/project/{project_id}
   
   * Add project to investor dashboard
   * GET /api/investor/add_project?project_id={project_id}
   */
  async addProjectToInvestorDashboard(projectId) {
    try {
      console.log("📥 Adding project to investor dashboard:", projectId);

      const normalizedEndpoint = `/investor/add_project?project_id=${projectId}`;
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      console.log("🔗 Add Project to Investor URL:", fullUrl);

      // Get authentication headers
      const authHeaders = this.getAuthHeaders();

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: {
          ...authHeaders,
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      console.log(
        "📡 Add Project Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Add Project Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Add Project response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Add Project Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Add project failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "Add project failed");
      }

      console.log("✅ Project added to investor dashboard successfully!");
      return responseData;
    } catch (error) {
      console.error("❌ Add project to investor dashboard failed:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("not found") ||
        error.message.includes("404")
      ) {
        throw new Error("Project not found.");
      } else if (
        error.message.includes("already exists") ||
        error.message.includes("duplicate")
      ) {
        throw new Error("Project is already in your dashboard.");
      } else if (
        error.message.includes("unauthorized") ||
        error.message.includes("401")
      ) {
        throw new Error("You are not authorized to add this project.");
      } else {
        throw new Error(
          error.message ||
          "Failed to add project to dashboard. Please try again."
        );
      }
    }
  }

  /**
   * Test the actual API endpoint directly
   */
  /**
   * Test the actual API endpoint directly
   */

  // ============================
  // ✅ INVESTOR DASHBOARD ENDPOINTS
  // ============================

  /**

 * Get collapsed view of investor dashboard projects
 * GET /api/investor/dashboard
 */
  async getInvestorDashboard() {
    try {

      const normalizedEndpoint = "/investor/dashboard";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;


      // 🔥 CRITICAL FIX: Use getAuthHeaders() which includes the user token
      const authHeaders = this.getAuthHeaders();
      authHeaders["Content-Type"] = "application/json";


      const response = await fetch(fullUrl, {
        method: "GET",
        headers: authHeaders,
        credentials: "include",
      });



      const responseText = await response.text();

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Dashboard response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }


      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Dashboard request failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "Dashboard request failed");
      }

      console.log("✅ Investor dashboard fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch investor dashboard:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else if (
        error.message.includes("401") ||
        error.message.includes("unauthorized") ||
        error.message.includes("Not logged in")
      ) {
        throw new Error("Please log in again to access your dashboard.");
      } else {
        throw new Error(
          error.message || "Failed to load dashboard. Please try again."
        );
      }
    }
  }

  // ============================
  // ✅ INVESTOR INVESTMENTS ENDPOINT
  // ============================

  /**
   * Get all investments made by the investor
   * GET /api/investor/investments
   */
  async getInvestorInvestments() {
    try {
      const normalizedEndpoint = "/investor/investments";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      // Use auth headers to include token
      const authHeaders = this.getAuthHeaders();
      authHeaders["Content-Type"] = "application/json";

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: authHeaders,
        credentials: "include",
      });

     

      const responseText = await response.text();

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Investments response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }


      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Investments request failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || "Investments request failed");
      }

      console.log("✅ Investor investments fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch investor investments:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else if (
        error.message.includes("401") ||
        error.message.includes("unauthorized") ||
        error.message.includes("Not logged in")
      ) {
        throw new Error("Please log in again to access your investments.");
      } else {
        throw new Error(
          error.message || "Failed to load investments. Please try again."
        );
      }
    }
  }

  // ============================
  // ✅ GOOGLE MEET HISTORY ENDPOINT
  // ============================

  /**
   * Get Google Meet join history for investor
   * GET /api/investor/meeting-history
   */


  // ============================
  // ✅ INVESTOR SHOWCASE ENDPOINT
  // ============================

  /**
   * Get investors showcase (public endpoint)
   * GET /api/investment-limit/investors-showcase
   */
  async getInvestorsShowcase() {
    try {
      console.log("🌟 Fetching investors showcase...");

      const normalizedEndpoint = "/investment-limit/investors-showcase";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      console.log("🔗 Investors Showcase Request URL:", fullUrl);

      const headers = {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
        // This is a public endpoint, so no authentication needed
      };

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      console.log(
        "📡 Investors Showcase Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Investors Showcase Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn(
          "⚠️ Investors Showcase response is not JSON, using raw text"
        );
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Investors Showcase Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Investors showcase request failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(
          responseData.message || "Investors showcase request failed"
        );
      }

      console.log("✅ Investors showcase fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch investors showcase:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else {
        throw new Error(
          error.message ||
          "Failed to load investors showcase. Please try again."
        );
      }
    }
  }

  // ============================
  // ✅ HOME/STATS ENDPOINTS
  // ============================

  /**
   * Get counts of humans (founders, investors, amount raised)
   * GET /api/home/counts/humans
   */
  async getHumanCounts() {
    try {
      console.log("📊 Fetching human counts...");

      const normalizedEndpoint = "/home/counts/humans";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      console.log("🔗 Human Counts Request URL:", fullUrl);

      const headers = {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
      };

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      console.log(
        "📡 Human Counts Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Human Counts Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Human Counts response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Human Counts Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Human counts request failed with status ${response.status}`
        );
      }

      console.log("✅ Human counts fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch human counts:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else {
        throw new Error(
          error.message ||
          "Failed to load platform statistics. Please try again."
        );
      }
    }
  }
  // ============================
// ✅ ADMIN CHAT ENDPOINTS
// ============================

/**
 * Get messages from all founders to platform (Admin view)
 * GET /api/chats/platform-received-from-founder
 */
async getPlatformMessagesFromFounders() {
  try {

    const normalizedEndpoint = '/chats/platform-received-from-founder';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    const authHeaders = this.getAuthHeaders();
    authHeaders['Content-Type'] = 'application/json';

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: authHeaders,
      credentials: 'include',
    });

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      responseData = { message: responseText };
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Failed to fetch founder messages with status ${response.status}`
      );
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch founder messages:', error);
    throw error;
  }
}

/**
 * Get messages from all investors to platform (Admin view)
 * GET /api/chats/platform-received-from-investor
 */
async getPlatformMessagesFromInvestors() {
  try {

    const normalizedEndpoint = '/chats/platform-received-from-investor';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    const authHeaders = this.getAuthHeaders();
    authHeaders['Content-Type'] = 'application/json';

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: authHeaders,
      credentials: 'include',
    });

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      responseData = { message: responseText };
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Failed to fetch investor messages with status ${response.status}`
      );
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch investor messages:', error);
    throw error;
  }
}

/**
 * Get chat history between platform/admin and a specific founder
 * GET /api/chats/chat-history/founder-platform?email={email}
 */
async getAdminFounderChatHistory(founderEmail) {
  try {

    if (!founderEmail) {
      throw new Error('Founder email is required');
    }

    const normalizedEndpoint = '/chats/chat-history/founder-platform';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}?email=${encodeURIComponent(founderEmail)}`;

    const authHeaders = this.getAuthHeaders();
    authHeaders['Content-Type'] = 'application/json';

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: authHeaders,
      credentials: 'include',
    });

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      responseData = { message: responseText };
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Failed to fetch chat history with status ${response.status}`
      );
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch admin-founder chat history:', error);
    throw error;
  }
}

/**
 * Get chat history between platform/admin and a specific investor
 * GET /api/chats/chat-history/investor-platform?email={email}
 */
async getAdminInvestorChatHistory(investorEmail) {
  try {

    if (!investorEmail) {
      throw new Error('Investor email is required');
    }

    const normalizedEndpoint = '/chats/chat-history/investor-platform';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}?email=${encodeURIComponent(investorEmail)}`;

    const authHeaders = this.getAuthHeaders();
    authHeaders['Content-Type'] = 'application/json';

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: authHeaders,
      credentials: 'include',
    });

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      responseData = { message: responseText };
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Failed to fetch chat history with status ${response.status}`
      );
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch admin-investor chat history:', error);
    throw error;
  }
}

async getInvestorPlatformChatHistory() {
  try {

    const normalizedEndpoint = '/chats/chat-history/investor-platform';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    const authHeaders = this.getAuthHeaders();
    authHeaders['Content-Type'] = 'application/json';

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: authHeaders,
      credentials: 'include',
    });

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      responseData = { message: responseText };
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Failed to fetch chat history with status ${response.status}`
      );
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch investor-platform chat history:', error);
    throw error;
  }
}

/**
 * Platform/Admin sends message to founder
 * POST /api/chats/platform-to-founder
 */
async sendAdminMessageToFounder(founderEmail, message) {
  try {

    if (!founderEmail || !message) {
      throw new Error('Founder email and message are required');
    }

    const payload = {
      email: founderEmail,
      message: message
    };

    const response = await this.makeRequest('/chats/platform-to-founder', payload);

    return response;
  } catch (error) {
    console.error('❌ Failed to send message to founder:', error);
    throw error;
  }
}

/**
 * Platform/Admin sends message to investor
 * POST /api/chats/platform-to-investor
 */
async sendAdminMessageToInvestor(investorEmail, message) {
  try {

    if (!investorEmail || !message) {
      throw new Error('Investor email and message are required');
    }

    const payload = {
      email: investorEmail,
      message: message
    };

    const response = await this.makeRequest('/chats/platform-to-investor', payload);

    return response;
  } catch (error) {
    console.error('❌ Failed to send message to investor:', error);
    throw error;
  }
}

// Add these methods to your AuthApiService class

/**
 * Investor sends message to platform
 * POST /api/chats/investor-to-platform
 */
 async sendMessageToPlatform(messageData) {
  try {

    if (!messageData.email || !messageData.message) {
      throw new Error('Email and message are required');
    }

    const normalizedEndpoint = '/chats/investor-to-platform';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    console.log('🔗 Send to Platform URL:', fullUrl);

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(messageData),
      credentials: 'include',
    });


    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Send to Platform response is not JSON');
      responseData = { message: responseText };
    }


    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Send to platform failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to send message to platform');
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to send message to platform:', error);
    throw error;
  }
}

/**
 * Investor receives messages from platform
 * GET /api/chats/investor-received-from-platform
 */
async getInvestorReceivedFromPlatform() {
  try {

    const normalizedEndpoint = '/chats/investor-received-from-platform';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;


    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });


    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Get from Platform response is not JSON');
      responseData = { message: responseText };
    }


    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Get from platform failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch messages from platform');
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch messages from platform:', error);
    throw error;
  }
}


/**
 * Platform receives messages from investors (for chat history)
 * GET /api/chats/platform-received-from-investor
 */
 async getPlatformReceivedFromInvestor() {
  try {

    const normalizedEndpoint = '/chats/platform-received-from-investor';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;


    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });


    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Platform Received response is not JSON');
      responseData = { message: responseText };
    }


    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Platform received failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch platform received messages');
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch platform received messages:', error);
    throw error;
  }
}
  

  // ============================
  // ✅ HOME/STATS ENDPOINTS - STAGE COUNTS
  // ============================

  /**
   * Get counts of projects stage-wise (for graphs)
   * GET /api/home/counts/stages
   */
  async getStageCounts() {
    try {
      console.log("📊 Fetching stage counts...");

      const normalizedEndpoint = "/home/counts/stages";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      console.log("🔗 Stage Counts Request URL:", fullUrl);

      const headers = {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
      };

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      console.log(
        "📡 Stage Counts Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Stage Counts Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Stage Counts response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Stage Counts Response:", responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Stage counts request failed with status ${response.status}`
        );
      }

      console.log("✅ Stage counts fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch stage counts:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else {
        throw new Error(
          error.message || "Failed to load stage statistics. Please try again."
        );
      }
    }
  }

  // Add this to your AuthApiService.js file

/**
 * Set investment limit for a project
 * POST /api/investment-limit/set
 */
async setInvestmentLimit(limitData) {
  try {
    const payload = {
      project_id: limitData.project_id,
      min_amount: parseFloat(limitData.min_amount),
      max_amount: parseFloat(limitData.max_amount)
    };


    const normalizedEndpoint = '/investment-limit/set';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: headers,
      credentials: 'include',
      body: JSON.stringify(payload)
    });

    const responseText = await response.text();
    let responseData;
    
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Set limit response is not JSON');
      responseData = { message: responseText };
    }

    if (!response.ok) {
      throw new Error(responseData.message || `HTTP ${response.status}: Failed to set limit`);
    }

    return responseData;

  } catch (error) {
    console.error('❌ Failed to set investment limit:', error);

    // Provide user-friendly error messages
    if (error.message.includes('Project not found') || error.message.includes('404')) {
      throw new Error('Project not found. Please check the project ID.');
    } else if (error.message.includes('Invalid amount') || error.message.includes('amount')) {
      throw new Error('Invalid amount values. Min amount must be less than max amount.');
    } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
      throw new Error('Network connection failed. Please check your internet connection.');
    } else {
      throw new Error(error.message || 'Failed to set investment limit. Please try again.');
    }
  }
}

/**
 * Get all projects (Admin)
 * GET /api/projects/all
 */
async getAllProjects() {
  try {

    const normalizedEndpoint = '/projects/all';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;


    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });


    const responseText = await response.text();

    let responseData;
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ All Projects response is not JSON, using raw text');
      responseData = { message: responseText, raw: responseText };
    }


    // Handle specific response codes
    if (response.status === 401) {
      throw new Error('Unauthorized. Please log in as admin.');
    }

    if (response.status === 403) {
      throw new Error('Access forbidden. Admin privileges required.');
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        responseData.error ||
        `All projects request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch all projects');
    }

    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch all projects:', error);

    if (error.message.includes('Unauthorized') || error.message.includes('401')) {
      throw new Error('Please log in as admin to access all projects.');
    } else if (error.message.includes('forbidden') || error.message.includes('403')) {
      throw new Error('You do not have permission to view all projects.');
    } else if (
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch')
    ) {
      throw new Error(
        'Network connection failed. Please check your internet connection.'
      );
    } else {
      throw new Error(
        error.message || 'Failed to load projects. Please try again.'
      );
    }
  }
}

// Add these methods to your AuthApiService class

/**
 * Get investment limit for a project
 * GET /api/investment-limit/get?project_id={project_id}
 */
/**
 * Get investment limit for a project
 * GET /api/investment-limit/get?project_id={project_id}
 */
async getInvestmentLimit(projectId) {
  try {
    if (!projectId) {
      throw new Error('Project ID is required');
    }

    const normalizedEndpoint = '/investment-limit/get';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}?project_id=${projectId}`;

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Investment Limit response is not JSON');
      responseData = { message: responseText };
    }

    // Handle "limit not set" responses (both 200 and 404)
    if (
      !response.ok || 
      responseData.status === false ||
      (responseData.message && responseData.message.toLowerCase().includes('not set'))
    ) {
      return { 
        limits_set: false,
        min_amount: null,
        max_amount: null,
        message: responseData.message || 'Investment limit not set for this project'
      };
    }

    // Successful response with limits
    return {
      limits_set: true,
      min_amount: parseFloat(responseData.min_amount) || null,
      max_amount: parseFloat(responseData.max_amount) || null,
      status: responseData.status
    };

  } catch (error) {
    console.error('❌ Failed to fetch investment limit:', error);
    
    // Network errors - return as "not set" instead of throwing
    return {
      limits_set: false,
      min_amount: null,
      max_amount: null,
      message: 'Investment limit not set for this project'
    };
  }
}

/**
 * Update investment limit for a project
 * PUT /api/investment-limit/update
 */
async updateInvestmentLimit(limitData) {
  try {
    console.log('💰 Updating investment limit...', limitData);

    const payload = {
      project_id: limitData.project_id,
      min_amount: parseFloat(limitData.min_amount),
      max_amount: parseFloat(limitData.max_amount)
    };

    console.log('📝 Investment limit update payload:', payload);

    const response = await this.makePutRequest('/investment-limit/update', payload);

    console.log('✅ Investment limit updated successfully');
    return response;
  } catch (error) {
    console.error('❌ Failed to update investment limit:', error);

    if (error.message.includes('Project not found') || error.message.includes('404')) {
      throw new Error('Project not found. Please check the project ID.');
    } else if (error.message.includes('Invalid amount') || error.message.includes('amount')) {
      throw new Error('Invalid amount values. Min amount must be less than max amount.');
    } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
      throw new Error('Network connection failed. Please check your internet connection.');
    } else {
      throw new Error(error.message || 'Failed to update investment limit. Please try again.');
    }
  }
}

  // ============================
  // ✅ PROJECT INVESTORS ENDPOINT
  // ============================

  /**
   * Get total investors count for a project
   * GET /api/home/project/Investors?project_id={project_id}
   */
  async getProjectInvestors(projectId) {
    try {
      console.log("📊 Fetching project investors count...");

      const normalizedEndpoint = "/home/project/Investors";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}?project_id=${projectId}`;

      console.log("🔗 Project Investors Request URL:", fullUrl);

      const headers = {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
      };

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      console.log(
        "📡 Project Investors Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Project Investors Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn(
          "⚠️ Project Investors response is not JSON, using raw text"
        );
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Project Investors Response:", responseData);

      // Handle specific response codes
      if (response.status === 400) {
        throw new Error(responseData.message || "Missing project_id parameter");
      }

      if (response.status === 404) {
        throw new Error(responseData.message || "Project not found");
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Project investors request failed with status ${response.status}`
        );
      }

      console.log("✅ Project investors count fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch project investors count:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("Missing project_id") ||
        error.message.includes("400")
      ) {
        throw new Error("Project ID is required to fetch investor count.");
      } else if (
        error.message.includes("Project not found") ||
        error.message.includes("404")
      ) {
        throw new Error("Project not found. Please check the project ID.");
      } else if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else {
        throw new Error(
          error.message ||
          "Failed to load project investor count. Please try again."
        );
      }
    }
  }

  // ============================
  // ✅ PROJECT STATUS ENDPOINT
  // ============================

  /**
   * Get project status bar (amount raising vs raised)
   * GET /api/home/project/status?project_id={project_id}
   */
  async getProjectStatus(projectId) {
    try {
      console.log("📊 Fetching project status...", projectId);

      const normalizedEndpoint = "/home/project/status";
      const fullUrl = `${this.baseURL}${normalizedEndpoint}?project_id=${projectId}`;

      console.log("🔗 Project Status Request URL:", fullUrl);

      const headers = {
        "Content-Type": "application/json",
        "X-API-KEY": API_KEY,
      };

      const response = await fetch(fullUrl, {
        method: "GET",
        headers: headers,
        credentials: "include",
      });

      console.log(
        "📡 Project Status Response Status:",
        response.status,
        response.statusText
      );

      const responseText = await response.text();
      console.log("📦 Raw Project Status Response:", responseText);

      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn("⚠️ Project Status response is not JSON, using raw text");
        responseData = { message: responseText, raw: responseText };
      }

      console.log("📊 Parsed Project Status Response:", responseData);

      // Handle specific response codes
      if (response.status === 400) {
        throw new Error(responseData.message || "Missing project_id parameter");
      }

      if (response.status === 404) {
        throw new Error(responseData.message || "Project not found");
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          `Project status request failed with status ${response.status}`
        );
      }

      console.log("✅ Project status fetched successfully");
      return responseData;
    } catch (error) {
      console.error("❌ Failed to fetch project status:", error);

      // Provide user-friendly error messages
      if (
        error.message.includes("Missing project_id") ||
        error.message.includes("400")
      ) {
        throw new Error("Project ID is required to fetch status.");
      } else if (
        error.message.includes("Project not found") ||
        error.message.includes("404")
      ) {
        throw new Error("Project not found. Please check the project ID.");
      } else if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else {
        throw new Error(
          error.message || "Failed to load project status. Please try again."
        );
      }
    }
  }
  // ============================
  // ✅ PAYMENT CONFIRMATION ENDPOINT
  // ============================

  /**
   * Confirm payment (investment) in a project
   * POST /api/investor/confirm-payment
   */
  // ============================
  // ✅ PAYMENT CONFIRMATION ENDPOINT
  // ============================

/**
 * Confirm payment success after 3D Secure authentication
 * POST /api/investor/confirm-payment-success
 */
async createPaymentIntent(amount, currency = 'aed', description = '') {
  }



  // async createPaymentIntent(amount, currency = 'aed', description = '') {
  //   const amt = parseFloat(amount) || 0;
  //   const payload = {
  //     amount: amt,
  //     currency,
  //     ...(description ? { description } : {}),
  //   };
  //   console.log('🧾 PI create - primary payload:', payload);
  //   try {
  //     return await this.makeRequest('/investor/create-payment-intent', payload);
  //   } catch (e) {
  //     // Retry with minor units if server failed (possible format mismatch)
  //     const minor = Math.round(amt * 1);
  //     const altPayload = {
  //       amount: minor,
  //       currency,
  //       ...(description ? { description } : {}),
  //       use_minor_units: true,
  //     };
  //     console.warn('⚠️ PI create failed, retrying with minor units:', altPayload);
  //     return await this.makeRequest('/investor/create-payment-intent', altPayload);
  //   }
  // }

  /**
   * Create Stripe Payment Intent and return client secret
   * POST /api/investor/create-payment-intent
   */
  async createPaymentIntent(amount, currency = 'aed', description = '') {
    const amt = parseFloat(amount) || 0;
    // Send amount as decimal (e.g., 1.05) exactly as shown in the UI
    const payload = {
      amount: amt,
      currency,
      ...(description ? { description } : {}),
    };
    console.log('🧾 PI create payload (decimal):', payload);
    return await this.makeRequest('/investor/create-payment-intent', payload);
  }



  // async createPaymentIntent(amount, currency = 'aed', description = '') {
  //   const amt = parseFloat(amount) || 0;
  //   const payload = {
  //     amount: amt,
  //     currency,
  //     ...(description ? { description } : {}),
  //   };
  //   console.log('🧾 PI create - primary payload:', payload);
  //   try {
  //     return await this.makeRequest('/investor/create-payment-intent', payload);
  //   } catch (e) {
  //     // Retry with minor units if server failed (possible format mismatch)
  //     const minor = Math.round(amt * 1);
  //     const altPayload = {
  //       amount: minor,
  //       currency,
  //       ...(description ? { description } : {}),
  //       use_minor_units: true,
  //     };
  //     console.warn('⚠️ PI create failed, retrying with minor units:', altPayload);
  //     return await this.makeRequest('/investor/create-payment-intent', altPayload);
  //   }
  // }

  /**
   * Confirm payment (investment) in a project
   * POST /api/investor/confirm-payment (for initial investment)
   * PUT /api/investor/confirm-payment (for additional investments)
   */
  async confirmPayment(paymentData, isAdditionalInvestment = false) {
  }

  /**
   * Unified payment confirmation that handles both POST and PUT properly
   */
  async confirmPaymentUnified(paymentData, isAdditionalInvestment = false) {
  }
  /**
   * Calculate share percentage based on amount (you can customize this logic)
   */
  calculateSharePercentage(amount) {
    // Simple calculation - you might want to get this from the project details
    // For now, using a fixed percentage or calculate based on amount
    const baseAmount = 1000; // Example base amount for 1% share
    const calculatedPercentage = (amount / baseAmount) * 1; // 1% per 1000 AED

    // Return at least 0.1% and round to 2 decimal places
    return Math.max(0.1, parseFloat(calculatedPercentage.toFixed(2)));
  }

  // ============================
  // ✅ GOOGLE MEET JOIN ENDPOINT
  // ============================

  /**
   * Record Google Meet join by an investor
   * POST /api/investor/join-meeting
   */
  /**
   * Record Google Meet join by an investor
   * POST /api/investor/join-meeting
   */
  async joinGoogleMeeting(meetingData) {
    try {
      console.log("🎥 Recording Google Meet join...", meetingData);

      // Try multiple payload variants to accommodate backend differences
      const base = {
        email: meetingData.email,
        project_id: meetingData.project_id || meetingData.projectId,
      };
      const possibleLinks = meetingData.meet_link || meetingData.link || meetingData.meeting_link;
      const payloadVariants = [
        { ...base, joined: true, ...(possibleLinks ? { meet_link: possibleLinks } : {}) },
        { ...base, join_meeting: true, ...(possibleLinks ? { meet_link: possibleLinks } : {}) },
        { email_id: meetingData.email, project_id: base.project_id, joined: true, ...(possibleLinks ? { meet_link: possibleLinks } : {}) },
      ];

      let lastErr;
      for (const variant of payloadVariants) {
        try {
          console.log("📝 Trying join payload:", variant);
          const response = await this.makeRequest("/investor/join-meeting", variant);
          console.log("✅ Google Meet join recorded successfully");
          return response;
        } catch (e) {
          lastErr = e;
          // If server error 500 or validation, try next variant
          continue;
        }
      }
      throw lastErr || new Error("Failed to record meeting join");
    } catch (error) {
      console.error("❌ Failed to record Google Meet join:", error);

      // Enhanced error logging to see the actual server response
      console.error("🔍 Full error details:", {
        message: error.message,
        stack: error.stack,
        meetingData: meetingData,
      });

      // Provide user-friendly error messages
      if (error.message.includes("Email does not match investor account")) {
        throw new Error(
          "Email does not match your investor account. Please use your registered email."
        );
      } else if (error.message.includes("Project or investor not found")) {
        throw new Error(
          "Project or investor not found. Please check the project ID."
        );
      } else if (
        error.message.includes("NetworkError") ||
        error.message.includes("Failed to fetch")
      ) {
        throw new Error(
          "Network connection failed. Please check your internet connection."
        );
      } else if (
        error.message.includes("500") ||
        error.message.includes("Internal Server Error")
      ) {
        throw new Error(
          "Server error occurred while recording meeting join. Please try again later."
        );
      } else {
        throw new Error(
          error.message || "Failed to record meeting join. Please try again."
        );
      }
    }
  }

  // Note: These might be deprecated in favor of the new OTP endpoints
  async verifyEmail(email, otp) {
    return this.makeRequest("/auth/verify-email", {
      email,
      otp,
    });
  }

  async resendEmailVerificationOTP(email) {
    return this.makeRequest("/auth/resend-email-verification", { email });
  }

  async healthCheck() {
    try {
      const response = await fetch(`${this.baseURL}/health`, {
        method: "GET",
        headers: {
          "X-API-KEY": API_KEY,
        },
      });
      return response.ok;
    } catch (error) {
      console.error("Health check failed:", error);
      return false;
    }
  }

  async getTransactionsByEmail(fromDate = '', toDate = '') {
    try {
      console.log('📊 Fetching transactions by email...');

      const userData = sessionStorage.getItem('user');
      const userEmail = userData ? JSON.parse(userData).email : null;

      if (!userEmail) {
        throw new Error('User email not found. Please log in again.');
      }

      const normalizedEndpoint = '/investor/transactions/email';
      let fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      // Add query parameters if provided
      const params = new URLSearchParams();
      if (fromDate) params.append('from_date', fromDate);
      if (toDate) params.append('to_date', toDate);

      if (params.toString()) {
        fullUrl += `?${params.toString()}`;
      }

      console.log('🔗 Transactions Request URL:', fullUrl);

      const authHeaders = this.getAuthHeaders();
      authHeaders['Content-Type'] = 'application/json';

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: authHeaders,
        credentials: 'include',
      });

      console.log('📡 Transactions Response Status:', response.status);

      const responseText = await response.text();
      let responseData;

      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn('⚠️ Transactions response is not JSON');
        responseData = { message: responseText };
      }

      console.log('📊 Parsed Transactions Response:', responseData);

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          `Transactions request failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(responseData.message || 'Transactions request failed');
      }

      console.log('✅ Transactions fetched successfully');
      return responseData;
    } catch (error) {
      console.error('❌ Failed to fetch transactions:', error);

      if (
        error.message.includes('NetworkError') ||
        error.message.includes('Failed to fetch')
      ) {
        throw new Error(
          'Network connection failed. Please check your internet connection.'
        );
      } else if (
        error.message.includes('401') ||
        error.message.includes('unauthorized')
      ) {
        throw new Error('Please log in again to access transactions.');
      } else {
        throw new Error(
          error.message || 'Failed to load transactions. Please try again.'
        );
      }
    }
  }

  /**
   * Get transactions for a specific project with optional date filters
   * GET /api/investor/transactions/project?project_id={id}&from_date=YYYY-MM-DD&to_date=YYYY-MM-DD
   */
  async getTransactionsByProject(projectId, fromDate = '', toDate = '') {
    try {
      console.log('📊 Fetching project transactions...', projectId);

      if (!projectId) {
        throw new Error('Project ID is required');
      }

      const normalizedEndpoint = '/investor/transactions/project';
      let fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      // Add query parameters
      const params = new URLSearchParams();
      params.append('project_id', projectId);
      if (fromDate) params.append('from_date', fromDate);
      if (toDate) params.append('to_date', toDate);

      fullUrl += `?${params.toString()}`;

      console.log('🔗 Project Transactions Request URL:', fullUrl);

      const authHeaders = this.getAuthHeaders();
      authHeaders['Content-Type'] = 'application/json';

      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: authHeaders,
        credentials: 'include',
      });

      console.log('📡 Project Transactions Response Status:', response.status);

      const responseText = await response.text();
      let responseData;

      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn('⚠️ Project Transactions response is not JSON');
        responseData = { message: responseText };
      }

      console.log('📊 Parsed Project Transactions Response:', responseData);

      // Handle specific response codes
      if (response.status === 400) {
        throw new Error(responseData.message || 'Missing project_id parameter');
      }

      if (response.status === 404) {
        throw new Error(responseData.message || 'Project not found');
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          `Project transactions request failed with status ${response.status}`
        );
      }

      if (responseData.status === false) {
        throw new Error(
          responseData.message || 'Project transactions request failed'
        );
      }

      console.log('✅ Project transactions fetched successfully');
      return responseData;
    } catch (error) {
      console.error('❌ Failed to fetch project transactions:', error);

      if (
        error.message.includes('Missing project_id') ||
        error.message.includes('400')
      ) {
        throw new Error('Project ID is required to fetch transactions.');
      } else if (
        error.message.includes('Project not found') ||
        error.message.includes('404')
      ) {
        throw new Error('Project not found. Please check the project ID.');
      } else if (
        error.message.includes('NetworkError') ||
        error.message.includes('Failed to fetch')
      ) {
        throw new Error(
          'Network connection failed. Please check your internet connection.'
        );
      } else {
        throw new Error(
          error.message ||
          'Failed to load project transactions. Please try again.'
        );
      }
    }
  }

  async getFounderDailyFinancials(projectId) {
    try {
      if (!projectId) throw new Error('Project ID is required');

      const normalizedEndpoint = `/documents/founder/daily-financials/${projectId}`;
      const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

      const headers = this.getAuthHeaders();
      headers['Content-Type'] = 'application/json';

      const res = await fetch(fullUrl, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      const text = await res.text();
      let data;
      try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }

      if (!res.ok) {
        throw new Error(data.message || `Founder daily financials failed with ${res.status}`);
      }
      if (data.status === false) {
        throw new Error(data.message || 'Founder daily financials failed');
      }
      return data;
    } catch (error) {
      console.error('❌ getFounderDailyFinancials failed:', error);
      throw error;
    }
  }

  async postFounderDailyFinancial(payload) {
    // payload: { date, expense, income, month, project_id }
    try {
      if (!payload?.project_id) throw new Error('project_id is required');
      if (!payload?.date) throw new Error('date is required');

      return await this.makeRequest('/documents/founder/financials', payload);
    } catch (error) {
      console.error('❌ postFounderDailyFinancial failed:', error);
      throw error;
    }
  }

  async getInvestorDocumentsAndFinancials(email, projectId) {
    try {
      const userData = sessionStorage.getItem('user');
      const fallbackEmail = userData ? JSON.parse(userData).email : '';
      const queryEmail = email || fallbackEmail;
      if (!queryEmail) throw new Error('Email is required');
      if (!projectId) throw new Error('Project ID is required');

      const normalizedEndpoint = '/documents/investor/document';
      const params = new URLSearchParams({ email: queryEmail, project_id: projectId });
      const fullUrl = `${this.baseURL}${normalizedEndpoint}?${params.toString()}`;

      const headers = this.getAuthHeaders();
      headers['Content-Type'] = 'application/json';

      const res = await fetch(fullUrl, {
        method: 'GET',
        headers,
        credentials: 'include',
      });

      const text = await res.text();
      let data;
      try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }

      if (!res.ok) {
        throw new Error(data.message || `Investor documents+financials failed with ${res.status}`);
      }
      if (data.status === false) {
        throw new Error(data.message || 'Investor documents+financials failed');
      }
      return data;
    } catch (error) {
      console.error('❌ getInvestorDocumentsAndFinancials failed:', error);
      throw error;
    }
  }


// ✅ GALLERY UPLOAD ENDPOINT

/**
 * Upload gallery photos for events (Admin only)
 * POST /api/admin/gallery/upload
 */
async uploadGalleryPhotos(galleryData) {
  try {
    console.log("🖼️ Uploading gallery photos...", galleryData);

    const formData = new FormData();

    // ✅ REQUIRED FIELDS
    formData.append("season", galleryData.season || "");
    formData.append("episode", galleryData.episode || "");
    formData.append("event_name", galleryData.event_name || "");

    // ✅ IMAGES - Append each image file
    if (galleryData.images && galleryData.images.length > 0) {
      galleryData.images.forEach((image, index) => {
        if (image instanceof File) {
          formData.append("images", image);
          console.log(`📸 Image ${index + 1} appended:`, image.name, image.size);
        }
      });
    } else {
      console.warn("⚠️ No images provided for gallery upload");
      throw new Error("At least one image is required for gallery upload");
    }

    const fullUrl = `${this.baseURL}/admin/gallery/upload`;

    console.log("📤 Gallery upload form data preparation complete");
    console.log("📋 Gallery FormData entries:");
    for (let pair of formData.entries()) {
      if (pair[0] === "images") {
        console.log(`  ${pair[0]}: File - ${pair[1].name} (${pair[1].size} bytes)`);
      } else {
        console.log(`  ${pair[0]}:`, pair[1]);
      }
    }

    // ✅ Get authentication headers (admin credentials)
    const authHeaders = this.getAuthHeaders();

    const response = await fetch(fullUrl, {
      method: "POST",
      headers: {
        ...authHeaders,
        
      },
      body: formData,
      credentials: "include",
    });

    console.log("📡 Gallery Upload Response Status:", response.status, response.statusText);

    const responseText = await response.text();
    console.log("📦 Raw Gallery Upload Response:", responseText);

    let responseData;
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn("⚠️ Gallery upload response is not JSON, using raw text");
      responseData = { message: responseText, raw: responseText };
    }

    console.log("📊 Parsed Gallery Upload Response:", responseData);

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        responseData.error ||
        `Gallery upload failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || "Gallery upload failed");
    }

    console.log("✅ Gallery photos uploaded successfully!");
    return responseData;
  } catch (error) {
    console.error("❌ Gallery upload failed:", error);
    throw error;
  }
}


// ✅ GALLERY VIEW ENDPOINT

/**
 * Get all event photos grouped by Season and Episode (Public endpoint)
 * GET /api/admin/gallery/view
 */
async getGalleryPhotos() {
  try {
    console.log("🖼️ Fetching gallery photos...");

    const normalizedEndpoint = "/admin/gallery/view";
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    console.log("🔗 Gallery Request URL:", fullUrl);

    const headers = {
      "Content-Type": "application/json",
      "X-API-KEY": API_KEY,
      // This is a public endpoint, so no authentication needed
    };

    const response = await fetch(fullUrl, {
      method: "GET",
      headers: headers,
      credentials: "include",
    });

    console.log("📡 Gallery Response Status:", response.status, response.statusText);

    const responseText = await response.text();
    console.log("📦 Raw Gallery Response:", responseText);

    let responseData;
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn("⚠️ Gallery response is not JSON, using raw text");
      responseData = { message: responseText, raw: responseText };
    }

    console.log("📊 Parsed Gallery Response:", responseData);

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        responseData.error ||
        `Gallery request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || "Gallery request failed");
    }

    console.log("✅ Gallery photos fetched successfully");
    return responseData;
  } catch (error) {
    console.error("❌ Failed to fetch gallery photos:", error);

    // Provide user-friendly error messages
    if (
      error.message.includes("NetworkError") ||
      error.message.includes("Failed to fetch")
    ) {
      throw new Error(
        "Network connection failed. Please check your internet connection."
      );
    } else {
      throw new Error(
        error.message || "Failed to load gallery photos. Please try again."
      );
    }
  }
}


/**
 * Add profit details for a project (Admin only)
 * POST /api/profit/
 */
async addProfitDetails(profitData) {
  try {
    console.log('💰 Adding profit details...', profitData);

    const payload = {
      month: profitData.month,
      project_id: profitData.project_id,
      total_profit_from_founder: parseFloat(profitData.total_profit_from_founder) || 0
    };

    console.log('📝 Profit details payload:', payload);

    const response = await this.makeRequest('/profit', payload);

    console.log('✅ Profit details added successfully');
    return response;
  } catch (error) {
    console.error('❌ Failed to add profit details:', error);

    // Provide user-friendly error messages
    if (error.message.includes('Project not found') || error.message.includes('404')) {
      throw new Error('Project not found. Please check the project ID.');
    } else if (error.message.includes('unauthorized') || error.message.includes('401')) {
      throw new Error('You are not authorized to add profit details. Admin access required.');
    } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
      throw new Error('Network connection failed. Please check your internet connection.');
    } else {
      throw new Error(error.message || 'Failed to add profit details. Please try again.');
    }
  }
}

/**
 * Confirm and process project exit (Investor)
 * POST /api/profit/exit
 */
async confirmProjectExit(exitData) {
  try {
    console.log('🚪 Confirming project exit...', exitData);

    const payload = {
      email: exitData.email,
      exit_confirm: true,
      project_id: exitData.project_id
    };

    console.log('📝 Project exit payload:', {
      email: payload.email,
      exit_confirm: payload.exit_confirm,
      project_id: payload.project_id
    });

    const response = await this.makeRequest('/profit/exit', payload);

    console.log('✅ Project exit confirmed successfully');
    return response;
  } catch (error) {
    console.error('❌ Failed to confirm project exit:', error);

    // Provide user-friendly error messages
    if (error.message.includes('Invalid credentials') || error.message.includes('password')) {
      throw new Error('Invalid password. Please check your credentials.');
    } else if (error.message.includes('Project not found') || error.message.includes('404')) {
      throw new Error('Project not found or you do not have an investment in this project.');
    } else if (error.message.includes('already exited') || error.message.includes('duplicate')) {
      throw new Error('Project exit has already been processed.');
    } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
      throw new Error('Network connection failed. Please check your internet connection.');
    } else {
      throw new Error(error.message || 'Failed to process project exit. Please try again.');
    }
  }
}

/**
 * Get calculated exit amount for an investor
 * GET /api/profit/exit-amount
 */
async getExitAmount(email, project_id) {
  try {
    console.log('💰 Fetching exit amount...', { email, project_id });

    if (!email || !project_id) {
      throw new Error('Email and project_id are required');
    }

    const normalizedEndpoint = '/profit/exit-amount';
    const params = new URLSearchParams();
    params.append('email', email);
    params.append('project_id', project_id);
    
    const fullUrl = `${this.baseURL}${normalizedEndpoint}?${params.toString()}`;

    console.log('🔗 Exit Amount Request URL:', fullUrl);

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });

    console.log('📡 Exit Amount Response Status:', response.status);

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Exit Amount response is not JSON');
      responseData = { message: responseText };
    }

    console.log('📊 Parsed Exit Amount Response:', responseData);

    // Handle specific response codes
    if (response.status === 400) {
      throw new Error(responseData.message || 'Missing parameters');
    }

    if (response.status === 404) {
      throw new Error(responseData.message || 'Investment not found');
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Exit amount request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch exit amount');
    }

    console.log('✅ Exit amount fetched successfully');
    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch exit amount:', error);

    // Provide user-friendly error messages
    if (error.message.includes('Missing parameters') || error.message.includes('400')) {
      throw new Error('Email and project ID are required to calculate exit amount.');
    } else if (error.message.includes('Investment not found') || error.message.includes('404')) {
      throw new Error('No investment found for this project. Please check the project ID.');
    } else if (
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch')
    ) {
      throw new Error(
        'Network connection failed. Please check your internet connection.'
      );
    } else {
      throw new Error(
        error.message || 'Failed to calculate exit amount. Please try again.'
      );
    }
  }
}


/**
 * Approve or reject project exit (Admin only)
 * POST /api/profit/exit-approval
 */
async approveOrRejectExit(approvalData) {
  try {
    console.log('🔄 Processing exit approval...', approvalData);

    const { approved, email, project_id } = approvalData;

    if (approved === undefined || !email || !project_id) {
      throw new Error('approved, email, and project_id are required');
    }

    const normalizedEndpoint = '/profit/exit-approval';
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;

    console.log('🔗 Exit Approval Request URL:', fullUrl);

    const requestBody = {
      approved: approved, // boolean: true for approve, false for reject
      email: email,
      project_id: project_id
    };

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    console.log('📤 Exit Approval Request Body:', requestBody);

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: headers,
      credentials: 'include',
      body: JSON.stringify(requestBody)
    });

    console.log('📡 Exit Approval Response Status:', response.status);

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Exit approval response is not JSON');
      responseData = { message: responseText };
    }

    console.log('📊 Parsed Exit Approval Response:', responseData);

    // Handle specific response codes
    if (response.status === 400) {
      throw new Error(responseData.message || 'Missing required fields');
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Exit approval request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to process exit approval');
    }

    console.log('✅ Exit approval processed successfully');
    return responseData;
  } catch (error) {
    console.error('❌ Failed to process exit approval:', error);

    // Provide user-friendly error messages
    if (error.message.includes('Missing required fields') || error.message.includes('400')) {
      throw new Error('Required fields are missing. Please check your input.');
    } else if (
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch')
    ) {
      throw new Error(
        'Network connection failed. Please check your internet connection.'
      );
    } else {
      throw new Error(
        error.message || 'Failed to process exit approval. Please try again.'
      );
    }
  }
}

/**
 * GET /api/profit/exit-confirmed
 */
async checkExitConfirmationStatus(email, project_id) {
  try {
    console.log('🔍 Checking exit confirmation status...', { email, project_id });

    if (!email || !project_id) {
      throw new Error('Email and project_id are required');
    }

    const normalizedEndpoint = '/profit/exit-confirmed';
    const params = new URLSearchParams();
    params.append('email', email);
    params.append('project_id', project_id);
    
    const fullUrl = `${this.baseURL}${normalizedEndpoint}?${params.toString()}`;

    console.log('🔗 Exit Confirmation Status Request URL:', fullUrl);

    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': API_KEY,
      ...this.getAuthHeaders()
    };

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: headers,
      credentials: 'include',
    });

    console.log('📡 Exit Confirmation Status Response Status:', response.status);

    const responseText = await response.text();
    let responseData;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Exit confirmation status response is not JSON');
      responseData = { message: responseText };
    }

    console.log('📊 Parsed Exit Confirmation Status Response:', responseData);

    // Handle specific response codes
    if (response.status === 400) {
      throw new Error(responseData.message || 'Missing parameters');
    }

    if (response.status === 404) {
      throw new Error(responseData.message || 'Exit status not found');
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        `Exit confirmation status request failed with status ${response.status}`
      );
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || 'Failed to fetch exit confirmation status');
    }

    console.log('✅ Exit confirmation status fetched successfully');
    return responseData;
  } catch (error) {
    console.error('❌ Failed to fetch exit confirmation status:', error);

    // Provide user-friendly error messages
    if (error.message.includes('Missing parameters') || error.message.includes('400')) {
      throw new Error('Email and project ID are required to check exit status.');
    } else if (error.message.includes('Exit status not found') || error.message.includes('404')) {
      throw new Error('No exit status found for this project.');
    } else if (
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch')
    ) {
      throw new Error(
        'Network connection failed. Please check your internet connection.'
      );
    } else {
      throw new Error(
        error.message || 'Failed to check exit confirmation status. Please try again.'
      );
    }
  }
}



}

export default new AuthApiService();
