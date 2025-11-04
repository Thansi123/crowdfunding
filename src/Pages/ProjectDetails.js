import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Calendar,
  Users,
  Target,
  TrendingUp,
  AlertTriangle,
  Globe,
  DollarSign,
  MapPin,
  X,
  Phone,
  CheckCircle,
  Award,
  Building2,
  Lightbulb,
  Shield,
  BarChart3,
} from "lucide-react";
import axios from "axios";
import AuthApiService from "../api/AuthApiService";

// Investment Confirmation Modal Component
function InvestmentModal({
  isOpen,
  onClose,
  project,
  amount,
  profitShare,
  monthlyProfit,
}) {
  const [mobileNumber, setMobileNumber] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!mobileNumber || mobileNumber.length < 10) {
      alert("Please enter a valid mobile number (at least 10 digits)");
      return;
    }

    setIsLoading(true);

    try {
      console.log("Investment data:", {
        mobileNumber: mobileNumber,
        investmentAmount: parseInt(amount),
        profitShare: parseFloat(profitShare),
        projectName: project.title,
        timestamp: new Date().toISOString(),
      });

      await new Promise((resolve) => setTimeout(resolve, 1500));

      setIsLoading(false);
      setIsSubmitted(true);

      console.log("Investment saved successfully!");

      setTimeout(() => {
        onClose();
        setIsSubmitted(false);
        setMobileNumber("");
      }, 3000);
    } catch (error) {
      setIsLoading(false);
      alert("Error saving investment: " + error.message);
      console.error("Investment error:", error);
    }
  };

  const handleClose = () => {
    setMobileNumber("");
    setIsSubmitted(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            {isSubmitted ? (
              <CheckCircle className="text-green-600" />
            ) : (
              <DollarSign className="text-yellow-600" />
            )}
            {isSubmitted ? "Investment Saved!" : "Confirm Investment"}
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {!isSubmitted ? (
            <>
              <div className="mb-6 text-center">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <p className="text-2xl font-bold text-yellow-600">
                    {parseInt(amount).toLocaleString()} AED
                  </p>
                  <p className="text-gray-600 text-sm">Investment Amount</p>
                </div>
                {monthlyProfit > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                    <p className="text-lg font-bold text-green-600">
                      {monthlyProfit.toFixed(1)} AED
                    </p>
                    <p className="text-gray-600 text-sm">
                      Estimated Monthly Profit
                    </p>
                  </div>
                )}
                <p className="text-gray-700">
                  You'll receive{" "}
                  <span className="text-yellow-600 font-semibold">
                    {profitShare}%
                  </span>{" "}
                  profit share in {project.title}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2 font-medium flex items-center gap-2">
                    <Phone size={16} />
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    placeholder="Enter your mobile number"
                    value={mobileNumber}
                    onChange={(e) =>
                      setMobileNumber(e.target.value.replace(/\D/g, ""))
                    }
                    className="w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    required
                  />
                  <p className="text-gray-500 text-xs mt-1">
                    We'll save your investment details
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !mobileNumber}
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold py-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                  {isLoading ? "Saving Investment..." : "Confirm Investment"}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center space-y-4">
              <CheckCircle size={64} className="text-green-600 mx-auto mb-4" />

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <p className="text-green-700 font-semibold">
                  Investment Saved Successfully!
                </p>
                <p className="text-gray-600 text-sm mt-1">
                  Details saved for{" "}
                  <span className="font-mono">+{mobileNumber}</span>
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-gray-700 mb-2 font-medium">
                  Your Investment Details:
                </p>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    Amount:{" "}
                    <span className="text-yellow-600 font-semibold">
                      {parseInt(amount).toLocaleString()} AED
                    </span>
                  </p>
                  <p>
                    Profit Share:{" "}
                    <span className="text-yellow-600 font-semibold">
                      {profitShare}%
                    </span>
                  </p>
                  {monthlyProfit > 0 && (
                    <p>
                      Monthly Profit:{" "}
                      <span className="text-green-600 font-semibold">
                        {monthlyProfit.toFixed(1)} AED
                      </span>
                    </p>
                  )}
                  <p>
                    Project:{" "}
                    <span className="text-yellow-600  font-semibold">
                      {project.title}
                    </span>
                  </p>
                </div>
              </div>

              <div className="text-left bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="text-gray-700 text-sm font-medium">
                  <strong>Next Steps:</strong>
                </p>
                <ul className="text-gray-600 text-xs mt-1 space-y-1">
                  <li>• Your investment has been recorded</li>
                  <li>• We'll contact you for further details</li>
                  <li>• Check your email for confirmation</li>
                </ul>
              </div>

              <button
                onClick={handleClose}
                className="w-full bg-gray-200 text-gray-700 font-bold py-3 rounded-lg hover:bg-gray-300 transition-all mt-4"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProjectDetails() {
  const { id } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [projectStatus, setProjectStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        const response = await axios.get(`/projects/${id}`);
        console.log("savad current project detia",response)
        setProject(response.data.project);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching project:", error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchProjectDetails();
  }, [id]);

  useEffect(() => {
    const fetchProjectStatus = async () => {
      if (!id) return;

      try {
        setStatusLoading(true);
        const statusData = await AuthApiService.getProjectStatus(id);
        console.log("Project Status from API:", statusData);
        setProjectStatus(statusData);
      } catch (error) {
        console.error("Error fetching project status:", error);
        setProjectStatus({
          status: false,
          total_amount_raised: 0,
          total_amount_raising: project?.fund_raising_amount || "0",
        });
      } finally {
        setStatusLoading(false);
      }
    };

    if (project) {
      fetchProjectStatus();
    }
  }, [id, project]);

  const [amount, setAmount] = useState("");
  const [downloads, setDownloads] = useState("");
  const [saved, setSaved] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    advantages: true,
    disadvantages: false,
    impacts: false,
    risks: false,
    challenges: false,
    problems: false,
    market: false,
  });
  const [showInvestmentModal, setShowInvestmentModal] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-700 text-xl">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2 text-gray-800">
            Error Loading Project
          </h2>
          <p className="text-gray-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-yellow-600 text-white px-6 py-2 rounded-lg hover:bg-yellow-700 shadow-md"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl text-gray-800">Project not found.</p>
          <button
            onClick={() => window.history.back()}
            className="mt-4 bg-yellow-600 text-white px-6 py-2 rounded-lg hover:bg-yellow-700 shadow-md"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Calculate total raised from API status data
  const totalRaised = projectStatus
    ? parseFloat(projectStatus.total_amount_raised) || 0
    : (project.investors?.reduce((sum, investor) => {
        return sum + (parseFloat(investor.investment_amount) || 0);
      }, 0) || 0);

  const goal = projectStatus
    ? parseFloat(projectStatus.total_amount_raising)
    : parseFloat(project.fund_raising_amount) || 0;

  const percent = goal > 0 ? Math.min((totalRaised / goal) * 100, 100) : 0;

  const numericAmount = amount ? parseFloat(amount) : 0;
  const investPercent =
    numericAmount > 0 && goal > 0
      ? ((numericAmount / goal) * 100).toFixed(2)
      : 0;
  const profitShare = investPercent;

  const handleDownloadsChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^\d+$/.test(value)) {
      setDownloads(value);
    }
  };

  const numericDownloads = downloads ? parseFloat(downloads) : 0;

  const calculateMonthlyProfit = () => {
    if (numericAmount <= 0 || numericDownloads <= 0 || profitShare <= 0) {
      return 0;
    }

    const profitAfterRemoval = numericDownloads * 0.7;
    const eternalSharesFee = profitAfterRemoval * 0.1;
    const investorPool = eternalSharesFee * 0.9;
    const investorShare = investorPool * (profitShare / 100);

    return investorShare;
  }
  const monthlyProfit = calculateMonthlyProfit();

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^\d+$/.test(value)) {
      setAmount(value);
    }
  };

  const handleInvestmentSubmit = async (e) => {
    e.preventDefault();

    try {
      const projectId = id;

      const response = await AuthApiService.addProjectToInvestorDashboard(
        projectId
      );

      if (response.status) {
        navigate("/dashboard");
      } else {
        alert("Project not added successfully");
      }
    } catch (error) {
      console.error("❌ Add project error:", error);
      alert(error.message || "Something went wrong while adding the project.");
    }
  };

  // Get banner and logo URLs
  const bannerUrl = project.banner_path ? `/api/${project.banner_path}` : "";
  const logoUrl = project.logo_path ? `/api/${project.logo_path}` : "";

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-yellow-50 mt-10">
      <InvestmentModal
        isOpen={showInvestmentModal}
        onClose={() => setShowInvestmentModal(false)}
        project={project}
        amount={amount}
        profitShare={profitShare}
        monthlyProfit={monthlyProfit}
      />

      {/* Banner Section */}
      <div className="relative h-[480px] md:h-[580px] w-full overflow-hidden">
        {bannerUrl && (
          <img
            src={
              bannerUrl
                ? `${process.env.REACT_APP_BACKEND_URL}/${bannerUrl.replace(
                    /^\/+/,
                    ""
                  )}`
                : "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1920&h=500&fit=crop"
            }
            onError={(e) =>
              (e.target.src =
                "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1920&h=500&fit=crop")
            }
            alt={project.title}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-yellow-50/70">
          <div className="container mx-auto px-4 md:px-6 h-full flex items-center">
            <div className="w-full max-w-7xl mx-auto">
              {/* Logo and Title Section */}
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 mb-8">
                {logoUrl && (
                  <div className="flex-shrink-0">
                    <div className="bg-white rounded-2xl shadow-2xl border-4 border-yellow-400 p-2">
                      <img
                        src={
                          logoUrl
                            ? `${
                                process.env.REACT_APP_BACKEND_URL
                              }/${logoUrl.replace(/^\/+/, "")}`
                            : `https://ui-avatars.com/api/?name=${project.title}&size=128&background=F59E0B&color=fff&bold=true`
                        }
                        onError={(e) =>
                          (e.target.src = `https://ui-avatars.com/api/?name=${project.title}&size=128&background=F59E0B&color=fff&bold=true`)
                        }
                        alt={`${project.title} logo`}
                        className="w-12 h-12 sm:w-16 sm:w-16  md:w-32 md:h-32 object-cover rounded-xl"
                      />
                    </div>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3 tracking-tight leading-tight">
                    {project.title || "Project Title"}
                  </h1>
                  {project.subtitle && (
                    <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-yellow-600 mb-6 leading-relaxed">
                      {project.subtitle}
                    </h2>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="max-w-5xl mb-8">
                <p className="text-base md:text-lg lg:text-xl text-gray-700 leading-relaxed md:leading-loose line-clamp-4">
                  {project.description || "No description available."}
                </p>
              </div>

              {/* Feature Badges */}
              <div className="flex flex-wrap gap-3 md:gap-4">
                {project.location && (
                  <div className="flex items-center bg-white/90 backdrop-blur-sm rounded-full px-5 py-3 border border-gray-300 shadow-md hover:shadow-lg transition-shadow">
                    <MapPin
                      size={18}
                      className="mr-2 text-yellow-600 flex-shrink-0"
                    />
                    <span className="text-base font-semibold text-gray-800">
                      {project.location}
                    </span>
                  </div>
                )}
                {project.category && (
                  <div className="flex items-center bg-white/90 backdrop-blur-sm rounded-full px-5 py-3 border border-gray-300 shadow-md hover:shadow-lg transition-shadow">
                    <Target
                      size={18}
                      className="mr-2 text-yellow-600 flex-shrink-0"
                    />
                    <span className="text-base font-semibold text-gray-800">
                      {project.category}
                    </span>
                  </div>
                )}
                {project.stage_of_project && (
                  <div className="flex items-center bg-yellow-100/90 backdrop-blur-sm rounded-full px-5 py-3 border border-yellow-400 shadow-md hover:shadow-lg transition-shadow">
                    <TrendingUp
                      size={18}
                      className="mr-2 text-yellow-700 flex-shrink-0"
                    />
                    <span className="text-base font-semibold text-yellow-800">
                      {project.stage_of_project}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 md:py-12 max-w-7xl">
        {/* Progress Bar */}
        <div className="bg-white rounded-2xl p-6 md:p-8 mb-8 md:mb-12 shadow-xl border border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
            <span className="text-lg md:text-xl font-bold text-gray-800">
              Funding Progress
            </span>
            <span className="text-yellow-600 font-bold text-xl">
              {statusLoading ? "Loading..." : `${percent.toFixed(1)}% Funded`}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 md:h-5 mb-3">
            <div
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-4 md:h-5 rounded-full transition-all duration-500 shadow-inner"
              style={{ width: `${percent}%` }}
            ></div>
          </div>
          <div className="flex flex-col sm:flex-row justify-between mt-3 text-base text-gray-600 gap-2">
            <span className="font-medium">
              Raised:{" "}
              {statusLoading ? "..." : `${totalRaised.toLocaleString()} AED`}
            </span>
            <span className="font-medium">Goal: {goal.toLocaleString()} AED</span>
          </div>

          {/* Show API status indicator */}
          {projectStatus?.status === true && (
            <div className="mt-3 text-sm text-green-600 flex items-center gap-2">
              <CheckCircle size={16} />
              <span className="font-medium">Real-time funding data</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8 md:space-y-12">
            {/* Project Overview */}
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl border border-gray-200">
              <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3 text-gray-800">
                <Target className="text-yellow-600" size={28} />
                Project Overview
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {project.category && (
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                    <p className="text-yellow-600 text-sm font-semibold uppercase tracking-wide mb-1">
                      Category
                    </p>
                    <p className="font-bold text-gray-800 text-lg">
                      {project.category}
                    </p>
                  </div>
                )}
                {project.stage_of_project && (
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                    <p className="text-yellow-600 text-sm font-semibold uppercase tracking-wide mb-1">
                      Stage
                    </p>
                    <p className="font-bold text-gray-800 text-lg">
                      {project.stage_of_project}
                    </p>
                  </div>
                )}
                {project.profit_sharing && (
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                    <p className="text-yellow-600 text-sm font-semibold uppercase tracking-wide mb-1">
                      Profit Model
                    </p>
                    <p className="font-bold text-gray-800 text-lg">
                      {project.profit_sharing}
                    </p>
                  </div>
                )}
              </div>

              {/* Detailed Description */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
                  <BarChart3 className="text-blue-600" />
                  Detailed Description
                </h3>
                <p className="text-gray-700 leading-relaxed text-base md:text-lg">
                  {project.description || "No detailed description available."}
                </p>
              </div>

              {/* Problems Solving */}
              {project.problems_solving && project.problems_solving.length > 0 && (
                <div className="mb-8">
                  <div
                    className="flex justify-between items-center cursor-pointer p-4 bg-orange-50 rounded-xl border border-orange-200 hover:bg-orange-100 transition-colors"
                    onClick={() => toggleSection("problems")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-3 text-gray-800">
                      <Lightbulb className="text-orange-600" />
                      Problems We Solve
                    </h3>
                    {expandedSections.problems ? (
                      <ChevronUp className="text-orange-600" />
                    ) : (
                      <ChevronDown className="text-orange-600" />
                    )}
                  </div>
                  {expandedSections.problems && (
                    <div className="mt-6 space-y-4">
                      {project.problems_solving.map((problem, index) => (
                        <div
                          key={index}
                          className="bg-orange-50 p-5 rounded-xl border border-orange-200 hover:shadow-md transition-shadow"
                        >
                          <p className="font-bold text-gray-800 text-lg mb-3">
                            {problem.question || "Problem Statement"}
                          </p>
                          <p className="text-gray-700 leading-relaxed">
                            {problem.answer || "Solution details not provided."}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Advantages */}
              {project.advantages && project.advantages.length > 0 && (
                <div className="mb-8">
                  <div
                    className="flex justify-between items-center cursor-pointer p-4 bg-green-50 rounded-xl border border-green-200 hover:bg-green-100 transition-colors"
                    onClick={() => toggleSection("advantages")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-3 text-gray-800">
                      <TrendingUp className="text-green-600" />
                      Advantages ({project.advantages.length})
                    </h3>
                    {expandedSections.advantages ? (
                      <ChevronUp className="text-green-600" />
                    ) : (
                      <ChevronDown className="text-green-600" />
                    )}
                  </div>
                  {expandedSections.advantages && (
                    <ul className="mt-6 space-y-3 pl-6">
                      {project.advantages.map((advantage, index) => (
                        <li key={index} className="text-gray-700 list-disc text-base leading-relaxed marker:text-green-500">
                          {advantage || "Advantage not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Disadvantages */}
              {project.disadvantages && project.disadvantages.length > 0 && (
                <div className="mb-8">
                  <div
                    className="flex justify-between items-center cursor-pointer p-4 bg-red-50 rounded-xl border border-red-200 hover:bg-red-100 transition-colors"
                    onClick={() => toggleSection("disadvantages")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-3 text-gray-800">
                      <AlertTriangle className="text-red-600" />
                      Disadvantages ({project.disadvantages.length})
                    </h3>
                    {expandedSections.disadvantages ? (
                      <ChevronUp className="text-red-600" />
                    ) : (
                      <ChevronDown className="text-red-600" />
                    )}
                  </div>
                  {expandedSections.disadvantages && (
                    <ul className="mt-6 space-y-3 pl-6">
                      {project.disadvantages.map((disadvantage, index) => (
                        <li key={index} className="text-gray-700 list-disc text-base leading-relaxed marker:text-red-500">
                          {disadvantage || "Disadvantage not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Market Analysis */}
              {(project.market_alternatives || project.market_competitors) && (
                <div className="mb-8">
                  <div
                    className="flex justify-between items-center cursor-pointer p-4 bg-blue-50 rounded-xl border border-blue-200 hover:bg-blue-100 transition-colors"
                    onClick={() => toggleSection("market")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-3 text-gray-800">
                      <Globe className="text-blue-600" />
                      Market Analysis
                    </h3>
                    {expandedSections.market ? (
                      <ChevronUp className="text-blue-600" />
                    ) : (
                      <ChevronDown className="text-blue-600" />
                    )}
                  </div>
                  {expandedSections.market && (
                    <div className="mt-6 space-y-6">
                      {project.market_alternatives && project.market_alternatives.length > 0 && (
                        <div>
                          <h4 className="text-lg font-semibold mb-3 text-gray-800">Alternative Companies</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {project.market_alternatives.map((alternative, index) => (
                              <div key={index} className="bg-white p-4 rounded-lg border border-blue-200 hover:shadow-md transition-shadow">
                                <p className="font-semibold text-gray-800">{alternative.name || "N/A"}</p>
                                {alternative.description && (
                                  <p className="text-gray-600 text-sm mt-1">{alternative.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {project.market_competitors && project.market_competitors.length > 0 && (
                        <div>
                          <h4 className="text-lg font-semibold mb-3 text-gray-800">Competitor Companies</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {project.market_competitors.map((competitor, index) => (
                              <div key={index} className="bg-white p-4 rounded-lg border border-blue-200 hover:shadow-md transition-shadow">
                                <p className="font-semibold text-gray-800">{competitor.name || "N/A"}</p>
                                {competitor.description && (
                                  <p className="text-gray-600 text-sm mt-1">{competitor.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Impacts */}
              {project.impact && project.impact.length > 0 && (
                <div className="mb-8">
                  <div
                    className="flex justify-between items-center cursor-pointer p-4 bg-purple-50 rounded-xl border border-purple-200 hover:bg-purple-100 transition-colors"
                    onClick={() => toggleSection("impacts")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-3 text-gray-800">
                      <Award className="text-purple-600" />
                      Impacts ({project.impact.length})
                    </h3>
                    {expandedSections.impacts ? (
                      <ChevronUp className="text-purple-600" />
                    ) : (
                      <ChevronDown className="text-purple-600" />
                    )}
                  </div>
                  {expandedSections.impacts && (
                    <ul className="mt-6 space-y-3 pl-6">
                      {project.impact.map((impact, index) => (
                        <li key={index} className="text-gray-700 list-disc text-base leading-relaxed marker:text-purple-500">
                          {impact || "Impact not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Risks */}
              {project.risks && project.risks.length > 0 && (
                <div className="mb-8">
                  <div
                    className="flex justify-between items-center cursor-pointer p-4 bg-red-50 rounded-xl border border-red-200 hover:bg-red-100 transition-colors"
                    onClick={() => toggleSection("risks")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-3 text-gray-800">
                      <Shield className="text-red-600" />
                      Risks ({project.risks.length})
                    </h3>
                    {expandedSections.risks ? (
                      <ChevronUp className="text-red-600" />
                    ) : (
                      <ChevronDown className="text-red-600" />
                    )}
                  </div>
                  {expandedSections.risks && (
                    <ul className="mt-6 space-y-3 pl-6">
                      {project.risks.map((risk, index) => (
                        <li key={index} className="text-gray-700 list-disc text-base leading-relaxed marker:text-red-500">
                          {risk || "Risk not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Challenges */}
              {project.challenges && project.challenges.length > 0 && (
                <div className="mb-8">
                  <div
                    className="flex justify-between items-center cursor-pointer p-4 bg-yellow-50 rounded-xl border border-yellow-200 hover:bg-yellow-100 transition-colors"
                    onClick={() => toggleSection("challenges")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-3 text-gray-800">
                      <AlertTriangle className="text-yellow-600" />
                      Challenges ({project.challenges.length})
                    </h3>
                    {expandedSections.challenges ? (
                      <ChevronUp className="text-yellow-600" />
                    ) : (
                      <ChevronDown className="text-yellow-600" />
                    )}
                  </div>
                  {expandedSections.challenges && (
                    <ul className="mt-6 space-y-3 pl-6">
                      {project.challenges.map((challenge, index) => (
                        <li key={index} className="text-gray-700 list-disc text-base leading-relaxed marker:text-yellow-500">
                          {challenge || "Challenge not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Updates */}
              {project.google_meet && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-3 text-gray-800">
                    <Calendar className="text-indigo-600" />
                    Update Schedule
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {project.google_meet.update && (
                      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200 hover:shadow-md transition-shadow">
                        <p className="text-indigo-600 text-sm font-semibold uppercase tracking-wide mb-1">
                          Update Frequency
                        </p>
                        <p className="font-bold text-gray-800 text-lg capitalize">
                          {project.google_meet.update}
                        </p>
                      </div>
                    )}
                    {project.google_meet.time && (
                      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200 hover:shadow-md transition-shadow">
                        <p className="text-indigo-600 text-sm font-semibold uppercase tracking-wide mb-1">
                          Next Update
                        </p>
                        <p className="font-bold text-gray-800 text-lg">
                          {new Date(project.google_meet.time).toLocaleDateString()} at{" "}
                          {new Date(project.google_meet.time).toLocaleTimeString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Investors Section */}
            {project.investors && project.investors.length > 0 && (
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl border border-gray-200">
                <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3 text-gray-800">
                  <Users className="text-blue-600" size={28} />
                  Investors ({project.investors.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {project.investors.map((investor, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-200 hover:shadow-lg transition-all duration-300"
                    >
                      <div className="flex items-center gap-4 mb-3">
                        {investor.photo && (
                          <img
                            src={`/api/${investor.photo}`}
                            alt={investor.name}
                            className="w-14 h-14 rounded-full object-cover border-3 border-blue-400 shadow-md"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-800 text-lg truncate">
                            {investor.full_name || "Anonymous Investor"}
                          </p>
                          {investor.share_percentage && (
                            <p className="text-blue-600 font-semibold text-sm">
                              Share: {investor.share_percentage}%
                            </p>
                          )}
                        </div>
                      </div>
                      {investor.amount_invested && (
                        <div className="bg-white/70 rounded-lg px-4 py-2.5 text-sm border border-blue-100">
                          <span className="text-gray-600 font-medium">Investment: </span>
                          <span className="font-bold text-gray-800 text-base">
                            AED {parseInt(investor.amount_invested).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Project Information */}
            {(project.crowdfunding_share ||
              project.crowdfunding_share_amount ||
              project.profit_within_days ||
              project.facebook_profile ||
              project.instagram_profile ||
              project.linkedin_profile ||
              project.company_website) && (
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl border border-gray-200">
                <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3 text-gray-800">
                  <Building2 className="text-indigo-600" size={28} />
                  Additional Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {project.crowdfunding_share && (
                    <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200 hover:shadow-md transition-shadow">
                      <p className="text-indigo-600 text-sm font-semibold uppercase tracking-wide mb-1">
                        Crowdfunding Share
                      </p>
                      <p className="font-bold text-gray-800 text-2xl">
                        {project.crowdfunding_share}%
                      </p>
                    </div>
                  )}

                  {project.crowdfunding_share_amount && (
                    <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-200 hover:shadow-md transition-shadow">
                      <p className="text-indigo-600 text-sm font-semibold uppercase tracking-wide mb-1">
                        Crowdfunding Amount
                      </p>
                      <p className="font-bold text-gray-800 text-2xl">
                        {parseInt(project.crowdfunding_share_amount).toLocaleString()} AED
                      </p>
                    </div>
                  )}

                  {project.profit_within_days && (
                    <div className="bg-green-50 p-4 rounded-xl border border-green-200 hover:shadow-md transition-shadow">
                      <p className="text-green-600 text-sm font-semibold uppercase tracking-wide mb-1">
                        Profit Within
                      </p>
                      <p className="font-bold text-gray-800 text-2xl">
                        {project.profit_within_days} Days
                      </p>
                    </div>
                  )}
                </div>

                {/* Social Media Links */}
                {(project.facebook_profile ||
                  project.instagram_profile ||
                  project.linkedin_profile) && (
                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">
                      Connect With Us
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {project.facebook_profile && (
                        <a
                          href={project.facebook_profile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 transition-all duration-300 font-semibold shadow-md hover:shadow-lg"
                        >
                          <span>Facebook</span>
                          <ExternalLink size={16} />
                        </a>
                      )}
                      {project.instagram_profile && (
                        <a
                          href={project.instagram_profile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 bg-pink-600 text-white px-5 py-3 rounded-xl hover:bg-pink-700 transition-all duration-300 font-semibold shadow-md hover:shadow-lg"
                        >
                          <span>Instagram</span>
                          <ExternalLink size={16} />
                        </a>
                      )}
                      {project.linkedin_profile && (
                        <a
                          href={project.linkedin_profile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 bg-blue-700 text-white px-5 py-3 rounded-xl hover:bg-blue-800 transition-all duration-300 font-semibold shadow-md hover:shadow-lg"
                        >
                          <span>LinkedIn</span>
                          <ExternalLink size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {project.company_website && (
                  <a
                    href={project.company_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl"
                  >
                    Visit Company Website
                    <ExternalLink size={20} />
                  </a>
                )}
              </div>
            )}

            {/* Fund Breakdown */}
            {project.fund_breakdown && project.fund_breakdown.length > 0 && (
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl border border-gray-200">
                <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3 text-gray-800">
                  <DollarSign className="text-green-600" size={28} />
                  Fund Breakdown
                </h2>
                <div className="space-y-4">
                  {project.fund_breakdown.map((stage, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-r from-gray-50 to-white p-5 rounded-xl border border-gray-200 hover:shadow-lg transition-all duration-300"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                        <div className="flex-1">
                          <span className="font-bold text-gray-800 text-lg">
                            {stage.stage || `Stage ${index + 1}`}
                          </span>
                          {stage.time_interval && (
                            <p className="text-gray-600 text-sm mt-1">
                              {stage.time_interval}
                            </p>
                          )}
                        </div>
                        <span className="text-yellow-700 font-bold text-xl bg-yellow-100 px-4 py-2 rounded-lg">
                          {parseInt(stage.amount || "0").toLocaleString()} AED
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            {/* Investment Card */}
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl border border-gray-200 sticky top-6">
              <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3 text-gray-800">
                <DollarSign className="text-yellow-600" size={28} />
                Invest Now
              </h2>
              <form onSubmit={handleInvestmentSubmit} className="space-y-6">
                <div>
                  <label className="block text-gray-700 mb-3 font-semibold text-lg">
                    Investment Amount (AED)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={handleAmountChange}
                    className="w-full border-2 border-gray-300 rounded-xl p-4 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-lg font-medium transition-all"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 mb-3 font-semibold text-lg">
                    Number of Downloads
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter estimated downloads"
                    value={downloads}
                    onChange={handleDownloadsChange}
                    className="w-full border-2 border-gray-300 rounded-xl p-4 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 text-lg font-medium transition-all"
                  />
                  <p className="text-gray-500 text-sm mt-2">
                    Estimated monthly downloads for profit calculation
                  </p>
                </div>

                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 p-5 rounded-xl border-2 border-yellow-200">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-semibold text-base">
                        Your Contribution:
                      </span>
                      <span className="font-bold text-yellow-700 text-lg">
                        {investPercent}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700 font-semibold text-base">
                        Profit Share:
                      </span>
                      <span className="font-bold text-yellow-700 text-lg">
                        {profitShare}%
                      </span>
                    </div>
                    {monthlyProfit > 0 && (
                      <div className="flex justify-between items-center pt-3 border-t-2 border-yellow-300">
                        <span className="text-gray-700 font-semibold text-base">
                          Monthly Profit:
                        </span>
                        <span className="font-bold text-green-600 text-xl">
                          {monthlyProfit.toFixed(1)} AED
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold py-4 rounded-xl hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                  disabled={!amount || numericAmount <= 0}
                >
                  Confirm Investment
                </button>
              </form>
            </div>

            {/* Financial Overview */}
            {project.stage_data && (
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl border border-gray-200">
                <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3 text-gray-800">
                  <TrendingUp className="text-green-600" size={28} />
                  Financial Overview
                </h2>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg md:text-xl font-semibold mb-4 text-gray-800">
                      Stage Information
                    </h3>
                    <div className="space-y-3">
                      {project.stage_data.investment_amount && (
                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                          <span className="text-gray-600 font-medium">
                            Investment Amount:
                          </span>
                          <span className="font-bold text-gray-800">
                            {project.stage_data.investment_amount}
                          </span>
                        </div>
                      )}
                      {project.stage_data.launched_date && (
                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                          <span className="text-gray-600 font-medium">
                            Launched:
                          </span>
                          <span className="font-bold text-gray-800">
                            {new Date(
                              project.stage_data.launched_date
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {project.stage_data.launching_date && (
                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                          <span className="text-gray-600 font-medium">
                            Launch Date:
                          </span>
                          <span className="font-bold text-gray-800">
                            {new Date(
                              project.stage_data.launching_date
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {project.stage_data.next_5_year_projection &&
                    project.stage_data.next_5_year_projection.length > 0 && (
                      <div>
                        <h3 className="text-lg md:text-xl font-semibold mb-4 text-gray-800">
                          5 Year Projection
                        </h3>
                        <div className="space-y-3">
                          {project.stage_data.next_5_year_projection.map(
                            (item, index) => (
                              <div
                                key={index}
                                className="bg-green-50 p-3 rounded-lg border border-green-200 hover:shadow-md transition-shadow"
                              >
                                <span className="text-gray-700 font-medium">
                                  {item || "Projection not specified"}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {project.share_value && (
                    <div className="bg-yellow-50 p-4 rounded-xl border-2 border-yellow-200">
                      <h3 className="text-lg font-semibold mb-3 text-gray-800">
                        Share Value
                      </h3>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 font-medium">Value:</span>
                        <span className="font-bold text-yellow-700 text-2xl">
                          {parseInt(project.share_value).toLocaleString()} AED
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Founder Information */}
            {project.founder && (
              <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl border border-gray-200">
                <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3 text-gray-800">
                  <Building2 className="text-purple-600" size={28} />
                  Founder
                </h2>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-5 rounded-xl border-2 border-purple-200">
                  <p className="font-bold text-gray-800 text-xl mb-2">
                    {project.founder.full_name || "Founder Name"}
                  </p>
                  {project.founder.email && (
                    <p className="text-gray-600 text-sm">
                      {project.founder.email}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectDetails;