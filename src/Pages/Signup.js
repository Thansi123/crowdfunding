import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Upload, Camera, Trash2, Eye, EyeOff, User, Mail, Phone,
  Calendar, MapPin, Flag, Lock, Rocket, Shield,
  Globe, TrendingUp, Users, CheckCircle, XCircle, Loader,
  ArrowLeft
} from "lucide-react";
import AuthApiService from "../api/AuthApiService";

// Country list for phone codes
const countries = [
  { name: "Afghanistan", code: "+93" },
  { name: "Albania", code: "+355" },
  { name: "Algeria", code: "+213" },
  { name: "Andorra", code: "+376" },
  { name: "Angola", code: "+244" },
  { name: "Antigua and Barbuda", code: "+1-268" },
  { name: "Argentina", code: "+54" },
  { name: "Armenia", code: "+374" },
  { name: "Australia", code: "+61" },
  { name: "Austria", code: "+43" },
  { name: "Azerbaijan", code: "+994" },
  { name: "Bahamas", code: "+1-242" },
  { name: "Bahrain", code: "+973" },
  { name: "Bangladesh", code: "+880" },
  { name: "Barbados", code: "+1-246" },
  { name: "Belarus", code: "+375" },
  { name: "Belgium", code: "+32" },
  { name: "Belize", code: "+501" },
  { name: "Benin", code: "+229" },
  { name: "Bhutan", code: "+975" },
  { name: "Bolivia", code: "+591" },
  { name: "Bosnia and Herzegovina", code: "+387" },
  { name: "Botswana", code: "+267" },
  { name: "Brazil", code: "+55" },
  { name: "Brunei", code: "+673" },
  { name: "Bulgaria", code: "+359" },
  { name: "Burkina Faso", code: "+226" },
  { name: "Burundi", code: "+257" },
  { name: "Cabo Verde", code: "+238" },
  { name: "Cambodia", code: "+855" },
  { name: "Cameroon", code: "+237" },
  { name: "Canada", code: "+1" },
  { name: "Central African Republic", code: "+236" },
  { name: "Chad", code: "+235" },
  { name: "Chile", code: "+56" },
  { name: "China", code: "+86" },
  { name: "Colombia", code: "+57" },
  { name: "Comoros", code: "+269" },
  { name: "Congo", code: "+242" },
  { name: "Costa Rica", code: "+506" },
  { name: "Croatia", code: "+385" },
  { name: "Cuba", code: "+53" },
  { name: "Cyprus", code: "+357" },
  { name: "Czech Republic", code: "+420" },
  { name: "Democratic Republic of the Congo", code: "+243" },
  { name: "Denmark", code: "+45" },
  { name: "Djibouti", code: "+253" },
  { name: "Dominica", code: "+1-767" },
  { name: "Dominican Republic", code: "+1-809" },
  { name: "East Timor", code: "+670" },
  { name: "Ecuador", code: "+593" },
  { name: "Egypt", code: "+20" },
  { name: "El Salvador", code: "+503" },
  { name: "Equatorial Guinea", code: "+240" },
  { name: "Eritrea", code: "+291" },
  { name: "Estonia", code: "+372" },
  { name: "Eswatini", code: "+268" },
  { name: "Ethiopia", code: "+251" },
  { name: "Fiji", code: "+679" },
  { name: "Finland", code: "+358" },
  { name: "France", code: "+33" },
  { name: "Gabon", code: "+241" },
  { name: "Gambia", code: "+220" },
  { name: "Georgia", code: "+995" },
  { name: "Germany", code: "+49" },
  { name: "Ghana", code: "+233" },
  { name: "Greece", code: "+30" },
  { name: "Grenada", code: "+1-473" },
  { name: "Guatemala", code: "+502" },
  { name: "Guinea", code: "+224" },
  { name: "Guinea-Bissau", code: "+245" },
  { name: "Guyana", code: "+592" },
  { name: "Haiti", code: "+509" },
  { name: "Honduras", code: "+504" },
  { name: "Hungary", code: "+36" },
  { name: "Iceland", code: "+354" },
  { name: "India", code: "+91" },
  { name: "Indonesia", code: "+62" },
  { name: "Iran", code: "+98" },
  { name: "Iraq", code: "+964" },
  { name: "Ireland", code: "+353" },
  { name: "Italy", code: "+39" },
  { name: "Ivory Coast", code: "+225" },
  { name: "Jamaica", code: "+1-876" },
  { name: "Japan", code: "+81" },
  { name: "Jordan", code: "+962" },
  { name: "Kazakhstan", code: "+7" },
  { name: "Kenya", code: "+254" },
  { name: "Kiribati", code: "+686" },
  { name: "Kosovo", code: "+383" },
  { name: "Kuwait", code: "+965" },
  { name: "Kyrgyzstan", code: "+996" },
  { name: "Laos", code: "+856" },
  { name: "Latvia", code: "+371" },
  { name: "Lebanon", code: "+961" },
  { name: "Lesotho", code: "+266" },
  { name: "Liberia", code: "+231" },
  { name: "Libya", code: "+218" },
  { name: "Liechtenstein", code: "+423" },
  { name: "Lithuania", code: "+370" },
  { name: "Luxembourg", code: "+352" },
  { name: "Madagascar", code: "+261" },
  { name: "Malawi", code: "+265" },
  { name: "Malaysia", code: "+60" },
  { name: "Maldives", code: "+960" },
  { name: "Mali", code: "+223" },
  { name: "Malta", code: "+356" },
  { name: "Marshall Islands", code: "+692" },
  { name: "Mauritania", code: "+222" },
  { name: "Mauritius", code: "+230" },
  { name: "Mexico", code: "+52" },
  { name: "Micronesia", code: "+691" },
  { name: "Moldova", code: "+373" },
  { name: "Monaco", code: "+377" },
  { name: "Mongolia", code: "+976" },
  { name: "Montenegro", code: "+382" },
  { name: "Morocco", code: "+212" },
  { name: "Mozambique", code: "+258" },
  { name: "Myanmar", code: "+95" },
  { name: "Namibia", code: "+264" },
  { name: "Nauru", code: "+674" },
  { name: "Nepal", code: "+977" },
  { name: "Netherlands", code: "+31" },
  { name: "New Zealand", code: "+64" },
  { name: "Nicaragua", code: "+505" },
  { name: "Niger", code: "+227" },
  { name: "Nigeria", code: "+234" },
  { name: "North Korea", code: "+850" },
  { name: "North Macedonia", code: "+389" },
  { name: "Norway", code: "+47" },
  { name: "Oman", code: "+968" },
  { name: "Pakistan", code: "+92" },
  { name: "Palau", code: "+680" },
  { name: "Palestine", code: "+970" },
  { name: "Panama", code: "+507" },
  { name: "Papua New Guinea", code: "+675" },
  { name: "Paraguay", code: "+595" },
  { name: "Peru", code: "+51" },
  { name: "Philippines", code: "+63" },
  { name: "Poland", code: "+48" },
  { name: "Portugal", code: "+351" },
  { name: "Qatar", code: "+974" },
  { name: "Romania", code: "+40" },
  { name: "Russia", code: "+7" },
  { name: "Rwanda", code: "+250" },
  { name: "Saint Kitts and Nevis", code: "+1-869" },
  { name: "Saint Lucia", code: "+1-758" },
  { name: "Saint Vincent and the Grenadines", code: "+1-784" },
  { name: "Samoa", code: "+685" },
  { name: "San Marino", code: "+378" },
  { name: "Sao Tome and Principe", code: "+239" },
  { name: "Saudi Arabia", code: "+966" },
  { name: "Senegal", code: "+221" },
  { name: "Serbia", code: "+381" },
  { name: "Seychelles", code: "+248" },
  { name: "Sierra Leone", code: "+232" },
  { name: "Singapore", code: "+65" },
  { name: "Slovakia", code: "+421" },
  { name: "Slovenia", code: "+386" },
  { name: "Solomon Islands", code: "+677" },
  { name: "Somalia", code: "+252" },
  { name: "South Africa", code: "+27" },
  { name: "South Korea", code: "+82" },
  { name: "South Sudan", code: "+211" },
  { name: "Spain", code: "+34" },
  { name: "Sri Lanka", code: "+94" },
  { name: "Sudan", code: "+249" },
  { name: "Suriname", code: "+597" },
  { name: "Sweden", code: "+46" },
  { name: "Switzerland", code: "+41" },
  { name: "Syria", code: "+963" },
  { name: "Taiwan", code: "+886" },
  { name: "Tajikistan", code: "+992" },
  { name: "Tanzania", code: "+255" },
  { name: "Thailand", code: "+66" },
  { name: "Togo", code: "+228" },
  { name: "Tonga", code: "+676" },
  { name: "Trinidad and Tobago", code: "+1-868" },
  { name: "Tunisia", code: "+216" },
  { name: "Turkey", code: "+90" },
  { name: "Turkmenistan", code: "+993" },
  { name: "Tuvalu", code: "+688" },
  { name: "Uganda", code: "+256" },
  { name: "Ukraine", code: "+380" },
  { name: "United Arab Emirates", code: "+971" },
  { name: "United Kingdom", code: "+44" },
  { name: "United States", code: "+1" },
  { name: "Uruguay", code: "+598" },
  { name: "Uzbekistan", code: "+998" },
  { name: "Vanuatu", code: "+678" },
  { name: "Vatican City", code: "+379" },
  { name: "Venezuela", code: "+58" },
  { name: "Vietnam", code: "+84" },
  { name: "Yemen", code: "+967" },
  { name: "Zambia", code: "+260" },
  { name: "Zimbabwe", code: "+263" }
];

// Complete country list for nationality (excluding Israel)
const allCountries = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda",
  "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas",
  "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize",
  "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil",
  "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia",
  "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China",
  "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus",
  "Czech Republic", "Democratic Republic of the Congo", "Denmark", "Djibouti",
  "Dominica", "Dominican Republic", "East Timor", "Ecuador", "Egypt", "El Salvador",
  "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji",
  "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana",
  "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran",
  "Iraq", "Ireland", "Italy", "Ivory Coast", "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Kosovo", "Kuwait", "Kyrgyzstan", "Laos",
  "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein",
  "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives",
  "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico",
  "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco",
  "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands",
  "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia",
  "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea",
  "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania",
  "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia",
  "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe",
  "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore",
  "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa",
  "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname",
  "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania",
  "Thailand", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey",
  "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates",
  "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu",
  "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
].sort(); // Sort alphabetically

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    userType: "Investor",
    fullName: "",
    dob: "",
    gender: "Male",
    nationality: "",
    country: "United Arab Emirates",
    countryCode: "+971",
    mobile: "",
    confirmMobile: "",
    email: "",
    password: "",
    confirmPassword: "",
    profilePhoto: null,
    otp: "",
    residencyType: "Resident"
  });

  const [errors, setErrors] = useState({});
  const [validationStates, setValidationStates] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // New states for email verification
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [verificationStep, setVerificationStep] = useState(1);

  // New state for mobile calendar
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);

  const getPhonePlaceholder = (countryCode) => {
    const placeholders = {
      '+971': '501234567 (9 digits)',
      '+91': '9876543210 (10 digits)',
      '+966': '512345678 (9 digits)',
      '+1': '2015550123 (10 digits)',
      '+44': '7123456789 (10 digits)',
    };
    return placeholders[countryCode] || 'Enter mobile number';
  };

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // OTP Timer effect
  useEffect(() => {
    let interval;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  // Custom Date Picker Component for Mobile
  const CustomDatePicker = ({ isOpen, onClose, onDateSelect, selectedDate }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDateState, setSelectedDateState] = useState(selectedDate ? new Date(selectedDate) : null);

    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const daysInMonth = (month, year) => {
      return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (month, year) => {
      return new Date(year, month, 1).getDay();
    };

    const handleDateClick = (day) => {
      const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      setSelectedDateState(newDate);
    };

    const handleConfirm = () => {
      if (selectedDateState) {
        const formattedDate = selectedDateState.toISOString().split('T')[0];
        onDateSelect(formattedDate);
      }
      onClose();
    };

    const navigateMonth = (direction) => {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
    };

    const isDateDisabled = (day) => {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return date > today;
    };

    if (!isOpen) return null;

    const firstDay = getFirstDayOfMonth(currentDate.getMonth(), currentDate.getFullYear());
    const daysCount = daysInMonth(currentDate.getMonth(), currentDate.getFullYear());
    const days = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="w-8 h-8"></div>);
    }

    // Add days of the month
    for (let day = 1; day <= daysCount; day++) {
      const isSelected = selectedDateState && 
        selectedDateState.getDate() === day &&
        selectedDateState.getMonth() === currentDate.getMonth() &&
        selectedDateState.getFullYear() === currentDate.getFullYear();
      
      const disabled = isDateDisabled(day);

      days.push(
        <button
          key={day}
          onClick={() => !disabled && handleDateClick(day)}
          disabled={disabled}
          className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
            isSelected
              ? 'bg-yellow-500 text-white'
              : disabled
              ? 'text-gray-500 cursor-not-allowed'
              : 'text-white hover:bg-gray-600'
          }`}
        >
          {day}
        </button>
      );
    }

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-800 rounded-2xl w-full max-w-sm">
          <div className="p-4 border-b border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => navigateMonth(-1)}
                className="p-2 text-white hover:bg-gray-700 rounded-lg"
              >
                ‹
              </button>
              <h3 className="text-white font-semibold">
                {months[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h3>
              <button
                onClick={() => navigateMonth(1)}
                className="p-2 text-white hover:bg-gray-700 rounded-lg"
              >
                ›
              </button>
            </div>
            
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                <div key={day} className="text-center text-gray-400 text-xs font-medium">
                  {day}
                </div>
              ))}
            </div>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-7 gap-1">
              {days}
            </div>
          </div>

          <div className="p-4 border-t border-gray-700 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-gray-600 text-white rounded-xl hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={!selectedDateState}
              className="flex-1 py-2 px-4 bg-yellow-500 text-gray-900 font-semibold rounded-xl hover:bg-yellow-600 disabled:opacity-50 transition-colors"
            >
              Set Date
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Simple DOB validation
  const validateDOBClientSide = (dob) => {
    if (!dob) return { isValid: false, message: 'Date of birth is required' };

    console.log('📅 Validating DOB client-side:', dob);

    // Basic format check
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      return { isValid: false, message: 'Please use YYYY-MM-DD format or select from date picker' };
    }

    const birthDate = new Date(dob);
    const today = new Date();

    if (isNaN(birthDate.getTime())) {
      return { isValid: false, message: 'Invalid date' };
    }

    if (birthDate > today) {
      return { isValid: false, message: 'Date cannot be in future' };
    }

    // Very basic age check - let API handle the exact validation
    const age = today.getFullYear() - birthDate.getFullYear();

    if (age < 13) { // Just catch obviously wrong dates
      return { isValid: false, message: 'Please check your date of birth' };
    }

    // If basic checks pass, trust the API for exact age validation
    return { isValid: true, message: '' };
  };

  // Enhanced phone validation - All countries except Israel
  const validatePhoneClientSide = (phone, countryCode) => {
    if (!phone) {
      return { isValid: false, message: 'Mobile number is required' };
    }

    const cleanPhone = phone.replace(/\D/g, '');

    // 🚫 Israel country code exclusion
    if (countryCode === '+972') {
      return {
        isValid: false,
        message: 'Registration from this country is not available'
      };
    }

    // UAE specific validation - 5 followed by 8 digits (total 9 digits)
    if (countryCode === '+971') {
      if (!/^5[0-9]{8}$/.test(cleanPhone)) {
        return {
          isValid: false,
          message: 'UAE mobile must start with 5 and have 9 digits total (e.g., 501234567)'
        };
      }

      // Additional validation for specific UAE prefixes
      const validPrefixes = ['50', '52', '54', '55', '56', '58'];
      const prefix = cleanPhone.substring(0, 2);
      if (!validPrefixes.includes(prefix)) {
        return {
          isValid: false,
          message: 'UAE mobile must start with 50, 52, 54, 55, 56, or 58'
        };
      }
    }

    // India specific validation (10 digits)
    else if (countryCode === '+91') {
      if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
        return {
          isValid: false,
          message: 'Indian mobile must start with 6-9 and have 10 digits total'
        };
      }
    }

    // Saudi Arabia specific validation (9 digits starting with 5)
    else if (countryCode === '+966') {
      if (!/^5[0-9]{8}$/.test(cleanPhone)) {
        return {
          isValid: false,
          message: 'Saudi mobile must start with 5 and have 9 digits total'
        };
      }
    }

    // USA/Canada validation (10 digits)
    else if (countryCode === '+1') {
      if (!/^[2-9][0-9]{9}$/.test(cleanPhone)) {
        return {
          isValid: false,
          message: 'US/Canada mobile must be 10 digits, area code cannot start with 0 or 1'
        };
      }
    }

    // UK validation (10 digits starting with 7)
    else if (countryCode === '+44') {
      if (!/^7[0-9]{9}$/.test(cleanPhone)) {
        return {
          isValid: false,
          message: 'UK mobile must start with 7 and have 10 digits total'
        };
      }
    }

    // General international validation for other countries
    else {
      if (cleanPhone.length < 8 || cleanPhone.length > 15) {
        return {
          isValid: false,
          message: 'Mobile number must be 8-15 digits'
        };
      }

      // Basic format check - must start with a digit other than 0
      if (!/^[1-9][0-9]*$/.test(cleanPhone)) {
        return {
          isValid: false,
          message: 'Mobile number must start with a digit 1-9'
        };
      }
    }

    return { isValid: true, message: '' };
  };

  // Enhanced password validation
  const validatePasswordClientSide = (password) => {
    if (!password) {
      return { isValid: false, message: 'Password is required' };
    }

    if (password.length < 8) {
      return { isValid: false, message: 'Password must be at least 8 characters long' };
    }

    if (!/(?=.*[a-z])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one lowercase letter' };
    }

    if (!/(?=.*[A-Z])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one uppercase letter' };
    }

    if (!/(?=.*\d)/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one number' };
    }

    if (!/(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one special character' };
    }

    return { isValid: true, message: '' };
  };

  // Email validation
  const validateEmailClientSide = (email) => {
    if (!email) {
      return { isValid: false, message: 'Email is required' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { isValid: false, message: 'Please enter a valid email address' };
    }

    return { isValid: true, message: '' };
  };

  const validateEmail = async () => {
    if (!formData.email) {
      setErrors(prev => ({ ...prev, email: 'Email is required' }));
      return false;
    }

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setErrors(prev => ({ ...prev, email: 'Please enter a valid email address' }));
      setValidationStates(prev => ({ ...prev, email: 'invalid' }));
      return false;
    }

    try {
      setValidationStates(prev => ({ ...prev, email: 'validating' }));

      const result = await AuthApiService.checkEmail(formData.email);

      if (result.exists) {
        setErrors(prev => ({ ...prev, email: 'Email already registered' }));
        setValidationStates(prev => ({ ...prev, email: 'invalid' }));
        return false;
      } else {
        setErrors(prev => ({ ...prev, email: '' }));
        setValidationStates(prev => ({ ...prev, email: 'valid' }));
        return true;
      }
    } catch (error) {
      console.error('Email validation failed:', error);
      setErrors(prev => ({ ...prev, email: 'Error checking email availability' }));
      setValidationStates(prev => ({ ...prev, email: 'error' }));
      return false;
    }
  };

  const formatDateToYYYYMMDD = (dateString) => {
    if (!dateString) return '';

    console.log('📅 Formatting date for API:', dateString);

    // If it's already in YYYY-MM-DD format, return as is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }

    // Handle DD-MM-YYYY format
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {
      const [day, month, year] = dateString.split('-');
      const formatted = `${year}-${month}-${day}`;
      console.log('🔄 Converted DD-MM-YYYY to:', formatted);
      return formatted;
    }

    // Handle other formats with Date object
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      console.warn('⚠️ Invalid date detected:', dateString);
      return dateString;
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    const formatted = `${year}-${month}-${day}`;
    console.log('🔄 Formatted date to:', formatted);

    return formatted;
  };

  const handleChange = (e) => {
    const { name, value, files, type } = e.target;

    // ✅ HANDLE OTP INPUT - ADD THIS SECTION
    if (name === "otp") {
      // Only allow numbers and limit to 6 digits
      const cleanOtp = value.replace(/\D/g, '').slice(0, 6);
      setFormData(prev => ({ ...prev, otp: cleanOtp }));
      return; // Important: return early so other logic doesn't run
    }

    if (files) {
      const file = files[0];
      if (file) {
        if (file.size > 5 * 1024 * 1024) {
          setErrors(prev => ({ ...prev, profilePhoto: 'File size must be less than 5MB' }));
          return;
        }
        if (!file.type.startsWith('image/')) {
          setErrors(prev => ({ ...prev, profilePhoto: 'Please upload an image file' }));
          return;
        }
        setErrors(prev => ({ ...prev, profilePhoto: '' }));
        setFormData({ ...formData, [name]: file });
      }
    } else if (name === "userType") {
      setFormData({
        ...formData,
        userType: value,
        ...(value === "Investor" && { country: "United Arab Emirates", countryCode: "+971" })
      });
    } else if (name === "country") {
      const selectedCountry = countries.find((c) => c.name === value);
      setFormData({
        ...formData,
        country: value,
        countryCode: selectedCountry ? selectedCountry.code : "",
      });
    } else if (name === "dob" && type === "date") {
      // On mobile, show custom date picker instead of native one
      if (window.innerWidth <= 768) {
        setShowCustomDatePicker(true);
        return;
      }
      setFormData({ ...formData, [name]: value });

      // Simple immediate validation
      if (value) {
        const birthDate = new Date(value);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();

        // Adjust age if birthday hasn't occurred this year
        if (today.getMonth() < birthDate.getMonth() ||
          (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
          age--;
        }

        if (age >= 18) {
          setErrors(prev => ({ ...prev, dob: '' }));
          setValidationStates(prev => ({ ...prev, dob: 'valid' }));
        } else {
          setErrors(prev => ({ ...prev, dob: `Must be 18 years or older. Current age: ${age}` }));
          setValidationStates(prev => ({ ...prev, dob: 'invalid' }));
        }
      } else {
        setErrors(prev => ({ ...prev, dob: 'Date of birth is required' }));
        setValidationStates(prev => ({ ...prev, dob: 'invalid' }));
      }
    } else if (name === "residencyType") {
      setFormData({ ...formData, [name]: value });
    } else if (name === "nationality") {
      setFormData({ ...formData, [name]: value });
      // Clear nationality error when user selects something
      if (value && errors.nationality) {
        setErrors(prev => ({ ...prev, nationality: '' }));
      }
    } else if (name === "mobile") {
      setFormData({ ...formData, [name]: value });
      const validation = validatePhoneClientSide(value, formData.countryCode);
      if (!validation.isValid) {
        setErrors(prev => ({ ...prev, mobile: validation.message }));
        setValidationStates(prev => ({ ...prev, mobile: 'invalid' }));
      } else {
        setErrors(prev => ({ ...prev, mobile: '' }));
        setValidationStates(prev => ({ ...prev, mobile: 'valid' }));
      }
    } else if (name === "password") {
      setFormData({ ...formData, [name]: value });
      const validation = validatePasswordClientSide(value);
      if (!validation.isValid) {
        setErrors(prev => ({ ...prev, password: validation.message }));
        setValidationStates(prev => ({ ...prev, password: 'invalid' }));
      } else {
        setErrors(prev => ({ ...prev, password: '' }));
        setValidationStates(prev => ({ ...prev, password: 'valid' }));
      }
    } else if (name === "email") {
      // Don't allow email changes after verification
      if (emailVerified) {
        return;
      }
      setFormData({ ...formData, [name]: value });
      const validation = validateEmailClientSide(value);
      if (!validation.isValid) {
        setErrors(prev => ({ ...prev, email: validation.message }));
        setValidationStates(prev => ({ ...prev, email: 'invalid' }));
      } else {
        setErrors(prev => ({ ...prev, email: '' }));
        setValidationStates(prev => ({ ...prev, email: 'valid' }));
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  // Handle custom date selection
  const handleCustomDateSelect = (date) => {
    setFormData(prev => ({ ...prev, dob: date }));
    setShowCustomDatePicker(false);
    
    // Validate the selected date
    if (date) {
      const birthDate = new Date(date);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();

      if (today.getMonth() < birthDate.getMonth() ||
        (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
        age--;
      }

      if (age >= 18) {
        setErrors(prev => ({ ...prev, dob: '' }));
        setValidationStates(prev => ({ ...prev, dob: 'valid' }));
      } else {
        setErrors(prev => ({ ...prev, dob: `Must be 18 years or older. Current age: ${age}` }));
        setValidationStates(prev => ({ ...prev, dob: 'invalid' }));
      }
    }
  };

  // Send OTP for email verification
  const handleSendOtp = async () => {
    const emailValidation = validateEmailClientSide(formData.email);
    if (!emailValidation.isValid) {
      setErrors(prev => ({ ...prev, email: emailValidation.message }));
      return;
    }

    setIsSubmitting(true);
    try {
      // Check if email already exists (non-blocking on API failure)
      try {
        const emailCheck = await AuthApiService.checkEmail(formData.email);
        if (emailCheck?.exists) {
          setErrors(prev => ({ ...prev, email: 'Email already registered' }));
          setIsSubmitting(false);
          return;
        }
      } catch (checkErr) {
        console.warn('⚠️ Email availability check failed, proceeding to send OTP:', checkErr);
        // Proceed to send OTP even if availability check fails
      }

      // Send OTP - You'll need to implement this in your AuthApiService
      await AuthApiService.sendSignupOTP(formData.email);

      setOtpSent(true);
      setVerificationStep(2);
      setOtpTimer(120); // 2 minutes
      setErrors(prev => ({ ...prev, email: '', otp: '' }));

    } catch (error) {
      setErrors(prev => ({
        ...prev,
        email: error.message || 'Failed to send OTP. Please try again.'
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async () => {
    if (!formData.otp) {
      // setErrors(prev => ({ ...prev, otp: 'OTP is required' }));
      return;
    }

    setIsSubmitting(true);
    try {
      // Verify OTP - You'll need to implement this in your AuthApiService
      await AuthApiService.verifySignupOTP(formData.email, formData.otp);

      setEmailVerified(true);
      setVerificationStep(3);
      setErrors(prev => ({ ...prev, otp: '' }));

    } catch (error) {
      setErrors(prev => ({
        ...prev,
        otp: error.message || 'Invalid OTP. Please try again.'
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    setIsSubmitting(true);
    try {
      await AuthApiService.resendSignupOTP(formData.email);
      setOtpTimer(120);
      setErrors(prev => ({ ...prev, otp: '' }));
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        otp: error.message || 'Failed to resend OTP. Please try again.'
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Go back to email input
  const handleBackToEmail = () => {
    if (!emailVerified) {
      setVerificationStep(1);
      setOtpSent(false);
      setOtpTimer(0);
      setFormData(prev => ({ ...prev, otp: '' }));
    }
  };

  // API Validation Functions (for the rest of the form)
  const validateDOB = async () => {
    const clientValidation = validateDOBClientSide(formData.dob);
    if (!clientValidation.isValid) {
      setErrors(prev => ({ ...prev, dob: clientValidation.message }));
      setValidationStates(prev => ({ ...prev, dob: 'invalid' }));
      return false;
    }

    try {
      setValidationStates(prev => ({ ...prev, dob: 'validating' }));
      const formattedDOB = formatDateToYYYYMMDD(formData.dob);

      const result = await AuthApiService.validateDOB(formattedDOB);

      if (!result.isValid) {
        setErrors(prev => ({ ...prev, dob: result.message || 'Must be 18 years or older' }));
        setValidationStates(prev => ({ ...prev, dob: 'invalid' }));
        return false;
      } else {
        setErrors(prev => ({ ...prev, dob: '' }));
        setValidationStates(prev => ({ ...prev, dob: 'valid' }));
        return true;
      }
    } catch (error) {
      console.error('DOB API validation failed:', error);
      // If client validation passed but API failed, still allow it
      if (clientValidation.isValid) {
        setErrors(prev => ({ ...prev, dob: '' }));
        setValidationStates(prev => ({ ...prev, dob: 'valid' }));
        return true;
      }
      setErrors(prev => ({ ...prev, dob: 'Error validating date of birth' }));
      setValidationStates(prev => ({ ...prev, dob: 'error' }));
      return false;
    }
  };

  const validatePhone = async () => {
    const clientValidation = validatePhoneClientSide(formData.mobile, formData.countryCode);
    if (!clientValidation.isValid) {
      setErrors(prev => ({ ...prev, mobile: clientValidation.message }));
      setValidationStates(prev => ({ ...prev, mobile: 'invalid' }));
      return false;
    }

    try {
      setValidationStates(prev => ({ ...prev, mobile: 'validating' }));
      const cleanPhone = formData.mobile.replace(/\D/g, '');

      // ✅ FIX: Create the proper mobile format for API
      // Remove the '+' from country code and combine with phone number
      const countryCodeWithoutPlus = formData.countryCode.replace('+', '');
      const fullMobileNumber = countryCodeWithoutPlus + cleanPhone;

      console.log('📞 Testing phone validation with:', {
        cleanPhone,
        countryCode: formData.countryCode,
        countryCodeWithoutPlus,
        fullMobileNumber
      });

      // Use the correct API method with proper format
      const result = await AuthApiService.checkPhone(fullMobileNumber);

      console.log('📊 Phone validation result:', result);

      // If we get a proper response structure
      if (result.exists !== undefined) {
        if (result.exists) {
          setErrors(prev => ({ ...prev, mobile: 'Phone number already registered' }));
          setValidationStates(prev => ({ ...prev, mobile: 'invalid' }));
          return false;
        } else {
          setErrors(prev => ({ ...prev, mobile: '' }));
          setValidationStates(prev => ({ ...prev, mobile: 'valid' }));
          return true;
        }
      }

      // If we get a 500 error but client validation passed
      if (result.status === 500 || result.raw?.includes('500 Internal Server Error')) {
        console.log('⚠️ Phone API returns 500, but client validation passed - allowing continuation');
        setErrors(prev => ({
          ...prev,
          mobile: 'Phone verification temporarily unavailable. Your number format is correct.'
        }));
        setValidationStates(prev => ({ ...prev, mobile: 'warning' }));
        return true;
      }

      // Default fallback
      setErrors(prev => ({ ...prev, mobile: 'Error checking phone number' }));
      setValidationStates(prev => ({ ...prev, mobile: 'error' }));
      return false;

    } catch (error) {
      console.error('❌ Phone validation failed:', error);

      // If API fails but client-side validation passed, allow continuation
      if (clientValidation.isValid) {
        console.log('⚠️ Phone API has server issues, but client validation passed - allowing continuation');
        setErrors(prev => ({
          ...prev,
          mobile: 'Phone verification temporarily unavailable. Your number format is correct.'
        }));
        setValidationStates(prev => ({ ...prev, mobile: 'warning' }));
        return true;
      }

      setErrors(prev => ({ ...prev, mobile: 'Error checking phone number' }));
      setValidationStates(prev => ({ ...prev, mobile: 'error' }));
      return false;
    }
  };

  const handleBlur = async (e) => {
    const { name, value } = e.target;

    console.log(`🔍 Handling blur for: ${name}`, value);

    if (!value) {
      console.log(`⚠️ No value for ${name}, skipping validation`);
      return;
    }

    try {
      switch (name) {
        case 'email':
          await validateEmail(); // This should work now
          break;
        case 'mobile':
          await validatePhone();
          break;
        default:
          console.log(`⚡ No validation for field: ${name}`);
          break;
      }
    } catch (error) {
      console.error(`💥 Validation error for ${name}:`, error);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName?.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.dob) newErrors.dob = 'Date of birth is required';
    if (!formData.mobile?.trim()) newErrors.mobile = 'Mobile number is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (!formData.nationality?.trim()) newErrors.nationality = 'Nationality is required';
    if (!formData.country?.trim()) newErrors.country = 'Country is required';
    if (!formData.profilePhoto) newErrors.profilePhoto = 'Profile photo is required';

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (formData.mobile !== formData.confirmMobile) {
      newErrors.confirmMobile = 'Mobile numbers do not match';
    }

    const dobValidation = validateDOBClientSide(formData.dob);
    if (!dobValidation.isValid && formData.dob) {
      newErrors.dob = dobValidation.message;
    }

    const phoneValidation = validatePhoneClientSide(formData.mobile, formData.countryCode);
    if (!phoneValidation.isValid && formData.mobile) {
      newErrors.mobile = phoneValidation.message;
    }

    const passwordValidation = validatePasswordClientSide(formData.password);
    if (!passwordValidation.isValid && formData.password) {
      newErrors.password = passwordValidation.message;
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);
    setErrors({});
    setSubmitError('');

    console.log('🚀 Starting form submission...');

    // Basic form validation (remove strict DOB validation here)
    const basicErrors = validateForm();

    // Remove DOB error from basic validation - let API handle it
    if (basicErrors.dob) {
      delete basicErrors.dob;
    }

    if (Object.keys(basicErrors).length > 0) {
      console.log('❌ Form validation failed:', basicErrors);
      setErrors(basicErrors);
      setIsSubmitting(false);
      return;
    }

    // Don't run client-side DOB validation - trust the API
    const validationResults = await Promise.allSettled([
      // Remove validateDOB() from here
      validatePhone(),
    ]);

    // Just check if DOB is provided
    if (!formData.dob) {
      setErrors(prev => ({ ...prev, dob: 'Date of birth is required' }));
      setIsSubmitting(false);
      return;
    }

    // Proceed with registration...
    try {
      const cleanPhone = formData.mobile.replace(/\D/g, '');
      const countryCodeWithoutPlus = formData.countryCode.replace('+', '');
      const fullMobileNumber = countryCodeWithoutPlus + cleanPhone;

      const registrationData = {
        user_type: formData.userType,
        full_name: formData.fullName.trim(),
        dob: formData.dob, // Use as-is, API expects YYYY-MM-DD
        gender: formData.gender,
        nationality: formData.nationality.trim(),
        country: formData.country,
        country_phone_code: formData.countryCode,
        mobile: formData.mobile.replace(/\D/g, '').replace(/^0+/, ''),
        email: formData.email.trim(),
        password: formData.password,
        residency_type: formData.residencyType || "Resident",
        profilePhoto: formData.profilePhoto
      };

      console.log('✅ Proceeding with registration. Data:', registrationData);

      const registrationResult = await AuthApiService.register(registrationData);
      console.log('🎉 Registration successful:', registrationResult);

      localStorage.removeItem('email_verified');
      localStorage.removeItem('verified_email');

      alert("Signup successful! Your account has been created.");
      navigate('/login');

    } catch (regError) {
      console.error('💥 Registration API failed:', regError);

      // Handle specific API errors
      if (regError.message.includes('age') || regError.message.includes('18')) {
        setErrors(prev => ({ ...prev, dob: 'Must be 18 years or older' }));
      } else {
        setSubmitError(regError.message || 'Registration failed. Please check your information.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const ValidationIcon = ({ field }) => {
    const status = validationStates[field];

    switch (status) {
      case 'validating':
        return <Loader className="w-5 h-5 text-yellow-500 animate-spin" />;
      case 'valid':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <XCircle className="w-5 h-5 text-orange-500" />;
      case 'invalid':
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const PasswordStrength = ({ password }) => {
    if (!password) return null;

    const strength = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
    };

    const strengthScore = Object.values(strength).filter(Boolean).length;
    const strengthText = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'][strengthScore - 1] || '';
    const strengthColor = ['text-red-500', 'text-orange-500', 'text-yellow-500', 'text-blue-500', 'text-green-500'][strengthScore - 1] || '';

    return (
      <div className="mt-2">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">Password strength:</span>
          <span className={strengthColor}>{strengthText}</span>
        </div>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full ${i <= strengthScore
                ? strengthColor.replace('text-', 'bg-')
                : 'bg-gray-600'
                }`}
            />
          ))}
        </div>
        <div className="mt-2 text-xs text-gray-400 space-y-1">
          <div className={`${strength.length ? 'text-green-500' : ''}`}>• At least 8 characters</div>
          <div className={`${strength.lowercase ? 'text-green-500' : ''}`}>• One lowercase letter</div>
          <div className={`${strength.uppercase ? 'text-green-500' : ''}`}>• One uppercase letter</div>
          <div className={`${strength.number ? 'text-green-500' : ''}`}>• One number</div>
          <div className={`${strength.special ? 'text-green-500' : ''}`}>• One special character</div>
        </div>
      </div>
    );
  };

  const benefits = [
    { icon: <Rocket className="w-6 h-6" />, title: "Launch Projects", desc: "Showcase your innovative ideas to global investors" },
    { icon: <TrendingUp className="w-6 h-6" />, title: "Smart Investing", desc: "Access curated investment opportunities" },
    { icon: <Globe className="w-6 h-6" />, title: "Global Network", desc: "Connect with founders and investors worldwide" },
    { icon: <Shield className="w-6 h-6" />, title: "Secure Platform", desc: "Bank-level security for all transactions" },
    { icon: <Users className="w-6 h-6" />, title: "Growth Tools", desc: "Analytics and insights to track your progress" },
  ];

  // Enhanced Date of Birth field with mobile support
  const renderDateOfBirthField = () => (
    <div className="animate-fade-in-up" style={{ animationDelay: '800ms' }}>
      <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
        <Calendar size={18} />
        Date of Birth
        <span className="text-yellow-400 text-xs ml-2">(Must be 18+)</span>
      </label>

      <div className="relative">
        <input
          type="date"
          name="dob"
          value={formData.dob}
          onChange={handleChange}
          onFocus={(e) => {
            // On mobile, prevent default and show custom picker
            if (window.innerWidth <= 768) {
              e.target.blur();
              setShowCustomDatePicker(true);
            }
          }}
          required
          className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 pr-12"
          max={new Date().toISOString().split('T')[0]}
          min={new Date(new Date().getFullYear() - 100, 0, 1).toISOString().split('T')[0]}
        />
        <div className="absolute right-4 top-4">
          <ValidationIcon field="dob" />
        </div>
        
        {/* Mobile calendar trigger button */}
        <button
          type="button"
          onClick={() => setShowCustomDatePicker(true)}
          className="md:hidden absolute right-12 top-4 text-gray-400 hover:text-yellow-500 transition-colors"
        >
          <Calendar size={20} />
        </button>
      </div>

      {errors.dob && (
        <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
          <XCircle size={16} />
          {errors.dob}
        </p>
      )}

      {/* Custom Date Picker */}
      <CustomDatePicker
        isOpen={showCustomDatePicker}
        onClose={() => setShowCustomDatePicker(false)}
        onDateSelect={handleCustomDateSelect}
        selectedDate={formData.dob}
      />
    </div>
  );

  // Render email verification steps
  const renderEmailVerification = () => {
    if (verificationStep === 1) {
      return (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="text-white w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Verify Your Email</h3>
            <p className="text-gray-300">We'll send a verification code to your email address</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-3">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
              placeholder="your@email.com"
            />
            {errors.email && (
              <p className="text-red-400 text-sm mt-2">{errors.email}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSendOtp}
            disabled={isSubmitting || !formData.email}
            className="w-full bg-yellow-500 text-gray-900 py-4 rounded-2xl font-bold text-lg hover:bg-yellow-600 disabled:opacity-50 transition-all duration-300"
          >
            {isSubmitting ? "Sending OTP..." : "Send Verification Code"}
          </button>
        </div>
      );
    }

    if (verificationStep === 2) {
      return (
        <div className="space-y-6">
          <div className="text-center mb-6">
            <button
              type="button"
              onClick={handleBackToEmail}
              className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
            >
              <ArrowLeft size={20} />
              Back
            </button>
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="text-white w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Enter Verification Code</h3>
            <p className="text-gray-300">
              We sent a 6-digit code to <span className="text-yellow-400 font-semibold">{formData.email}</span>
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-200 mb-3">
              Verification Code
            </label>
            <input
              type="text"
              name="otp"
              value={formData.otp}
              onChange={(e) => {
                // Only allow numbers and limit to 6 digits
                const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                setFormData(prev => ({ ...prev, otp: value }));
              }}
              maxLength={6}
              className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white text-center text-xl font-mono focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
              placeholder="000000"
              inputMode="numeric"
              pattern="[0-9]*"
            />
            {errors.otp && (
              <p className="text-red-400 text-sm mt-2">{errors.otp}</p>
            )}
          </div>

          <div className="text-center">
            {otpTimer > 0 ? (
              <p className="text-gray-400 text-sm">
                Resend code in {Math.floor(otpTimer / 60)}:{(otpTimer % 60).toString().padStart(2, '0')}
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={isSubmitting}
                className="text-yellow-400 hover:text-yellow-300 disabled:opacity-50 transition-colors"
              >
                Resend Code
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleVerifyOtp}
            disabled={isSubmitting || !formData.otp}
            className="w-full bg-green-500 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-600 disabled:opacity-50 transition-all duration-300"
          >
            {isSubmitting ? "Verifying..." : "Verify Email"}
          </button>
        </div>
      );
    }

    return null;
  };

  // Render the main form (only after email verification)
  const renderMainForm = () => {
    if (verificationStep !== 3) return null;

    return (
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Verified Email Badge */}
        <div className="bg-green-500 bg-opacity-20 border border-green-500 rounded-2xl p-4 mb-6">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-green-400 w-6 h-6" />
            <div>
              <p className="text-green-400 font-semibold">Email Verified</p>
              <p className="text-green-300 text-sm">{formData.email}</p>
            </div>
          </div>
        </div>

        {/* Profile Photo */}
        <div className="text-center">
          <label className="block text-sm font-medium text-gray-200 mb-4">
            Profile Photo
          </label>
          {formData.profilePhoto ? (
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <img
                  src={URL.createObjectURL(formData.profilePhoto)}
                  alt="Profile"
                  className="w-32 h-32 rounded-full object-cover border-4 border-yellow-500 shadow-2xl animate-scale-in"
                />
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex gap-2">
                  <label className="cursor-pointer bg-yellow-600 text-white p-3 rounded-full shadow-lg hover:bg-yellow-700 transition-all duration-300 hover:scale-110">
                    <Camera size={18} />
                    <input
                      type="file"
                      name="profilePhoto"
                      accept="image/*"
                      hidden
                      onChange={handleChange}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, profilePhoto: null })}
                    className="bg-gray-700 text-white p-3 rounded-full shadow-lg hover:bg-gray-800 transition-all duration-300 hover:scale-110"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <label className="cursor-pointer inline-flex flex-col items-center gap-3 p-8 border-2 border-dashed border-gray-600 rounded-3xl hover:border-yellow-500 transition-all duration-300 hover:scale-105 group">
              <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center group-hover:bg-yellow-500 group-hover:scale-110 transition-all duration-300">
                <Upload className="text-yellow-400 group-hover:text-white transition-colors duration-300" size={28} />
              </div>
              <div className="text-center">
                <span className="text-white font-medium text-lg">Upload Photo</span>
                <p className="text-gray-400 text-sm mt-2">PNG, JPG up to 5MB</p>
              </div>
              <input
                type="file"
                name="profilePhoto"
                accept="image/*"
                hidden
                onChange={handleChange}
              />
            </label>
          )}
          {errors.profilePhoto && (
            <p className="text-red-400 text-sm mt-2">{errors.profilePhoto}</p>
          )}
        </div>

        {/* User Type & Basic Info */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="animate-fade-in-up" style={{ animationDelay: '600ms' }}>
            <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
              <User size={18} />
              User Type
            </label>
            <select
              name="userType"
              value={formData.userType}
              onChange={handleChange}
              className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
            >
              <option value="Founder">Founder</option>
              <option value="Investor">Investor</option>
            </select>
            <p className="text-yellow-400 text-sm mt-2">
              For Founder registration, please contact our support team
            </p>
          </div>

          <div className="animate-fade-in-up" style={{ animationDelay: '700ms' }}>
            <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
              <User size={18} />
              Full Name
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
              className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
              placeholder="Enter your full name"
            />
            {errors.fullName && (
              <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                <XCircle size={16} />
                {errors.fullName}
              </p>
            )}
          </div>

          {/* Use the enhanced Date of Birth field */}
          {renderDateOfBirthField()}

          <div className="animate-fade-in-up" style={{ animationDelay: '900ms' }}>
            <label className="block text-sm font-medium text-gray-200 mb-3">
              Gender
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-gray-800 bg-opacity-50 rounded-3xl p-6 animate-fade-in-up" style={{ animationDelay: '1000ms' }}>
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
            <Phone size={20} />
            Contact Information
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Nationality Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-3">
                Nationality *
              </label>
              <select
                name="nationality"
                value={formData.nationality}
                onChange={handleChange}
                required
                className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
              >
                <option value="">Select your nationality</option>
                {allCountries.map((country, index) => (
                  <option key={index} value={country}>
                    {country}
                  </option>
                ))}
              </select>
              {errors.nationality && (
                <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                  <XCircle size={16} />
                  {errors.nationality}
                </p>
              )}
            </div>

            {/* Residency Type */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-3">
                Residency Type *
              </label>
              <select
                name="residencyType"
                value={formData.residencyType || "Resident"}
                onChange={handleChange}
                required
                className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
              >
                <option value="Resident">Resident</option>
                <option value="Non-Resident">Non-Resident</option>
                <option value="Citizen">Citizen</option>
              </select>
            </div>

            <div className="md:col-span-2 grid grid-cols-3 gap-6">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
                  <MapPin size={18} />
                  Country
                </label>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  disabled={formData.userType === "Founder"}
                  required
                  className={`w-full border border-gray-600 rounded-2xl p-4 focus:ring-2 focus:ring-yellow-500 bg-gray-800 text-white transition-all duration-300 ${formData.userType === "Founder" ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                >
                  <option value="">Select Country</option>
                  {countries.map((c, i) => (
                    <option key={i} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {errors.country && (
                  <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                    <XCircle size={16} />
                    {errors.country}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-3 flex items-center gap-2">
                  <Flag size={18} />
                  Code
                </label>
                <input
                  type="text"
                  name="countryCode"
                  value={formData.countryCode}
                  readOnly
                  className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-gray-400"
                />
              </div>
            </div>

            {/* Mobile Number with API Validation */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-3">
                Mobile Number
              </label>
              <div className="relative">
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 pr-12"
                  placeholder={getPhonePlaceholder(formData.countryCode)}
                  maxLength={formData.countryCode === '+971' ? 9 :
                    formData.countryCode === '+91' ? 10 :
                      formData.countryCode === '+966' ? 9 :
                        formData.countryCode === '+1' ? 10 :
                          formData.countryCode === '+44' ? 10 : 15}
                />
                <div className="absolute right-4 top-4">
                  <ValidationIcon field="mobile" />
                </div>
              </div>
              {errors.mobile && (
                <p className={`text-sm mt-2 flex items-center gap-2 ${validationStates.mobile === 'warning' ? 'text-orange-400' : 'text-red-400'
                  }`}>
                  <XCircle size={16} />
                  {errors.mobile}
                </p>
              )}
              {formData.countryCode === '+971' && (
                <p className="text-gray-400 text-sm mt-1">
                  UAE format: 5 followed by 8 digits (e.g., 501234567)
                </p>
              )}
            </div>

            {/* Confirm Mobile Number */}
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-3">
                Confirm Mobile Number
              </label>
              <div className="relative">
                <input
                  type="tel"
                  name="confirmMobile"
                  value={formData.confirmMobile}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-600 rounded-2xl p-4 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                  placeholder="Confirm mobile number"
                  maxLength={formData.countryCode === '+971' ? 9 :
                    formData.countryCode === '+91' ? 10 :
                      formData.countryCode === '+966' ? 9 :
                        formData.countryCode === '+1' ? 10 :
                          formData.countryCode === '+44' ? 10 : 15}
                />
              </div>
              {errors.confirmMobile && (
                <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                  <XCircle size={16} />
                  {errors.confirmMobile}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Security Section */}
        <div className="bg-gray-800 bg-opacity-50 rounded-3xl p-6 animate-fade-in-up" style={{ animationDelay: '1200ms' }}>
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
            <Lock size={20} />
            Security & Password
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Password with API Validation */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-200 mb-3">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className="w-full border border-gray-600 rounded-2xl p-4 pr-20 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                  placeholder="Create strong password"
                />
                <div className="absolute right-12 top-4">
                  <ValidationIcon field="password" />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-4 text-gray-400 hover:text-yellow-500 transition-colors duration-300"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                  <XCircle size={16} />
                  {errors.password}
                </p>
              )}
              <PasswordStrength password={formData.password} />
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-200 mb-3">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-600 rounded-2xl p-4 pr-20 bg-gray-800 text-white focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300"
                  placeholder="Confirm password"
                />
                <div className="absolute right-12 top-4 w-5 h-5"></div>
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-4 text-gray-400 hover:text-yellow-500 transition-colors duration-300"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-400 text-sm mt-2 flex items-center gap-2">
                  <XCircle size={16} />
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="animate-fade-in-up" style={{ animationDelay: '1300ms' }}>
          <button
            type="submit"
            disabled={isSubmitting || formData.userType === "Founder"}
            className={`w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white py-5 rounded-2xl font-bold text-lg shadow-2xl transform transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${formData.userType !== "Founder"
                ? "hover:shadow-3xl hover:scale-105 hover:from-yellow-600 hover:to-yellow-700"
                : ""
              }`}
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center gap-2">
                <Loader className="w-5 h-5 animate-spin" />
                Creating Account...
              </div>
            ) : formData.userType === "Founder" ? (
              "Contact Support "
            ) : (
              "Create Investor Account"
            )}
          </button>
        </div>

        {/* Login Link */}
        <div className="text-center animate-fade-in-up" style={{ animationDelay: '1400ms' }}>
          <p className="text-gray-300 text-lg">
            Already have an account?{" "}
            <Link to="/login" className="text-yellow-400 font-semibold hover:text-yellow-300 transition-colors duration-300 underline">
              Sign In
            </Link>
          </p>
        </div>
      </form>
    );
  };

  return (
    <section className="min-h-screen bg-gradient-to-br from-gray-900 via-yellow-900 to-yellow-800 pt-24 pb-8 px-4 sm:px-6 lg:px-8">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-yellow-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-600 rounded-full blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-yellow-400 rounded-full blur-3xl opacity-10 animate-pulse delay-500"></div>
      </div>

      <div className="max-w-7xl mx-auto relative">
        {/* Header */}
        <div className={`text-center mb-12 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}>
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full mb-6 shadow-2xl animate-bounce-slow">
            <User className="text-white w-10 h-10" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
            Join EternalShares
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto leading-relaxed">
            Start your investment journey with us. Create your account in just a few steps.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Side - Benefits */}
          <div className="lg:col-span-1">
            <div className={`bg-gray-800 bg-opacity-60 rounded-3xl p-8 backdrop-blur-sm border border-gray-700 shadow-2xl transition-all duration-700 delay-300 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'
              }`}>
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <span className="text-yellow-400">✨</span>
                Why Join Us?
              </h3>

              <div className="space-y-6">
                {benefits.map((benefit, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 p-4 rounded-2xl bg-gray-700 bg-opacity-50 border border-gray-600 hover:border-yellow-500 transition-all duration-300 hover:scale-105 group"
                  >
                    <div className="text-yellow-400 group-hover:scale-110 transition-transform duration-300">
                      {benefit.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-white text-lg mb-1">{benefit.title}</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Trust Badge */}
              <div className="mt-8 p-4 bg-green-500 bg-opacity-20 rounded-2xl border border-green-500 border-opacity-30">
                <div className="flex items-center gap-3">
                  <Shield className="text-green-400 w-5 h-5" />
                  <div>
                    <p className="text-green-400 font-semibold text-sm">Verified Platform</p>
                    <p className="text-green-300 text-xs">UAE Licensed & Regulated</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Form */}
          <div className="lg:col-span-2">
            <div className={`bg-gray-900 bg-opacity-80 rounded-3xl p-6 md:p-8 backdrop-blur-sm border border-gray-700 shadow-2xl transition-all duration-700 delay-500 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
              }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <h2 className="text-3xl font-bold text-white">Create Your Account</h2>
                <div className="flex items-center gap-2 bg-green-500 bg-opacity-20 px-4 py-2 rounded-full border border-green-500 border-opacity-30">
                  <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
                  <span className="text-white font-medium text-sm">Investor</span>
                </div>
              </div>

              {submitError && (
                <div className="mb-6 p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-2xl">
                  <p className="text-red-400 text-center">{submitError}</p>
                </div>
              )}

              {/* Render either email verification or main form */}
              {verificationStep !== 3 ? renderEmailVerification() : renderMainForm()}
            </div>
          </div>
        </div>
      </div>

      {/* Custom Animations */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes bounceSlow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }
        .animate-scale-in {
          animation: scaleIn 0.5s ease-out forwards;
        }
        .animate-bounce-slow {
          animation: bounceSlow 2s ease-in-out infinite;
        }
      `}</style>

    </section>
  );
}

export default Signup;