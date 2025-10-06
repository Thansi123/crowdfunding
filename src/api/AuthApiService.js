// src/api/AuthApiService.js
const API_BASE_URL = 'https://eternalshares.7x7ae.com/api';
const API_KEY = 'Zc1DQG8j2U8oJN0QaNSkjvl8z9iFaCgchL9plWjcL7sFkr4FP1tGVYFVud8H0PeH';

class AuthApiService {
  constructor() {
    this.baseURL = process.env.NODE_ENV === 'development' 
       ?'http://localhost:3000/api'
      
      : API_BASE_URL;
  }

  async makeRequest(endpoint, data, customHeaders = {}) {
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const fullUrl = `${this.baseURL}${normalizedEndpoint}`;
    
    try {
      console.log('🔧 API Request Details:', {
        url: fullUrl,
        endpoint: normalizedEndpoint,
        baseURL: this.baseURL,
        environment: process.env.NODE_ENV,
        payload: data
      });
      
      // Combine default headers with any custom headers
      const headers = {
        'Content-Type': 'application/json',
        'X-API-KEY': API_KEY,
        ...customHeaders
      };

      console.log('📋 Request Headers:', headers);

      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(data),
        // mode: 'cors',  // Explicitly enable CORS
        // credentials: 'omit' 
      });

      console.log('📡 Response Status:', response.status, response.statusText);
      console.log('🔗 Response URL:', response.url);
      
      // Get response text first
      const responseText = await response.text();
      console.log('📦 Raw Response:', responseText);
      
      let responseData;
      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.warn('⚠️ Response is not JSON, using raw text');
        responseData = { message: responseText, raw: responseText };
      }

      console.log('📊 Parsed Response:', responseData);

      // Handle specific backend responses
      if (response.status === 404) {
        if (responseData.message && responseData.message.includes("Email not found")) {
          console.log('🎯 Business logic: Email not found');
          throw new Error("Email not found in our system. Please check your email address.");
        } else if (responseData.message && responseData.message.includes("not found")) {
          console.log('🎯 Business logic: Resource not found');
          throw new Error(responseData.message);
        } else {
          console.log('🚨 Real 404 - Endpoint might not exist');
          throw new Error(`API endpoint returned 404: ${fullUrl}. Response: ${JSON.stringify(responseData)}`);
        }
      }

      // Handle other error statuses
      if (!response.ok) {
        throw new Error(responseData.message || responseData.error || `Request failed with status ${response.status}`);
      }

      // Check for success status in response body
      if (responseData.status === false) {
        throw new Error(responseData.message || "Request failed");
      }

      console.log('✅ API Success');
      return responseData;
      
    } catch (error) {
      console.error('❌ API Request Failed:', {
        endpoint: normalizedEndpoint,
        error: error.message,
        fullUrl: fullUrl
      });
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
  async sendSignupOTP(email) {
    try {
      console.log('📧 Sending signup OTP to:', email);
      
      const response = await this.makeRequest('/otp/a-email/send', { 
        email: email 
      });
      
      console.log('✅ Signup OTP sent successfully');
      return response;
      
    } catch (error) {
      console.error('❌ Failed to send signup OTP:', error.message);
      
      // Provide user-friendly error messages
      if (error.message.includes('already registered') || error.message.includes('already exists')) {
        throw new Error('This email is already registered. Please use a different email or sign in.');
      } else if (error.message.includes('rate limit') || error.message.includes('too many requests')) {
        throw new Error('Too many OTP requests. Please wait a few minutes before trying again.');
      } else {
        throw new Error(error.message || 'Failed to send verification code. Please try again.');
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
      console.error('❌ Failed to resend signup OTP:', error.message);
      
      if (error.message.includes('rate limit') || error.message.includes('too many requests')) {
        throw new Error('Too many resend attempts. Please wait before requesting a new code.');
      } else if (error.message.includes('not found') || error.message.includes('invalid email')) {
        throw new Error('Email not found. Please check your email address.');
      } else {
        throw new Error(error.message || 'Failed to resend verification code. Please try again.');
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
      return response;
      
    } catch (error) {
      console.error('❌ Failed to verify signup OTP:', error.message);
      
      if (error.message.includes('invalid') || error.message.includes('incorrect')) {
        throw new Error('Invalid verification code. Please check the code and try again.');
      } else if (error.message.includes('expired')) {
        throw new Error('Verification code has expired. Please request a new code.');
      } else if (error.message.includes('not found')) {
        throw new Error('No verification request found for this email. Please request a new code.');
      } else {
        throw new Error(error.message || 'Verification failed. Please try again.');
      }
    }
  }

  // ============================
  // ✅ SIGNUP/REGISTRATION - Updated to use OTP flow
  // ============================

  async register(userData) {
    try {
      console.log('🚀 Starting registration process...', userData);
      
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
        residency_type: userData.residency_type || "Resident" // ✅ ADD THIS
      };
  
      console.log('📝 Registration payload:', registrationPayload);
      // ... rest of your code

      console.log('📝 Registration payload:', registrationPayload);

      // For registration with photo, we need to use multipart form data
      if (userData.profilePhoto instanceof File) {
        return await this.registerWithPhoto(userData);
      } else {
        // Regular registration without photo
        return await this.makeRequest('/accounts/a-signup', registrationPayload);
      }
    } catch (error) {
      console.error('❌ Registration failed:', error);
      throw error;
    }
  }

  // ✅ SIGNUP with Profile Photo (multipart form data)
  // ✅ SIGNUP with Profile Photo (multipart form data)
// ✅ SIGNUP with Profile Photo (multipart form data) - UPDATED TO MATCH API
async registerWithPhoto(userData) {
  try {
    console.log('🖼️ Starting registration with photo...');
    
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
    
    console.log('📤 Multipart form data preparation complete');
    console.log('📋 FormData entries:');
    for (let pair of formData.entries()) {
      console.log(`  ${pair[0]}:`, pair[0] === 'photo' ? `File: ${pair[1].name} (${pair[1].size} bytes)` : pair[1]);
    }

    const response = await fetch(fullUrl, {
      method: 'POST',
      headers: {
        'X-API-KEY': API_KEY,
        // Don't set Content-Type for FormData - browser will set it with boundary
      },
      body: formData,
    });

    console.log('📡 Photo Upload Response Status:', response.status, response.statusText);
    
    const responseText = await response.text();
    console.log('📦 Raw Response:', responseText);
    
    let responseData;
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (parseError) {
      console.warn('⚠️ Response is not JSON, using raw text');
      responseData = { message: responseText, raw: responseText };
    }

    console.log('📊 Parsed Response:', responseData);

    if (!response.ok) {
      throw new Error(responseData.message || responseData.error || `Registration failed with status ${response.status}`);
    }

    if (responseData.status === false) {
      throw new Error(responseData.message || "Registration failed");
    }

    console.log('✅ Registration with photo successful!');
    return responseData;

  } catch (error) {
    console.error('❌ Registration with photo failed:', error);
    throw error;
  }
}

// ✅ ADD THIS HELPER METHOD to convert blob URL to File
async blobUrlToFile(blobUrl, fileName = 'profile-photo.jpg') {
  try {
    console.log('🔄 Converting blob URL to File:', blobUrl);
    
    // Fetch the blob data
    const response = await fetch(blobUrl);
    const blob = await response.blob();
    
    // Create a File object from the blob
    const file = new File([blob], fileName, { 
      type: blob.type || 'image/jpeg',
      lastModified: new Date().getTime()
    });
    
    console.log('✅ Blob converted to File:', file.name, file.type, file.size);
    return file;
    
  } catch (error) {
    console.error('❌ Failed to convert blob URL to File:', error);
    throw new Error('Failed to process profile photo');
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
async testPhoneCheck(phone, countryCode) { // ✅ Add countryCode as parameter
  try {
    console.log('🧪 Testing phone check endpoint directly...');
    
    // Create proper mobile format
    const countryCodeWithoutPlus = countryCode.replace('+', '');
    const fullMobileNumber = countryCodeWithoutPlus + phone;
    
    const testUrl = `${this.baseURL}/auth/c-phone-check`;
    console.log('🔗 Testing URL:', testUrl);
    console.log('📱 Testing with mobile:', fullMobileNumber);
    
    const response = await fetch(testUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': API_KEY
      },
      body: JSON.stringify({ mobile: fullMobileNumber }) // ✅ Fixed: use "mobile" not "phone"
    });
    
    console.log('📡 Test Response Status:', response.status);
    const rawText = await response.text();
    console.log('📦 Test Raw Response:', rawText);
    
    // Try to parse as JSON
    try {
      const parsedData = JSON.parse(rawText);
      console.log('✅ Test Parsed Response:', parsedData);
      return parsedData;
    } catch (e) {
      console.log('❌ Test Response is not JSON');
      return { raw: rawText, status: response.status };
    }
    
  } catch (error) {
    console.error('💥 Test failed completely:', error);
    throw error;
  }
}
  // d) Phone binding: 1 email = 1 phone
  async checkPhoneBinding(email, phone) {
    return this.makeRequest('/auth/d-phone/binding-check', {
      email,
      phone
    });
  }

  // h) Password complexity rules check
  async checkPassword(password) {
    return this.makeRequest('/auth/h-password/check', { password });
  }

  // ============================
  // ✅ LOGIN
  // ============================

  async login(credentials) {
    return this.makeRequest('/accounts/b-signin', credentials);
  }

  // ============================
  // ✅ FORGOT PASSWORD endpoints
  // ============================

  async sendForgotPasswordOTP(email) {
    try {
      console.log('🔄 Attempting to send OTP to:', email);
      const response = await this.makeRequest('/accounts/c1-forgot-send-otp', { 
        email: email 
      });
      console.log('✅ OTP Send Success:', response);
      return response;
    } catch (error) {
      console.error('❌ OTP Send Failed:', error.message);
      if (error.message.includes('Email not found')) {
        throw new Error('This email address is not registered in our system. Please check your email or sign up for a new account.');
      } else if (error.message.includes('404')) {
        throw new Error('Unable to reach the password reset service. Please try again later or contact support.');
      } else {
        throw error;
      }
    }
  }

  async verifyForgotPasswordOTP(email, otp) {
    return this.makeRequest('/accounts/c2-forgot-verify-otp', { 
      email: email, 
      otp: otp 
    });
  }

  async resendForgotPasswordOTP(email) {
    return this.makeRequest('/accounts/c3-forgot-resend-otp', { 
      email: email 
    });
  }

  async resetPassword(email, otp, Password) {
    return this.makeRequest('/accounts/c3-forgot-reset', {
      email: email,
      otp: otp,
      password: Password
    });
  }

  // ============================
  // ✅ ADDITIONAL UTILITY METHODS
  // ============================

  async getProfile() {
    return this.makeRequest('/accounts/profile', {});
  }

  async updateProfile(profileData) {
    return this.makeRequest('/accounts/update-profile', profileData);
  }

  async changePassword(currentPassword, newPassword) {
    return this.makeRequest('/accounts/change-password', {
      current_password: currentPassword,
      new_password: newPassword
    });
  }

  async logout() {
    return this.makeRequest('/accounts/logout', {});
  }

  // Note: These might be deprecated in favor of the new OTP endpoints
  async verifyEmail(email, otp) {
    return this.makeRequest('/auth/verify-email', {
      email,
      otp
    });
  }

  async resendEmailVerificationOTP(email) {
    return this.makeRequest('/auth/resend-email-verification', { email });
  }

  async healthCheck() {
    try {
      const response = await fetch(`${this.baseURL}/health`, {
        method: 'GET',
        headers: {
          'X-API-KEY': API_KEY
        }
      });
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}

export default new AuthApiService();