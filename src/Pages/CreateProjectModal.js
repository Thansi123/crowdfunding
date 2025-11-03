// src/components/CreateProjectModal.js
import React, { useState } from 'react';
import { X, Upload, Plus, Trash2 } from 'lucide-react';
import AuthApiService from '../api/AuthApiService';

// Static Lists matching StartProject.js
const CATEGORY_GROUPS = {
  "Tech & Innovation": [
    "Audio", "Camera Gear", "Education", "Energy & Green Tech", "Fashion & Wearables",
    "Food & Beverages", "Health & Fitness", "Home", "Information Technology",
    "Phones & Accessories", "Productivity", "Software", "Transportation",
    "Travel & Outdoors", "Other Innovative Products",
  ],
  "Creative Works": [
    "Art", "Comics", "Dance & Theater", "Film", "Music", "Photography",
    "Podcasts, Blogs & Vlogs", "Tabletop Games", "Video Games", "Web Series & TV Shows",
    "Writing & Publishing", "Other Creations",
  ],
  "Community Projects": [
    "Culture", "Environment", "Human Rights", "Local Businesses", "Wellness",
    "Other Community Projects",
  ],
};

const STAGES = [
  "Ideation", "Pre-Seed", "Seed", "Series A", "Series B", "Series C", "IPO"
];

// Purpose of Raising Money options
const MONEY_RAISING_FOR_OPTIONS = [
  "Individual",
  "Business", 
  "Non-Profit"
];

// Profit Sharing Types
const PROFIT_SHARING_TYPES = [
  "Monthly",
  "Yearly", 
  "Equity",
  "Revenue Share",
  "Dividends"
];

// Share Value Options
const SHARE_VALUE_OPTIONS = [
  "current",
  "after_1_year",
  "after_5_years"
];

// User Types
const USER_TYPES = [
  "Founder",
  "Co-Founder",
  "Investor",
  "Team Member"
];

function CreateProjectModal({ onClose, onProjectCreated }) {
  const [formData, setFormData] = useState({
    // Basic Information
    raisingFor: "Individual",
    location: "UAE",
    bank_location: "UAE",
    categoryGroup: "Tech & Innovation",
    subCategory: CATEGORY_GROUPS["Tech & Innovation"][0],
    title: '',
    subtitle: '',
    description: '',
    money_raising_for: 'Individual',
    fund_raising_amount: '',
    
    // Founder Information
    founder: {
      
      full_name: '',
      profile_photo: null,
      user_type: 'Founder'
    },
    
    // Profit Sharing & Shares
    profit_sharing: 'Monthly',
    share_value: '',
    profit_within_days: '',
    share_value_type: 'current',
    
    // Stage Information
    stage_of_project: 'Ideation',
    stage_specific_details: {
      total_shareholders: '',
      investment_amount: '',
      total_investment: '',
      profits: [''],
      public_shares_percentage: '',
      shareholders_list: [{
        name: '',
        amount_invested: '',
        shares_percentage: '',
        price: '',
        photo: ''
      }],
      revenues: [''],
      launched_date: '',
      launching_date: '',
      next_5_year_projection: ['']
    },
    
    // Company Information
    company_url: '',
    has_company_website: 'No',
    
    // Social Media
    facebook_profile: '',
    instagram_profile: '',
    linkedin_profile: '',
    
    // Arrays
    advantages: ['', '', ''],
    disadvantages: ['', '', ''],
    challenges: [''],
    impact: [''],
    risks: [''],
    
    // Market Information
    marketAlternativeExists: "No",
    marketAlternatives: [{ name: "", website: "" }],
    marketCompetitorExists: "No",
    marketCompetitors: [{
      name: "",
      website: "",
      features: [{ name: "", description: "" }],
      reactors: [""]
    }],
    
    // Problems Q&A
    problems_solving: [{ question: "", answer: "" }],
    
    // Updates & Communication
    google_meet: {
      
      update: "daily"
    },
    
    // Funding Details
    willingToGive10Percent: "No",
    crowdfunding_share: '',
    crowdfunding_share_amount: '',
    fund_breakdown: [{ 
      amount: "", 
      stage: "", 
      time_interval: "" 
    }],
  });
  
  const [logo, setLogo] = useState(null);
  const [banner, setBanner] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Helper functions
  const updateField = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    updateField(name, value);
  };

  // Founder field handlers
  const updateFounderField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      founder: {
        ...prev.founder,
        [field]: value
      }
    }));
  };

  // Array field handlers
  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field, defaultValue = '') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], defaultValue]
    }));
  };

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  // Problems Q&A handlers
  const addProblem = () => {
    setFormData(prev => ({
      ...prev,
      problems_solving: [...prev.problems_solving, { question: "", answer: "" }]
    }));
  };

  const updateProblem = (index, key, value) => {
    setFormData(prev => {
      const newProblems = [...prev.problems_solving];
      newProblems[index] = { ...newProblems[index], [key]: value };
      return { ...prev, problems_solving: newProblems };
    });
  };

  const removeProblem = (index) => {
    setFormData(prev => ({
      ...prev,
      problems_solving: prev.problems_solving.filter((_, i) => i !== index)
    }));
  };

  // Market Alternatives handlers
  const addMarketAlternative = () => {
    setFormData(prev => ({
      ...prev,
      marketAlternatives: [...prev.marketAlternatives, { name: "", website: "" }]
    }));
  };

  const updateMarketAlternative = (index, key, value) => {
    setFormData(prev => {
      const newAlternatives = [...prev.marketAlternatives];
      newAlternatives[index] = { ...newAlternatives[index], [key]: value };
      return { ...prev, marketAlternatives: newAlternatives };
    });
  };

  const removeMarketAlternative = (index) => {
    setFormData(prev => ({
      ...prev,
      marketAlternatives: prev.marketAlternatives.filter((_, i) => i !== index)
    }));
  };

  // Market Competitors handlers
  const addCompetitor = () => {
    setFormData(prev => ({
      ...prev,
      marketCompetitors: [...prev.marketCompetitors, { 
        name: "", 
        website: "", 
        features: [{ name: "", description: "" }],
        reactors: [""]
      }]
    }));
  };

  const updateCompetitor = (index, key, value) => {
    setFormData(prev => {
      const newCompetitors = [...prev.marketCompetitors];
      newCompetitors[index] = { ...newCompetitors[index], [key]: value };
      return { ...prev, marketCompetitors: newCompetitors };
    });
  };

  const removeCompetitor = (index) => {
    setFormData(prev => ({
      ...prev,
      marketCompetitors: prev.marketCompetitors.filter((_, i) => i !== index)
    }));
  };

  const addCompetitorFeature = (competitorIndex) => {
    setFormData(prev => {
      const newCompetitors = [...prev.marketCompetitors];
      if (!newCompetitors[competitorIndex].features) {
        newCompetitors[competitorIndex].features = [];
      }
      newCompetitors[competitorIndex].features.push({ name: "", description: "" });
      return { ...prev, marketCompetitors: newCompetitors };
    });
  };

  const updateCompetitorFeature = (competitorIndex, featureIndex, key, value) => {
    setFormData(prev => {
      const newCompetitors = [...prev.marketCompetitors];
      newCompetitors[competitorIndex].features[featureIndex] = {
        ...newCompetitors[competitorIndex].features[featureIndex],
        [key]: value
      };
      return { ...prev, marketCompetitors: newCompetitors };
    });
  };

  const addCompetitorReactor = (competitorIndex) => {
    setFormData(prev => {
      const newCompetitors = [...prev.marketCompetitors];
      if (!newCompetitors[competitorIndex].reactors) {
        newCompetitors[competitorIndex].reactors = [];
      }
      newCompetitors[competitorIndex].reactors.push("");
      return { ...prev, marketCompetitors: newCompetitors };
    });
  };

  const updateCompetitorReactor = (competitorIndex, reactorIndex, value) => {
    setFormData(prev => {
      const newCompetitors = [...prev.marketCompetitors];
      newCompetitors[competitorIndex].reactors[reactorIndex] = value;
      return { ...prev, marketCompetitors: newCompetitors };
    });
  };

  // Fund Breakdown handlers
  const addFundBreakdown = () => {
    setFormData(prev => ({
      ...prev,
      fund_breakdown: [...prev.fund_breakdown, { 
        amount: "", 
        stage: "", 
        time_interval: "" 
      }]
    }));
  };

  const updateFundBreakdown = (index, key, value) => {
    setFormData(prev => {
      const newBreakdown = [...prev.fund_breakdown];
      newBreakdown[index] = { ...newBreakdown[index], [key]: value };
      return { ...prev, fund_breakdown: newBreakdown };
    });
  };

  const removeFundBreakdown = (index) => {
    setFormData(prev => ({
      ...prev,
      fund_breakdown: prev.fund_breakdown.filter((_, i) => i !== index)
    }));
  };

  // Stage Specific Details handlers
  const updateStageDetail = (key, value) => {
    setFormData(prev => ({
      ...prev,
      stage_specific_details: {
        ...prev.stage_specific_details,
        [key]: value
      }
    }));
  };

  const addShareholder = () => {
    setFormData(prev => ({
      ...prev,
      stage_specific_details: {
        ...prev.stage_specific_details,
        shareholders_list: [
          ...prev.stage_specific_details.shareholders_list,
          { name: '', amount_invested: '', shares_percentage: '', price: '', photo: '' }
        ]
      }
    }));
  };

  const updateShareholder = (index, key, value) => {
    setFormData(prev => {
      const newShareholders = [...prev.stage_specific_details.shareholders_list];
      newShareholders[index] = { ...newShareholders[index], [key]: value };
      return {
        ...prev,
        stage_specific_details: {
          ...prev.stage_specific_details,
          shareholders_list: newShareholders
        }
      };
    });
  };

  const removeShareholder = (index) => {
    setFormData(prev => ({
      ...prev,
      stage_specific_details: {
        ...prev.stage_specific_details,
        shareholders_list: prev.stage_specific_details.shareholders_list.filter((_, i) => i !== index)
      }
    }));
  };

  // File handlers
  const handleFileChange = (field, file) => {
    if (field === 'logo') setLogo(file);
    if (field === 'banner') setBanner(file);
  };

  // Handler for founder profile photo upload
  const handleFounderPhotoChange = (file) => {
    updateFounderField('profile_photo', file);
  };

  // Handler for shareholder photo upload
  const handleShareholderPhotoChange = (shareholderIndex, file) => {
    setFormData(prev => {
      const newShareholders = [...prev.stage_specific_details.shareholders_list];
      newShareholders[shareholderIndex] = { 
        ...newShareholders[shareholderIndex], 
        photo: file 
      };
      return {
        ...prev,
        stage_specific_details: {
          ...prev.stage_specific_details,
          shareholders_list: newShareholders
        }
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
  
    try {
      // 🚨 TEMPORARY: Test authentication first
      console.log('🧪 Testing authentication before project creation...');
      
      // Test if any authenticated endpoint works
   
      // Test another endpoint
      try {
        const projectsResponse = await AuthApiService.getProjects();
        console.log('✅ Projects endpoint works:', projectsResponse);
      } catch (projectsError) {
        console.log('❌ Projects endpoint failed:', projectsError.message);
      }
  
      // ✅ REMOVE THE TOKEN CHECK - Authentication works without tokens!
      const userData = sessionStorage.getItem("user");
      if (!userData) {
        throw new Error('Please log in to create a project. No user session found.');
      }
  
      const user = JSON.parse(userData);
      console.log('✅ User authenticated:', user.email);
      
      // Your existing project data preparation
      const projectData = {
        // Basic Information
        raisingFor: formData.raisingFor,
        location: formData.location,
        bank_location: formData.bank_location,
        categoryGroup: formData.categoryGroup,
        subCategory: formData.subCategory,
        title: formData.title,
        subtitle: formData.subtitle,
        description: formData.description,
        money_raising_for: formData.money_raising_for,
        fund_raising_amount: formData.fund_raising_amount,
        
        // Founder Information
        founder: {
          ...formData.founder,
          profile_photo: formData.founder.profile_photo
        },
        
        // Profit Sharing & Shares
        profit_sharing: formData.profit_sharing,
        share_value: formData.share_value,
        profit_within_days: formData.profit_within_days,
        share_value_type: formData.share_value_type,
        
        // Stage Information
        stage_of_project: formData.stage_of_project,
        stage_specific_details: formData.stage_specific_details,
        
        // Company Information
        company_url: formData.company_url,
        has_company_website: formData.has_company_website,
        
        // Social Media
        facebook_profile: formData.facebook_profile,
        instagram_profile: formData.instagram_profile,
        linkedin_profile: formData.linkedin_profile,
        
        // Arrays
        advantages: formData.advantages.filter(item => item.trim()),
        disadvantages: formData.disadvantages.filter(item => item.trim()),
        challenges: formData.challenges.filter(item => item.trim()),
        impact: formData.impact.filter(item => item.trim()),
        risks: formData.risks.filter(item => item.trim()),
        
        // Market Information
        marketAlternativeExists: formData.marketAlternativeExists,
        marketAlternatives: formData.marketAlternatives.filter(alt => alt.name.trim() || alt.website.trim()),
        marketCompetitorExists: formData.marketCompetitorExists,
        marketCompetitors: formData.marketCompetitors.filter(comp => 
          comp.name.trim() || comp.website.trim() || 
          comp.features?.some(f => f.name.trim() || f.description.trim()) ||
          comp.reactors?.some(r => r.trim())
        ),
        
        // Problems Q&A
        problems_solving: formData.problems_solving.filter(problem => problem.question.trim() || problem.answer.trim()),
        
        // Updates & Communication
        google_meet: formData.google_meet,
        
        // Funding Details
        willingToGive10Percent: formData.willingToGive10Percent,
        crowdfunding_share: formData.crowdfunding_share,
        crowdfunding_share_amount: formData.crowdfunding_share_amount,
        fund_breakdown: formData.fund_breakdown.filter(stage => stage.amount.trim() || stage.stage.trim() || stage.time_interval.trim()),
        
        // Files
        logo: logo,
        banner: banner
      };
  
      console.log('🚀 Creating project as:', user.email);
      const response = await AuthApiService.createProject(projectData);
      
      if (response.status === true || response.project_id) {
        console.log('✅ Project created successfully!');
        onProjectCreated();
      } else {
        throw new Error(response.message || 'Failed to create project');
      }
    } catch (error) {
      console.error('Project creation error:', error);
      setError(error.message || 'Failed to create project. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  const wordCount = formData.description ? formData.description.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
          <h2 className="text-2xl font-bold text-gray-900">Create New Project</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          )}

          {/* Section 1: Founder Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Founder Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.founder.full_name}
                  onChange={(e) => updateFounderField('full_name', e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Enter founder's full name"
                />
              </div>


              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  User Type *
                </label>
                <select
                  value={formData.founder.user_type}
                  onChange={(e) => updateFounderField('user_type', e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  {USER_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Profile Photo
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-yellow-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFounderPhotoChange(e.target.files[0])}
                    className="hidden"
                    id="founder-photo-upload"
                  />
                  <label htmlFor="founder-photo-upload" className="cursor-pointer">
                    <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                    <span className="block text-sm text-gray-600 font-medium">
                      {formData.founder.profile_photo ? formData.founder.profile_photo.name : 'Click to upload profile photo'}
                    </span>
                    <span className="block text-xs text-gray-500 mt-1">
                      Recommended: 300x300px
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Basic Information */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Money Raising For *
                </label>
                <select
                  name="raisingFor"
                  value={formData.raisingFor}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="Individual">Individual</option>
                  <option value="Business">Business</option>
                  <option value="Non-Profit">Non-Profit</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <select
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="UAE">UAE</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bank Location *
                </label>
                <select
                  name="bank_location"
                  value={formData.bank_location}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="UAE">UAE</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Group *
                </label>
                <select
                  name="categoryGroup"
                  value={formData.categoryGroup}
                  onChange={(e) => {
                    updateField('categoryGroup', e.target.value);
                    updateField('subCategory', CATEGORY_GROUPS[e.target.value][0]);
                  }}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  {Object.keys(CATEGORY_GROUPS).map(group => (
                    <option key={group} value={group}>{group}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sub-Category *
                </label>
                <select
                  name="subCategory"
                  value={formData.subCategory}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  {CATEGORY_GROUPS[formData.categoryGroup]?.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Enter project title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subtitle *
                </label>
                <input
                  type="text"
                  name="subtitle"
                  value={formData.subtitle}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Enter project subtitle"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description * (Max 200 words)
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Describe your project..."
                />
                <div className="text-sm text-right text-gray-500 mt-1">
                  Words: {wordCount} / 200
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purpose of Raising Money *
                </label>
                <select
                  name="money_raising_for"
                  value={formData.money_raising_for}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  {MONEY_RAISING_FOR_OPTIONS.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fund Raising Amount (AED) *
                </label>
                <input
                  type="text"
                  name="fund_raising_amount"
                  value={formData.fund_raising_amount}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="e.g., 50000"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Media Uploads */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Media Uploads</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Logo Image (300x300px)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-yellow-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange('logo', e.target.files[0])}
                    className="hidden"
                    id="logo-upload"
                  />
                  <label htmlFor="logo-upload" className="cursor-pointer">
                    <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                    <span className="block text-sm text-gray-600 font-medium">
                      {logo ? logo.name : 'Click to upload logo'}
                    </span>
                    <span className="block text-xs text-gray-500 mt-1">
                      Recommended: 300x300px
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Banner Image (1200x400px)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-yellow-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange('banner', e.target.files[0])}
                    className="hidden"
                    id="banner-upload"
                  />
                  <label htmlFor="banner-upload" className="cursor-pointer">
                    <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                    <span className="block text-sm text-gray-600 font-medium">
                      {banner ? banner.name : 'Click to upload banner'}
                    </span>
                    <span className="block text-xs text-gray-500 mt-1">
                      Recommended: 1200x400px
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Rest of the sections remain the same... */}
          {/* Section 4: Advantages & Disadvantages */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Analysis</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Advantages (3 required)
                </label>
                {formData.advantages.map((advantage, index) => (
                  <div key={index} className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={advantage}
                      onChange={(e) => handleArrayChange('advantages', index, e.target.value)}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder={`Advantage ${index + 1}`}
                      required
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Disadvantages (3 required)
                </label>
                {formData.disadvantages.map((disadvantage, index) => (
                  <div key={index} className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={disadvantage}
                      onChange={(e) => handleArrayChange('disadvantages', index, e.target.value)}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder={`Disadvantage ${index + 1}`}
                      required
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 5: Problems Q&A */}
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Problems Q&A</h3>
              <button
                type="button"
                onClick={addProblem}
                className="flex items-center gap-2 bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors"
              >
                <Plus size={16} />
                Add Problem
              </button>
            </div>

            <div className="space-y-4">
              {formData.problems_solving.map((problem, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Question {index + 1}
                      </label>
                      <input
                        type="text"
                        value={problem.question}
                        onChange={(e) => updateProblem(index, 'question', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        placeholder="Enter question"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Answer {index + 1}
                      </label>
                      <input
                        type="text"
                        value={problem.answer}
                        onChange={(e) => updateProblem(index, 'answer', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        placeholder="Enter answer"
                      />
                    </div>
                  </div>
                  {formData.problems_solving.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeProblem(index)}
                      className="flex items-center gap-2 text-red-600 hover:text-red-700 text-sm"
                    >
                      <Trash2 size={14} />
                      Remove Problem
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 6: Market Analysis */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Market Analysis</h3>
            
            {/* Market Alternatives */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">
                  Market Alternative Companies?
                </label>
                <select
                  value={formData.marketAlternativeExists}
                  onChange={(e) => updateField('marketAlternativeExists', e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              {formData.marketAlternativeExists === "Yes" && (
                <div className="space-y-3">
                  {formData.marketAlternatives.map((alternative, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center border border-gray-200 rounded-lg p-3 bg-white">
                      <input
                        type="text"
                        placeholder="Company Name"
                        value={alternative.name}
                        onChange={(e) => updateMarketAlternative(index, 'name', e.target.value)}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      />
                      <input
                        type="url"
                        placeholder="Website"
                        value={alternative.website}
                        onChange={(e) => updateMarketAlternative(index, 'website', e.target.value)}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeMarketAlternative(index)}
                        className="flex items-center justify-center gap-2 text-red-600 hover:text-red-700 text-sm py-2"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addMarketAlternative}
                    className="flex items-center gap-2 text-yellow-600 hover:text-yellow-700 text-sm"
                  >
                    <Plus size={16} />
                    Add Market Alternative
                  </button>
                </div>
              )}
            </div>

            {/* Market Competitors */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">
                  Market Competitor Companies?
                </label>
                <select
                  value={formData.marketCompetitorExists}
                  onChange={(e) => updateField('marketCompetitorExists', e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              {formData.marketCompetitorExists === "Yes" && (
                <div className="space-y-4">
                  {formData.marketCompetitors.map((competitor, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                        <input
                          type="text"
                          placeholder="Company Name"
                          value={competitor.name}
                          onChange={(e) => updateCompetitor(index, 'name', e.target.value)}
                          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                        <input
                          type="url"
                          placeholder="Website"
                          value={competitor.website}
                          onChange={(e) => updateCompetitor(index, 'website', e.target.value)}
                          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                        <button
                          type="button"
                          onClick={() => removeCompetitor(index)}
                          className="flex items-center justify-center gap-2 text-red-600 hover:text-red-700 text-sm py-2"
                        >
                          <Trash2 size={14} />
                          Remove Competitor
                        </button>
                      </div>

                      {/* Competitor Features */}
                      <div className="space-y-2 mb-3">
                        <label className="text-sm font-medium text-gray-700">Features:</label>
                        {competitor.features?.map((feature, featureIndex) => (
                          <div key={featureIndex} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <input
                              type="text"
                              placeholder="Feature name"
                              value={feature.name}
                              onChange={(e) => updateCompetitorFeature(index, featureIndex, 'name', e.target.value)}
                              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                            <input
                              type="text"
                              placeholder="Feature description"
                              value={feature.description}
                              onChange={(e) => updateCompetitorFeature(index, featureIndex, 'description', e.target.value)}
                              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addCompetitorFeature(index)}
                          className="flex items-center gap-2 text-green-600 hover:text-green-700 text-sm"
                        >
                          <Plus size={14} />
                          Add Feature
                        </button>
                      </div>

                      {/* Competitor Reactors */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Reactors:</label>
                        {competitor.reactors?.map((reactor, reactorIndex) => (
                          <div key={reactorIndex} className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Reactor"
                              value={reactor}
                              onChange={(e) => updateCompetitorReactor(index, reactorIndex, e.target.value)}
                              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            />
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addCompetitorReactor(index)}
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm"
                        >
                          <Plus size={14} />
                          Add Reactor
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addCompetitor}
                    className="flex items-center gap-2 text-yellow-600 hover:text-yellow-700 text-sm"
                  >
                    <Plus size={16} />
                    Add Competitor
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Section 7: Impact, Risks & Challenges */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Impact, Risks & Challenges</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['impact', 'risks', 'challenges'].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-3 capitalize">
                    {field} (up to 10)
                  </label>
                  <div className="space-y-2">
                    {formData[field].map((item, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => handleArrayChange(field, index, e.target.value)}
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                          placeholder={`${field.charAt(0).toUpperCase() + field.slice(1)} ${index + 1}`}
                        />
                        {formData[field].length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeArrayItem(field, index)}
                            className="p-2 text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => addArrayItem(field, '')}
                    className="flex items-center gap-2 text-yellow-600 hover:text-yellow-700 text-sm mt-2"
                  >
                    <Plus size={16} />
                    Add {field.charAt(0).toUpperCase() + field.slice(1)}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Section 8: Project Stage & Funding */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Stage & Funding</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Stage *
                </label>
                <select
                  name="stage_of_project"
                  value={formData.stage_of_project}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  {STAGES.map(stage => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Profit Sharing Type *
                </label>
                <select
                  name="profit_sharing"
                  value={formData.profit_sharing}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  {PROFIT_SHARING_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Share Value (AED) *
                </label>
                <input
                  type="text"
                  name="share_value"
                  value={formData.share_value}
                  onChange={handleInputChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Current share value"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Share Value Type
                </label>
                <select
                  name="share_value_type"
                  value={formData.share_value_type}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  {SHARE_VALUE_OPTIONS.map(option => (
                    <option key={option} value={option}>
                      {option === 'current' ? 'Current' : 
                       option === 'after_1_year' ? 'After 1 Year' : 
                       'After 5 Years'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Profit Within Days
                </label>
                <input
                  type="text"
                  name="profit_within_days"
                  value={formData.profit_within_days}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Number of days"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Willing to give 10% share to platform?
                </label>
                <select
                  value={formData.willingToGive10Percent}
                  onChange={(e) => updateField('willingToGive10Percent', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
                {formData.willingToGive10Percent === "Yes" && (
                  <input
                    type="text"
                    name="crowdfunding_share"
                    value={formData.crowdfunding_share}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 mt-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="Percentage out of 10%"
                  />
                )}
              </div>
            </div>

            {/* Fund Breakdown */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">
                  Fund Breakdown (Stages)
                </label>
                <button
                  type="button"
                  onClick={addFundBreakdown}
                  className="flex items-center gap-2 bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600 transition-colors text-sm"
                >
                  <Plus size={14} />
                  Add Stage
                </button>
              </div>

              <div className="space-y-3">
                {formData.fund_breakdown.map((stage, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                    <input
                      type="text"
                      placeholder="Amount (AED)"
                      value={stage.amount}
                      onChange={(e) => updateFundBreakdown(index, 'amount', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                    <input
                      type="text"
                      placeholder="Stage"
                      value={stage.stage}
                      onChange={(e) => updateFundBreakdown(index, 'stage', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                    <input
                      type="text"
                      placeholder="Time Interval"
                      value={stage.time_interval}
                      onChange={(e) => updateFundBreakdown(index, 'time_interval', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                    {formData.fund_breakdown.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeFundBreakdown(index)}
                        className="flex items-center justify-center gap-2 text-red-600 hover:text-red-700 text-sm py-2"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Stage Specific Details */}
            <div className="border-t pt-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">Stage Specific Details</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Shareholders
                  </label>
                  <input
                    type="text"
                    value={formData.stage_specific_details.total_shareholders}
                    onChange={(e) => updateStageDetail('total_shareholders', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="Number of shareholders"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Investment Amount
                  </label>
                  <input
                    type="text"
                    value={formData.stage_specific_details.investment_amount}
                    onChange={(e) => updateStageDetail('investment_amount', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="Investment amount"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Investment
                  </label>
                  <input
                    type="text"
                    value={formData.stage_specific_details.total_investment}
                    onChange={(e) => updateStageDetail('total_investment', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="Total investment"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Public Shares Percentage
                  </label>
                  <input
                    type="text"
                    value={formData.stage_specific_details.public_shares_percentage}
                    onChange={(e) => updateStageDetail('public_shares_percentage', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="Percentage"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Launched Date
                  </label>
                  <input
                    type="date"
                    value={formData.stage_specific_details.launched_date}
                    onChange={(e) => updateStageDetail('launched_date', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Launching Date
                  </label>
                  <input
                    type="date"
                    value={formData.stage_specific_details.launching_date}
                    onChange={(e) => updateStageDetail('launching_date', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
              </div>

              {/* Profits */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Profits</label>
                {formData.stage_specific_details.profits.map((profit, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={profit}
                      onChange={(e) => {
                        const newProfits = [...formData.stage_specific_details.profits];
                        newProfits[index] = e.target.value;
                        updateStageDetail('profits', newProfits);
                      }}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder={`Profit ${index + 1}`}
                    />
                    {formData.stage_specific_details.profits.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newProfits = formData.stage_specific_details.profits.filter((_, i) => i !== index);
                          updateStageDetail('profits', newProfits);
                        }}
                        className="p-2 text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const newProfits = [...formData.stage_specific_details.profits, ''];
                    updateStageDetail('profits', newProfits);
                  }}
                  className="flex items-center gap-2 text-yellow-600 hover:text-yellow-700 text-sm"
                >
                  <Plus size={14} />
                  Add Profit
                </button>
              </div>

              {/* Revenues */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Revenues</label>
                {formData.stage_specific_details.revenues.map((revenue, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={revenue}
                      onChange={(e) => {
                        const newRevenues = [...formData.stage_specific_details.revenues];
                        newRevenues[index] = e.target.value;
                        updateStageDetail('revenues', newRevenues);
                      }}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder={`Revenue ${index + 1}`}
                    />
                    {formData.stage_specific_details.revenues.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newRevenues = formData.stage_specific_details.revenues.filter((_, i) => i !== index);
                          updateStageDetail('revenues', newRevenues);
                        }}
                        className="p-2 text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const newRevenues = [...formData.stage_specific_details.revenues, ''];
                    updateStageDetail('revenues', newRevenues);
                  }}
                  className="flex items-center gap-2 text-yellow-600 hover:text-yellow-700 text-sm"
                >
                  <Plus size={14} />
                  Add Revenue
                </button>
              </div>

              {/* Next 5 Year Projection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Next 5 Year Projection</label>
                {formData.stage_specific_details.next_5_year_projection.map((projection, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={projection}
                      onChange={(e) => {
                        const newProjections = [...formData.stage_specific_details.next_5_year_projection];
                        newProjections[index] = e.target.value;
                        updateStageDetail('next_5_year_projection', newProjections);
                      }}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder={`Projection ${index + 1}`}
                    />
                    {formData.stage_specific_details.next_5_year_projection.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newProjections = formData.stage_specific_details.next_5_year_projection.filter((_, i) => i !== index);
                          updateStageDetail('next_5_year_projection', newProjections);
                        }}
                        className="p-2 text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const newProjections = [...formData.stage_specific_details.next_5_year_projection, ''];
                    updateStageDetail('next_5_year_projection', newProjections);
                  }}
                  className="flex items-center gap-2 text-yellow-600 hover:text-yellow-700 text-sm"
                >
                  <Plus size={14} />
                  Add Projection
                </button>
              </div>

              {/* Shareholders List */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700">Shareholders List</label>
                  <button
                    type="button"
                    onClick={addShareholder}
                    className="flex items-center gap-2 bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600 transition-colors text-sm"
                  >
                    <Plus size={14} />
                    Add Shareholder
                  </button>
                </div>

                <div className="space-y-4">
                  {formData.stage_specific_details.shareholders_list.map((shareholder, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                          <input
                            type="text"
                            placeholder="Shareholder Name"
                            value={shareholder.name}
                            onChange={(e) => updateShareholder(index, 'name', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Amount Invested</label>
                          <input
                            type="text"
                            placeholder="Amount Invested"
                            value={shareholder.amount_invested}
                            onChange={(e) => updateShareholder(index, 'amount_invested', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Shares Percentage</label>
                          <input
                            type="text"
                            placeholder="Shares %"
                            value={shareholder.shares_percentage}
                            onChange={(e) => updateShareholder(index, 'shares_percentage', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                          />
                        </div>
                        
                      </div>
                      
                      {/* Shareholder Photo Upload */}
                      <div className="mb-3">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Shareholder Photo</label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-yellow-500 transition-colors">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleShareholderPhotoChange(index, e.target.files[0])}
                            className="hidden"
                            id={`shareholder-photo-${index}`}
                          />
                          <label htmlFor={`shareholder-photo-${index}`} className="cursor-pointer">
                            <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                            <span className="block text-sm text-gray-600 font-medium">
                              {shareholder.photo ? shareholder.photo.name : 'Click to upload photo'}
                            </span>
                          </label>
                        </div>
                      </div>

                      {formData.stage_specific_details.shareholders_list.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeShareholder(index)}
                          className="flex items-center justify-center gap-2 text-red-600 hover:text-red-700 text-sm"
                        >
                          <Trash2 size={14} />
                          Remove Shareholder
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 9: Contact & Social Media */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact & Social Media</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Website
                </label>
                <input
                  type="url"
                  name="company_url"
                  value={formData.company_url}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google Meet Link
                </label>
                <input
                  type="url"
                  name="google_meet"
                  value={formData.google_meet.time}
                  onChange={(e) => updateField('google_meet', { ...formData.google_meet, time: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="https://meet.google.com/..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LinkedIn Profile
                </label>
                <input
                  type="url"
                  name="linkedin_profile"
                  value={formData.linkedin_profile}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="https://linkedin.com/company/..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook Profile
                </label>
                <input
                  type="url"
                  name="facebook_profile"
                  value={formData.facebook_profile}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="https://facebook.com/..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram Profile
                </label>
                <input
                  type="url"
                  name="instagram_profile"
                  value={formData.instagram_profile}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="https://instagram.com/..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Has Company Website?
                </label>
                <select
                  name="has_company_website"
                  value={formData.has_company_website}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Creating Project...
                </div>
              ) : (
                'Create Project'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateProjectModal;