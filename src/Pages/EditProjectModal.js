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
    "Culture", "Environment", "Human Rights", "Local Businesses", "Wellness",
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
    share_value: '',
    investmentReturnDays: '',
    shareValueCurrent: '',
    shareValueAfter1Year: '',
    shareValueAfter5Year: '',
    
    // Stage Information
    stage_of_project: 'Ideation',
    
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
    marketAlternatives: [],
    marketCompetitorExists: "No",
    marketCompetitors: [],
    
    // Problems Q&A
    problems: [{ q: "", a: "" }],
    
    // Updates & Communication
    google_meet: {
      link: '',
      time: '',
      duration: '',
      host: '',
      description: '',
    },
    updates: {
      daily: { enabled: false, time: "" },
      weekly: { enabled: false, day: "", time: "" },
    },
    
    // Funding Details
    willingToGive10Percent: "No",
    crowdfunding_share: '',
    crowdfunding_share_amount: '',
    profit_within_days: '',
    fundBreakdown: [{ stageName: "Stage 1", amount: "" }],
  });
  
  const [logo, setLogo] = useState(null);
  const [banner, setBanner] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Load project data when component mounts
  useEffect(() => {
    if (project) {
      console.log('📥 Loading project data for editing:', project);
      
      // Map API response to form data structure
      setFormData({
        title: project.title || '',
        subtitle: project.subtitle || '',
        description: project.description || '',
        money_raising_for: project.money_raising_for || 'Individual',
        fund_raising_amount: project.fund_raising_amount || '',
        profit_sharing: project.profit_sharing || 'Monthly',
        share_value: project.share_value || '',
        location: project.location || 'UAE',
        bank_location: project.bank_location || 'UAE',
        stage_of_project: project.stage_of_project || 'Ideation',
        category: project.category || '',
        company_url: project.company_url || '',
        facebook_profile: project.facebook_profile || '',
        instagram_profile: project.instagram_profile || '',
        linkedin_profile: project.linkedin_profile || '',
        has_company_website: project.has_company_website || 'No',
        crowdfunding_share: project.crowdfunding_share || '',
        crowdfunding_share_amount: project.crowdfunding_share_amount || '',
        profit_within_days: project.profit_within_days || '',
        
        // Initialize arrays (you might need to parse these from the API response)
        advantages: project.advantages || ['', '', ''],
        disadvantages: project.disadvantages || ['', '', ''],
        challenges: project.challenges || [''],
        impact: project.impact || [''],
        risks: project.risks || [''],
        problems: project.problems_solving ? 
          project.problems_solving.map(p => ({ q: p.question || '', a: p.answer || '' })) : 
          [{ q: "", a: "" }],
        marketAlternatives: project.market_alternatives || [],
        marketCompetitors: project.market_competitors || [],
        fundBreakdown: project.fund_breakdown || [{ stageName: "Stage 1", amount: "" }],
        // Map Google Meet fields (supports string or object from API)
        google_meet: (() => {
          const gm = project.google_meet || project.meeting || project.meet || '';
          if (typeof gm === 'string') {
            return { link: gm, time: '', duration: '', host: '', description: '' };
          }
          return {
            link: gm?.link || '',
            time: gm?.time || gm?.scheduled_at || gm?.when || '',
            duration: gm?.duration || '',
            host: gm?.host || gm?.host_name || '',
            description: gm?.description || gm?.notes || '',
          };
        })(),
      });
    }
  }, [project]);

  // Helper functions (same as CreateProjectModal)
  const updateField = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    updateField(name, value);
  };

  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  // Nested updater for Google Meet fields
  const handleGoogleMeetChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      google_meet: {
        ...prev.google_meet,
        [field]: value,
      }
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

  const addProblem = () => {
    setFormData(prev => ({
      ...prev,
      problems: [...prev.problems, { q: "", a: "" }]
    }));
  };

  const updateProblem = (index, key, value) => {
    setFormData(prev => {
      const newProblems = [...prev.problems];
      newProblems[index] = { ...newProblems[index], [key]: value };
      return { ...prev, problems: newProblems };
    });
  };

  const removeProblem = (index) => {
    setFormData(prev => ({
      ...prev,
      problems: prev.problems.filter((_, i) => i !== index)
    }));
  };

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

  const addCompetitor = () => {
    setFormData(prev => ({
      ...prev,
      marketCompetitors: [...prev.marketCompetitors, { 
        name: "", 
        website: "", 
        features: [{ name: "", desc: "" }] 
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
      newCompetitors[competitorIndex].features.push({ name: "", desc: "" });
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

  const addFundBreakdown = () => {
    setFormData(prev => ({
      ...prev,
      fundBreakdown: [...prev.fundBreakdown, { 
        stageName: `Stage ${prev.fundBreakdown.length + 1}`, 
        amount: "" 
      }]
    }));
  };

  const updateFundBreakdown = (index, key, value) => {
    setFormData(prev => {
      const newBreakdown = [...prev.fundBreakdown];
      newBreakdown[index] = { ...newBreakdown[index], [key]: value };
      return { ...prev, fundBreakdown: newBreakdown };
    });
  };

  const handleFileChange = (field, file) => {
    if (field === 'logo') setLogo(file);
    if (field === 'banner') setBanner(file);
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
        advantages: formData.advantages.filter(item => item.trim()),
        disadvantages: formData.disadvantages.filter(item => item.trim()),
        challenges: formData.challenges.filter(item => item.trim()),
        impact: formData.impact.filter(item => item.trim()),
        risks: formData.risks.filter(item => item.trim()),
        problems: formData.problems.filter(problem => problem.q.trim() || problem.a.trim()),
        marketAlternatives: formData.marketAlternatives.filter(alt => alt.name.trim() || alt.website.trim()),
        marketCompetitors: formData.marketCompetitors.filter(comp => 
          comp.name.trim() || comp.website.trim() || 
          comp.features?.some(f => f.name.trim() || f.desc.trim())
        ),
        fundBreakdown: formData.fundBreakdown.filter(stage => stage.stageName.trim() || stage.amount.trim())
      };

      console.log('Updating project data:', projectData);

      // ✅ USE THE CORRECT ID FIELD - 'id' instead of 'project_id'
      const projectId = project.id; // This is the correct field
      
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
              {formData.problems.map((problem, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Question {index + 1}
                      </label>
                      <input
                        type="text"
                        value={problem.q}
                        onChange={(e) => updateProblem(index, 'q', e.target.value)}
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
                        value={problem.a}
                        onChange={(e) => updateProblem(index, 'a', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        placeholder="Enter answer"
                      />
                    </div>
                  </div>
                  {formData.problems.length > 1 && (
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
                      <div className="space-y-2">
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
                              value={feature.desc}
                              onChange={(e) => updateCompetitorFeature(index, featureIndex, 'desc', e.target.value)}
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

          {/* Section 7: Project Stage & Funding */}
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
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                  <option value="Equity">Equity</option>
                  <option value="Revenue">Revenue Share</option>
                  <option value="Dividends">Dividends</option>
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
                  Investment Return Days
                </label>
                <input
                  type="text"
                  name="investmentReturnDays"
                  value={formData.investmentReturnDays}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Number of days"
                />
              </div>
            </div>

            {/* Share Value Projections */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Share Value After 1 Year (AED)
                </label>
                <input
                  type="text"
                  name="shareValueAfter1Year"
                  value={formData.shareValueAfter1Year}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Projected value"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Share Value After 5 Years (AED)
                </label>
                <input
                  type="text"
                  name="shareValueAfter5Year"
                  value={formData.shareValueAfter5Year}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Projected value"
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
            <div>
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
                {formData.fundBreakdown.map((stage, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                    <input
                      type="text"
                      placeholder="Stage Name"
                      value={stage.stageName}
                      onChange={(e) => updateFundBreakdown(index, 'stageName', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                    <input
                      type="text"
                      placeholder="Amount (AED)"
                      value={stage.amount}
                      onChange={(e) => updateFundBreakdown(index, 'amount', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                    {formData.fundBreakdown.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const newBreakdown = formData.fundBreakdown.filter((_, i) => i !== index);
                          updateField('fundBreakdown', newBreakdown);
                        }}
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

              {/* Meeting: Link */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google Meet Link
                </label>
                <input
                  type="url"
                  value={formData.google_meet.link}
                  onChange={(e) => handleGoogleMeetChange('link', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="https://meet.google.com/..."
                />
              </div>

              {/* Meeting: Date/Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Scheduled Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={formData.google_meet.time ? new Date(formData.google_meet.time).toISOString().slice(0,16) : ''}
                  onChange={(e) => handleGoogleMeetChange('time', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                />
              </div>

              {/* Meeting: Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.google_meet.duration}
                  onChange={(e) => handleGoogleMeetChange('duration', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="e.g., 60"
                />
              </div>

              {/* Meeting: Host */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Host Name
                </label>
                <input
                  type="text"
                  value={formData.google_meet.host}
                  onChange={(e) => handleGoogleMeetChange('host', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Founder / Host name"
                />
              </div>

              {/* Meeting: Description */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting Description / Notes
                </label>
                <textarea
                  rows={3}
                  value={formData.google_meet.description}
                  onChange={(e) => handleGoogleMeetChange('description', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Agenda, notes, or description for investors"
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