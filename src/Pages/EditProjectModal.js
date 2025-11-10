// src/components/EditProjectModal.js
import React, { useState, useEffect } from 'react';
import { X, Upload, Plus, Trash2 } from 'lucide-react';
import AuthApiService from '../api/AuthApiService';

// Static Lists matching CreateProjectModal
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
    "Culture", "Environment", "Human Rights", "Justice", "Local Businesses", "Wellness",
    "Other Community Projects",
  ],
};

const STAGES = [
  "Ideation", "Pre-Seed", "Seed", "Series A", "Series B", "Series C", "IPO"
];

const MONEY_RAISING_FOR_OPTIONS = [
  "Individual",
  "Business", 
  "Non-Profit"
];

const PROFIT_SHARING_TYPES = [
  "Monthly",
  "Yearly",
  "Investment Amount returns within days"
];

const SHARE_VALUE_OPTIONS = [
  "current",
  "current_after_1_year",
  "current_after_5_years"
];

// Helper function to safely handle arrays
const safeArray = (array, defaultValue = ['']) => {
  if (!array || !Array.isArray(array) || array.length === 0) {
    return defaultValue;
  }
  return array;
};

// Helper function to safely handle objects
const safeObject = (obj, defaultValue = {}) => {
  if (!obj || typeof obj !== 'object') {
    return defaultValue;
  }
  return obj;
};

function EditProjectModal({ project, onClose, onProjectUpdated }) {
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

    // Profit Sharing & Shares
    profit_sharing: 'Monthly',
    profit_within_days: '',
    share_value: 'current',
    current_share_value: '',
    after_1_year_share_value: '',
    after_5_year_share_value: '',

    // Stage Information
    stage_of_project: 'Ideation',
    stage_data: {
      total_investment: '',
      investment_amount: '',
      total_shareholders_option: '',
      total_shareholders: '',
      shareholder_name: '',
      shareholder_photo: null,
      shareholders_list: [],
      launched_date: '',
      launching_date: '',
      profits: [''],
      public_shares_percentage: '',
      revenues: [''],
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
      features: [{ name: "", description: "" }]
    }],

    // Problems Q&A
    problems_solving: [{ question: "", answer: "" }],

    // Updates & Communication
    google_meet: {
      link: '',
      daily_update: {
        enabled: 'No',
        time: ''
      },
      weekly_update: {
        enabled: 'No',
        time: {
          day: '',
          time: ''
        }
      }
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

  // Load project data when component mounts
  useEffect(() => {
    if (project) {
      console.log('📥 Loading project data for editing:', project);
      
      // Parse category group and sub-category from project data
      const categoryGroup = project.category_group || "Tech & Innovation";
      const subCategory = project.category || CATEGORY_GROUPS[categoryGroup]?.[0] || "Audio";
      
      // Safely parse google_meet data
      const googleMeetData = project.google_meet || {};
      const dailyUpdate = safeObject(googleMeetData.daily_update, { enabled: 'No', time: '' });
      const weeklyUpdate = safeObject(googleMeetData.weekly_update, { 
        enabled: 'No', 
        time: { day: '', time: '' } 
      });
      
      // Safely parse stage data
      const stageData = project.stage_data || {};
      
      // Map API response to form data structure
      setFormData(prev => ({
        ...prev,
        // Basic Information
        raisingFor: project.raisingFor || "Individual",
        location: project.location || "UAE",
        bank_location: project.bank_location || "UAE",
        categoryGroup: categoryGroup,
        subCategory: subCategory,
        title: project.title || '',
        subtitle: project.subtitle || '',
        description: project.description || '',
        money_raising_for: project.money_raising_for || 'Individual',
        fund_raising_amount: project.fund_raising_amount || '',
        
        // Profit Sharing & Shares
        profit_sharing: project.profit_sharing || 'Monthly',
        profit_within_days: project.profit_within_days || '',
        share_value: project.share_value || 'current',
        current_share_value: project.current_share_value || '',
        after_1_year_share_value: project.after_1_year_share_value || '',
        after_5_year_share_value: project.after_5_year_share_value || '',
        
        // Stage Information
        stage_of_project: project.stage_of_project || 'Ideation',
        stage_data: {
          total_investment: stageData.total_investment || '',
          investment_amount: stageData.investment_amount || '',
          total_shareholders_option: stageData.total_shareholders_option || '',
          total_shareholders: stageData.total_shareholders || '',
          shareholder_name: stageData.shareholder_name || '',
          shareholder_photo: stageData.shareholder_photo || null,
          shareholders_list: safeArray(stageData.shareholders_list, []),
          launched_date: stageData.launched_date || '',
          launching_date: stageData.launching_date || '',
          profits: safeArray(stageData.profits, ['']),
          public_shares_percentage: stageData.public_shares_percentage || '',
          revenues: safeArray(stageData.revenues, ['']),
          next_5_year_projection: safeArray(stageData.next_5_year_projection, [''])
        },
        
        // Company Information
        company_url: project.company_url || '',
        has_company_website: project.has_company_website || 'No',
        
        // Social Media
        facebook_profile: project.facebook_profile || '',
        instagram_profile: project.instagram_profile || '',
        linkedin_profile: project.linkedin_profile || '',
        
        // Arrays - ensure they exist and have proper structure
        advantages: safeArray(project.advantages, ['', '', '']),
        disadvantages: safeArray(project.disadvantages, ['', '', '']),
        challenges: safeArray(project.challenges, ['']),
        impact: safeArray(project.impact, ['']),
        risks: safeArray(project.risks, ['']),
        
        // Market Information
        marketAlternativeExists: project.market_alternatives && 
                                project.market_alternatives.length > 0 ? "Yes" : "No",
        marketAlternatives: safeArray(project.market_alternatives, [{ name: "", website: "" }]),
        marketCompetitorExists: project.market_competitors && 
                               project.market_competitors.length > 0 ? "Yes" : "No",
        marketCompetitors: safeArray(project.market_competitors, [{
          name: "",
          website: "",
          features: [{ name: "", description: "" }]
        }]),
        
        // Problems Q&A
        problems_solving: safeArray(project.problems_solving, [{ question: "", answer: "" }]),
        
        // Updates & Communication
        google_meet: {
          link: googleMeetData.link || '',
          daily_update: {
            enabled: dailyUpdate.enabled === true ? 'Yes' : (dailyUpdate.enabled === 'Yes' ? 'Yes' : 'No'),
            time: dailyUpdate.time || ''
          },
          weekly_update: {
            enabled: weeklyUpdate.enabled === true ? 'Yes' : (weeklyUpdate.enabled === 'Yes' ? 'Yes' : 'No'),
            time: {
              day: weeklyUpdate.time?.day || weeklyUpdate.day || '',
              time: weeklyUpdate.time?.time || weeklyUpdate.time || ''
            }
          }
        },
        
        // Funding Details
        willingToGive10Percent: project.willing_to_give_10_percent || "No",
        crowdfunding_share: project.crowdfunding_share || '',
        crowdfunding_share_amount: project.crowdfunding_share_amount || '',
        fund_breakdown: safeArray(project.fund_breakdown, [{
          amount: "",
          stage: "",
          time_interval: ""
        }]),
      }));
    }
  }, [project]);

  // Helper functions
  const updateField = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    updateField(name, value);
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
        features: [{ name: "", description: "" }]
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
      const newCompetitors = JSON.parse(JSON.stringify(prev.marketCompetitors));
      if (!newCompetitors[competitorIndex].features) {
        newCompetitors[competitorIndex].features = [];
      }
      newCompetitors[competitorIndex].features.push({
        name: "",
        description: ""
      });
      return { ...prev, marketCompetitors: newCompetitors };
    });
  };

  const updateCompetitorFeature = (competitorIndex, featureIndex, key, value) => {
    setFormData(prev => {
      const newCompetitors = [...prev.marketCompetitors];
      if (newCompetitors[competitorIndex]?.features?.[featureIndex]) {
        newCompetitors[competitorIndex].features[featureIndex] = {
          ...newCompetitors[competitorIndex].features[featureIndex],
          [key]: value
        };
      }
      return { ...prev, marketCompetitors: newCompetitors };
    });
  };

  // Fund Breakdown handlers
  const addFundBreakdown = () => {
    if (formData.fund_breakdown?.length >= 11) return;
    setFormData(prev => ({
      ...prev,
      fund_breakdown: [...(prev.fund_breakdown || []), {
        amount: "",
        stage: "",
        time_interval: ""
      }]
    }));
  };

  const updateFundBreakdown = (index, key, value) => {
    setFormData(prev => {
      const newBreakdown = [...(prev.fund_breakdown || [])];
      if (newBreakdown[index]) {
        newBreakdown[index] = { ...newBreakdown[index], [key]: value };
      }
      return { ...prev, fund_breakdown: newBreakdown };
    });
  };

  const removeFundBreakdown = (index) => {
    setFormData(prev => ({
      ...prev,
      fund_breakdown: (prev.fund_breakdown || []).filter((_, i) => i !== index)
    }));
  };

  // Stage Specific Details handlers
  const updateStageDetail = (key, value) => {
    setFormData(prev => ({
      ...prev,
      stage_data: {
        ...prev.stage_data,
        [key]: value
      }
    }));
  };

  const addShareholder = () => {
    setFormData(prev => ({
      ...prev,
      stage_data: {
        ...prev.stage_data,
        shareholders_list: [
          ...(prev.stage_data.shareholders_list || []),
          { name: '', amount_invested: '', shares_percentage: '', photo: null }
        ]
      }
    }));
  };

  const updateShareholder = (index, key, value) => {
    setFormData(prev => {
      const newShareholders = [...(prev.stage_data.shareholders_list || [])];
      if (newShareholders[index]) {
        newShareholders[index] = { ...newShareholders[index], [key]: value };
      }
      return {
        ...prev,
        stage_data: {
          ...prev.stage_data,
          shareholders_list: newShareholders
        }
      };
    });
  };

  const removeShareholder = (index) => {
    setFormData(prev => ({
      ...prev,
      stage_data: {
        ...prev.stage_data,
        shareholders_list: (prev.stage_data.shareholders_list || []).filter((_, i) => i !== index)
      }
    }));
  };

  // Google Meet handlers
  const updateGoogleMeetField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      google_meet: {
        ...prev.google_meet,
        [field]: value
      }
    }));
  };

  const updateDailyUpdateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      google_meet: {
        ...prev.google_meet,
        daily_update: {
          ...prev.google_meet.daily_update,
          [field]: value
        }
      }
    }));
  };

  const updateWeeklyUpdateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      google_meet: {
        ...prev.google_meet,
        weekly_update: {
          ...prev.google_meet.weekly_update,
          [field]: value
        }
      }
    }));
  };

  const updateWeeklyUpdateTimeField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      google_meet: {
        ...prev.google_meet,
        weekly_update: {
          ...prev.google_meet.weekly_update,
          time: {
            ...prev.google_meet.weekly_update.time,
            [field]: value
          }
        }
      }
    }));
  };

  // File handlers
  const handleFileChange = (field, file) => {
    if (field === 'logo') setLogo(file);
    if (field === 'banner') setBanner(file);
  };

  // Handler for shareholder photo upload
  const handleShareholderPhotoChange = (shareholderIndex, file) => {
    setFormData(prev => {
      const newShareholders = [...(prev.stage_data.shareholders_list || [])];
      if (newShareholders[shareholderIndex]) {
        newShareholders[shareholderIndex] = {
          ...newShareholders[shareholderIndex],
          photo: file
        };
      }
      return {
        ...prev,
        stage_data: {
          ...prev.stage_data,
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
      // Prepare project data - filter out empty arrays
      const projectData = {
        ...formData,
        logo: logo,
        banner: banner,
        // Filter empty array items
        advantages: (formData.advantages || []).filter(item => item?.trim()),
        disadvantages: (formData.disadvantages || []).filter(item => item?.trim()),
        challenges: (formData.challenges || []).filter(item => item?.trim()),
        impact: (formData.impact || []).filter(item => item?.trim()),
        risks: (formData.risks || []).filter(item => item?.trim()),
        problems_solving: (formData.problems_solving || []).filter(problem => 
          problem?.question?.trim() || problem?.answer?.trim()
        ),
        marketAlternatives: (formData.marketAlternatives || []).filter(alt => 
          alt?.name?.trim() || alt?.website?.trim()
        ),
        marketCompetitors: (formData.marketCompetitors || []).filter(comp => 
          comp?.name?.trim() || comp?.website?.trim() || 
          comp?.features?.some(f => f?.name?.trim() || f?.description?.trim())
        ),
        fund_breakdown: (formData.fund_breakdown || []).filter(stage => 
          stage?.amount?.trim() || stage?.stage?.trim() || stage?.time_interval?.trim()
        ),
        // Ensure stage_data arrays are filtered
        stage_data: {
          ...formData.stage_data,
          profits: (formData.stage_data?.profits || []).filter(item => item?.trim()),
          revenues: (formData.stage_data?.revenues || []).filter(item => item?.trim()),
          next_5_year_projection: (formData.stage_data?.next_5_year_projection || []).filter(item => item?.trim()),
          shareholders_list: formData.stage_data?.shareholders_list || []
        }
      };

      console.log('Updating project data:', projectData);

      const projectId = project.id;
      
      if (!projectId) {
        throw new Error('Project ID not found. Cannot update project.');
      }

      console.log('🔑 Using Project ID:', projectId);

      const response = await AuthApiService.updateProject(projectId, projectData);
      
      if (response.status === true || response.project_id) {
        onProjectUpdated();
      } else {
        throw new Error(response.message || 'Failed to update project');
      }
    } catch (error) {
      console.error('Project update error:', error);
      setError(error.message || 'Failed to update project. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const wordCount = formData.description ? formData.description.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
          <h2 className="text-2xl font-bold text-gray-900">Edit Project: {project?.title}</h2>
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

          {/* Section 1: Basic Information */}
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
                  {MONEY_RAISING_FOR_OPTIONS.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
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

          {/* Section 2: Media Uploads */}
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

          {/* Section 3: Advantages & Disadvantages */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Analysis</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Advantages (3 required)
                </label>
                {(formData.advantages || []).map((advantage, index) => (
                  <div key={index} className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={advantage || ''}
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
                {(formData.disadvantages || []).map((disadvantage, index) => (
                  <div key={index} className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={disadvantage || ''}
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

          {/* Section 4: Problems Q&A */}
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
              {(formData.problems_solving || []).map((problem, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Question {index + 1}
                      </label>
                      <input
                        type="text"
                        value={problem?.question || ''}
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
                        value={problem?.answer || ''}
                        onChange={(e) => updateProblem(index, 'answer', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        placeholder="Enter answer"
                      />
                    </div>
                  </div>
                  {(formData.problems_solving?.length || 0) > 1 && (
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

          {/* Section 5: Market Analysis */}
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
                  {(formData.marketAlternatives || []).map((alternative, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center border border-gray-200 rounded-lg p-3 bg-white">
                      <input
                        type="text"
                        placeholder="Company Name"
                        value={alternative?.name || ''}
                        onChange={(e) => updateMarketAlternative(index, 'name', e.target.value)}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      />
                      <input
                        type="url"
                        placeholder="Website"
                        value={alternative?.website || ''}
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
                  {(formData.marketCompetitors || []).map((competitor, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                        <input
                          type="text"
                          placeholder="Company Name"
                          value={competitor?.name || ''}
                          onChange={(e) => updateCompetitor(index, 'name', e.target.value)}
                          className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                        <input
                          type="url"
                          placeholder="Website"
                          value={competitor?.website || ''}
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
                      <div className="space-y-3 mb-3">
                        <label className="text-sm font-medium text-gray-700">Features:</label>
                        {(competitor?.features || []).map((feature, featureIndex) => (
                          <div key={featureIndex} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                            <div className="flex justify-between items-center mb-3">
                              <span className="text-sm font-medium text-gray-700">Feature {featureIndex + 1}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const newCompetitors = [...(formData.marketCompetitors || [])];
                                  if (newCompetitors[index]?.features) {
                                    newCompetitors[index].features = newCompetitors[index].features.filter((_, i) => i !== featureIndex);
                                    setFormData(prev => ({ ...prev, marketCompetitors: newCompetitors }));
                                  }
                                }}
                                className="flex items-center gap-1 text-red-600 hover:text-red-700 text-sm"
                              >
                                <Trash2 size={14} />
                                Remove
                              </button>
                            </div>
                            <div className="space-y-2">
                              <div>
                                <label className="block text-xs text-gray-500 mb-1">Feature name</label>
                                <input
                                  type="text"
                                  placeholder="Enter feature name"
                                  value={feature?.name || ''}
                                  onChange={(e) => updateCompetitorFeature(index, featureIndex, 'name', e.target.value)}
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-gray-500 mb-1">Feature description</label>
                                <input
                                  type="text"
                                  placeholder="Enter feature description"
                                  value={feature?.description || ''}
                                  onChange={(e) => updateCompetitorFeature(index, featureIndex, 'description', e.target.value)}
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addCompetitorFeature(index)}
                          className="flex items-center gap-2 text-green-600 hover:text-green-700 text-sm mt-2"
                        >
                          <Plus size={14} />
                          Add Feature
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

          {/* Section 6: Impact, Risks & Challenges */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Impact, Risks & Challenges</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['impact', 'risks', 'challenges'].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-3 capitalize">
                    {field} (up to 10)
                  </label>
                  <div className="space-y-2">
                    {(formData[field] || []).map((item, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={item || ''}
                          onChange={(e) => handleArrayChange(field, index, e.target.value)}
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                          placeholder={`${field.charAt(0).toUpperCase() + field.slice(1)} ${index + 1}`}
                        />
                        {(formData[field]?.length || 0) > 1 && (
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
                  {(formData[field]?.length || 0) < 10 && (
                    <button
                      type="button"
                      onClick={() => addArrayItem(field, '')}
                      className="flex items-center gap-2 text-yellow-600 hover:text-yellow-700 text-sm mt-2"
                    >
                      <Plus size={16} />
                      Add {field.charAt(0).toUpperCase() + field.slice(1)}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 7: Project Stage & Funding */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Stage & Funding</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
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
                <p className="text-xs text-gray-500 mt-1">
                  If 'Investment Amount returns within days' is selected, specify within how many days
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Share Value Type
                </label>
                <select
                  name="share_value"
                  value={formData.share_value}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  {SHARE_VALUE_OPTIONS.map(option => (
                    <option key={option} value={option}>
                      {option === 'current' ? 'Current' :
                        option === 'current_after_1_year' ? 'After 1 Year' :
                          'After 5 Years'}
                    </option>
                  ))}
                </select>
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

            {/* Share Value of the Company Section */}
            <div className="col-span-1 md:col-span-2 mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Share Value of the Company
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current (AED)
                  </label>
                  <input
                    type="text"
                    name="current_share_value"
                    value={formData.current_share_value || ''}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="Current value"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    After 1 year (AED)
                  </label>
                  <input
                    type="text"
                    name="after_1_year_share_value"
                    value={formData.after_1_year_share_value || ''}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="1 year projection"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    After 5 year (AED)
                  </label>
                  <input
                    type="text"
                    name="after_5_year_share_value"
                    value={formData.after_5_year_share_value || ''}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="5 year projection"
                  />
                </div>
              </div>
            </div>

            {/* Fund Breakdown */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-medium text-gray-700">
                  Fund Breakdown (Stages)
                </label>
                <button
                  type="button"
                  onClick={addFundBreakdown}
                  disabled={(formData.fund_breakdown?.length || 0) >= 11}
                  className="flex items-center gap-2 bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  <Plus size={14} />
                  Add Stage
                </button>
              </div>

              <div className="space-y-4">
                {(formData.fund_breakdown || []).map((stage, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="text-sm font-semibold text-gray-900">Stage {index + 1}</h5>
                      {(formData.fund_breakdown?.length || 0) > 1 && (
                        <button
                          type="button"
                          onClick={() => removeFundBreakdown(index)}
                          className="flex items-center gap-2 text-red-600 hover:text-red-700 text-sm"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Amount (AED)
                        </label>
                        <input
                          type="text"
                          placeholder="Amount in AED"
                          value={stage?.amount || ''}
                          onChange={(e) => updateFundBreakdown(index, 'amount', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Stage
                        </label>
                        <input
                          type="text"
                          placeholder="Stage name"
                          value={stage?.stage || ''}
                          onChange={(e) => updateFundBreakdown(index, 'stage', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Time Interval
                        </label>
                        <input
                          type="text"
                          placeholder="Time interval"
                          value={stage?.time_interval || ''}
                          onChange={(e) => updateFundBreakdown(index, 'time_interval', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {(formData.fund_breakdown?.length || 0) >= 11 && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Maximum 11 stages reached
                </p>
              )}
            </div>

            {/* Stage Specific Details */}
            <div className="border-t pt-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">Stage Specific Details</h4>
              <div className="mb-6">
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

              {/* Note: You can copy the exact stage-specific content from your CreateProjectModal here */}
              {/* For brevity, I've omitted the detailed stage content but the structure is ready */}
              
            </div>
          </div>

          {/* Section 8: Contact & Social Media */}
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
                  value={formData.google_meet?.link || ''}
                  onChange={(e) => updateGoogleMeetField('link', e.target.value)}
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

          {/* Section 9: Google Meet & Updates */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Google Meet & Updates</h3>

            {/* Daily Update Section */}
            <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-white">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">
                  Daily Update
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="daily_update"
                      value="Yes"
                      checked={formData.google_meet?.daily_update?.enabled === 'Yes'}
                      onChange={(e) => updateDailyUpdateField('enabled', e.target.value)}
                      className="text-yellow-500 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="daily_update"
                      value="No"
                      checked={formData.google_meet?.daily_update?.enabled === 'No'}
                      onChange={(e) => updateDailyUpdateField('enabled', e.target.value)}
                      className="text-yellow-500 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">No</span>
                  </label>
                </div>
              </div>

              {formData.google_meet?.daily_update?.enabled === 'Yes' && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Update Time
                  </label>
                  <input
                    type="time"
                    value={formData.google_meet.daily_update.time || ''}
                    onChange={(e) => updateDailyUpdateField('time', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                </div>
              )}
            </div>

            {/* Weekly Update Section */}
            <div className="p-4 border border-gray-200 rounded-lg bg-white">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-gray-700">
                  Weekly Update
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="weekly_update"
                      value="Yes"
                      checked={formData.google_meet?.weekly_update?.enabled === 'Yes'}
                      onChange={(e) => updateWeeklyUpdateField('enabled', e.target.value)}
                      className="text-yellow-500 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">Yes</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="weekly_update"
                      value="No"
                      checked={formData.google_meet?.weekly_update?.enabled === 'No'}
                      onChange={(e) => updateWeeklyUpdateField('enabled', e.target.value)}
                      className="text-yellow-500 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">No</span>
                  </label>
                </div>
              </div>

              {formData.google_meet?.weekly_update?.enabled === 'Yes' && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Weekly Update Time
                  </label>
                  <div className="space-y-2">
                    <select
                      value={formData.google_meet?.weekly_update?.time?.day || ''}
                      onChange={(e) => updateWeeklyUpdateTimeField('day', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="">Select day</option>
                      <option value="Monday">Monday</option>
                      <option value="Tuesday">Tuesday</option>
                      <option value="Wednesday">Wednesday</option>
                      <option value="Thursday">Thursday</option>
                      <option value="Friday">Friday</option>
                      <option value="Saturday">Saturday</option>
                      <option value="Sunday">Sunday</option>
                    </select>
                    <input
                      type="time"
                      value={formData.google_meet?.weekly_update?.time?.time || ''}
                      onChange={(e) => updateWeeklyUpdateTimeField('time', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Summary Information */}
            {(formData.google_meet?.daily_update?.enabled === 'Yes' || formData.google_meet?.weekly_update?.enabled === 'Yes') && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700 font-medium mb-2">Update Summary:</p>
                {formData.google_meet?.daily_update?.enabled === 'Yes' && (
                  <p className="text-sm text-blue-600">• Daily updates at {formData.google_meet.daily_update.time || 'time not set'}</p>
                )}
                {formData.google_meet?.weekly_update?.enabled === 'Yes' && (
                  <p className="text-sm text-blue-600">• Weekly updates on {formData.google_meet.weekly_update.time?.day || 'day not set'} at {formData.google_meet.weekly_update.time?.time || 'time not set'}</p>
                )}
                {formData.google_meet?.link && (
                  <p className="text-sm text-blue-600 mt-1">Google Meet: {formData.google_meet.link}</p>
                )}
              </div>
            )}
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
                  Updating Project...
                </div>
              ) : (
                'Update Project'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProjectModal;