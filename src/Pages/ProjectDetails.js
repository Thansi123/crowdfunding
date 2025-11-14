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
  MapPin,
  X,
  Phone,
  CheckCircle,
  Award,
  Building2,
  Lightbulb,
  Shield,
  BarChart3,
  PieChart,
  UserCheck,
} from "lucide-react";
import axios from "axios";
import AuthApiService from "../api/AuthApiService";
import AedIcon from "../components/AedIcon";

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
              <AedIcon className="text-yellow-600 w-5 h-5" />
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
                    <span className="inline-flex items-center">
                      <AedIcon /> {parseInt(amount).toLocaleString()}
                    </span>
                  </p>
                  <p className="text-gray-600 text-sm">Investment Amount</p>
                </div>
                {monthlyProfit > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                    <p className="text-lg font-bold text-green-600">
                      <span className="inline-flex items-center">
                        <AedIcon /> {monthlyProfit.toFixed(1)}
                      </span>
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
                      <span className="inline-flex items-center">
                        <AedIcon /> {parseInt(amount).toLocaleString()}
                      </span>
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
                        <span className="inline-flex items-center">
                          <AedIcon /> {monthlyProfit.toFixed(1)}
                        </span>
                      </span>
                    </p>
                  )}
                  <p>
                    Project:{" "}
                    <span className="text-yellow-600 font-semibold">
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
        console.log("Current project details savad:", response);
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

  const totalRaised = projectStatus
    ? parseFloat(projectStatus.total_amount_raised) || 0
    : (project.investors?.reduce((sum, investor) => {
        return sum + (parseFloat(investor.amount_invested) || 0);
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
  };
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

  const bannerUrl = project.banner_path ? `/api/${project.banner_path}` : "";
  const logoUrl = project.logo_path ? `/api/${project.logo_path}` : "";

  // Get shareholders from stage_data or investors
  const shareholders = project.stage_data?.shareholders_list?.filter(
    shareholder => shareholder.name && shareholder.name.trim() !== ""
  ) || [];

  const hasValidShareholders = shareholders.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-yellow-50 mt-16 md:mt-20">
      <InvestmentModal
        isOpen={showInvestmentModal}
        onClose={() => setShowInvestmentModal(false)}
        project={project}
        amount={amount}
        profitShare={profitShare}
        monthlyProfit={monthlyProfit}
      />

      {/* Banner Section */}
      <div className="relative h-[370px] md:h-[306px] max-w-7xl mx-auto overflow-hidden">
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
        <div className="absolute inset-0 bg-gradient-to-r from-white/80 to-white/80">
          <div className="container mx-auto px-4 md:px-6 h-full flex items-center">
            <div className="w-full max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 mb-6">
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
                        className="w-16 h-16 md:w-20 md:h-20 object-cover rounded-xl"
                      />
                    </div>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-gray-900 mb-2 tracking-tight leading-tight">
                    {project.title || "Project Title"}
                  </h1>
                  {project.subtitle && (
                    <h2 className="text-lg md:text-xl lg:text-2xl font-bold text-yellow-600 mb-4 leading-relaxed">
                      {project.subtitle}
                    </h2>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 md:gap-3">
                {project.location && (
                  <div className="flex items-center bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 border border-gray-300 shadow-md hover:shadow-lg transition-shadow">
                    <MapPin
                      size={16}
                      className="mr-2 text-yellow-600 flex-shrink-0"
                    />
                    <span className="text-sm font-semibold text-gray-800">
                      {project.location}
                    </span>
                  </div>
                )}
                {project.category && (
                  <div className="flex items-center bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 border border-gray-300 shadow-md hover:shadow-lg transition-shadow">
                    <Target
                      size={16}
                      className="mr-2 text-yellow-600 flex-shrink-0"
                    />
                    <span className="text-sm font-semibold text-gray-800">
                      {project.category}
                    </span>
                  </div>
                )}
                {project.stage_of_project && (
                  <div className="flex items-center bg-yellow-100/90 backdrop-blur-sm rounded-full px-4 py-2 border border-yellow-400 shadow-md hover:shadow-lg transition-shadow">
                    <TrendingUp
                      size={16}
                      className="mr-2 text-yellow-700 flex-shrink-0"
                    />
                    <span className="text-sm font-semibold text-yellow-800">
                      {project.stage_of_project}
                    </span>
                  </div>
                )}
                {project.money_raising_for && (
                  <div className="flex items-center bg-blue-100/90 backdrop-blur-sm rounded-full px-4 py-2 border border-blue-400 shadow-md hover:shadow-lg transition-shadow">
                    <Building2
                      size={16}
                      className="mr-2 text-blue-700 flex-shrink-0"
                    />
                    <span className="text-sm font-semibold text-blue-800">
                      {project.money_raising_for}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-2 py-3 md:py-4 max-w-7xl">
        {/* Progress Bar */}
        <div className="bg-white rounded-xl p-4 md:p-6 mb-6 md:mb-8 shadow-lg border border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-2">
            <span className="text-base md:text-lg font-semibold text-gray-800">
              Funding Progress
            </span>
            <span className="text-yellow-600 font-bold text-lg">
              {statusLoading ? "Loading..." : `${percent.toFixed(1)}% Funded`}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 md:h-4">
            <div
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-3 md:h-4 rounded-full transition-all duration-500"
              style={{ width: `${percent}%` }}
            ></div>
          </div>
          <div className="flex flex-col sm:flex-row justify-between mt-2 text-sm text-gray-600 gap-1">
            <span>
              Raised:{" "}
              {statusLoading ? "..." : (
                <span className="inline-flex items-center">
                  <AedIcon /> {totalRaised.toLocaleString()}
                </span>
              )}
            </span>
            <span>
              Goal:{" "}
              <span className="inline-flex items-center">
                <AedIcon /> {goal.toLocaleString()}
              </span>
            </span>
          </div>

          {projectStatus?.status === true && (
            <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
              <CheckCircle size={12} />
              <span>Real-time funding data</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6 md:space-y-8">
            {/* Project Overview */}
            <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg border border-gray-200">
              <h2 className="text-xl md:text-2xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                <Target className="text-yellow-600" />
                Project Overview
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                {project.category && (
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <p className="text-yellow-600 text-sm font-medium">
                      Category
                    </p>
                    <p className="font-semibold text-gray-800">
                      {project.category}
                    </p>
                  </div>
                )}
                {project.stage_of_project && (
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <p className="text-yellow-600 text-sm font-medium">Stage</p>
                    <p className="font-semibold text-gray-800">
                      {project.stage_of_project}
                    </p>
                  </div>
                )}
                {project.profit_sharing && (
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <p className="text-yellow-600 text-sm font-medium">
                      Profit Model
                    </p>
                    <p className="font-semibold text-gray-800">
                      {project.profit_sharing}
                    </p>
                  </div>
                )}
                {project.bank_location && (
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <p className="text-yellow-600 text-sm font-medium">
                      Bank Location
                    </p>
                    <p className="font-semibold text-gray-800">
                      {project.bank_location}
                    </p>
                  </div>
                )}
              </div>

              <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
                  <BarChart3 className="text-blue-600" />
                  Detailed Description
                </h3>
                <p className="text-gray-700 leading-relaxed text-base md:text-lg">
                  {project.description || "No detailed description available."}
                </p>
              </div>

              {project.problems_solving &&
                project.problems_solving.length > 0 && (
                  <div className="mb-6">
                    <div
                      className="flex justify-between items-center cursor-pointer p-3 bg-orange-50 rounded-lg border border-orange-200 hover:bg-orange-100 transition-colors"
                      onClick={() => toggleSection("problems")}
                    >
                      <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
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
                      <div className="mt-4 space-y-3">
                        {project.problems_solving.map((problem, index) => (
                          <div
                            key={index}
                            className="bg-orange-50 p-4 rounded-lg border border-orange-200"
                          >
                            <p className="font-semibold text-gray-800 mb-2">
                              <span className="text-green-800">Question</span> : {problem.question || "Problem Statement"}
                            </p>
                            <p className="text-gray-700 text-sm">
                              <span className="text-red-800" >Answer</span> : {problem.answer ||
                                "Solution details not provided."}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

              {project.advantages && project.advantages.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-green-50 rounded-lg border border-green-200 hover:bg-green-100 transition-colors"
                    onClick={() => toggleSection("advantages")}
                  >
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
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
                    <ul className="mt-4 space-y-2 pl-6">
                      {project.advantages.map((advantage, index) => (
                        <li
                          key={index}
                          className="text-gray-700 list-disc text-sm"
                        >
                          {advantage || "Advantage not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {project.disadvantages && project.disadvantages.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-red-50 rounded-lg border border-red-200 hover:bg-red-100 transition-colors"
                    onClick={() => toggleSection("disadvantages")}
                  >
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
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
                    <ul className="mt-4 space-y-2 pl-6">
                      {project.disadvantages.map((disadvantage, index) => (
                        <li
                          key={index}
                          className="text-gray-700 list-disc text-sm"
                        >
                          {disadvantage || "Disadvantage not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {(project.market_alternatives || project.market_competitors) && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
                    onClick={() => toggleSection("market")}
                  >
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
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
                    <div className="mt-4 space-y-4">
                      {project.market_alternatives &&
                        project.market_alternatives.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-2 text-gray-800">
                              Alternative Companies
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {project.market_alternatives.map(
                                (alternative, index) => (
                                  <div
                                    key={index}
                                    className="bg-white p-3 rounded-lg border border-blue-200"
                                  >
                                    <p className="font-semibold text-gray-800 text-sm">
                                      {alternative.name || "N/A"}
                                    </p>
                                    {alternative.website && (
                                      <a
                                        href={alternative.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 text-xs hover:underline flex items-center gap-1 mt-1"
                                      >
                                        Visit Website
                                        <ExternalLink size={12} />
                                      </a>
                                    )}
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}
                      {project.market_competitors &&
                        project.market_competitors.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-2 text-gray-800">
                              Competitor Companies
                            </h4>
                            <div className="space-y-3">
                              {project.market_competitors.map(
                                (competitor, index) => (
                                  <div
                                    key={index}
                                    className="bg-white p-4 rounded-lg border border-blue-200"
                                  >
                                    <div className="flex justify-between items-start mb-2">
                                      <p className="font-semibold text-gray-800">
                                        {competitor.name || "N/A"}
                                      </p>
                                      {competitor.website && (
                                        <a
                                          href={competitor.website}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-600 text-xs hover:underline flex items-center gap-1"
                                        > <span>Visit website</span>
                                          <ExternalLink size={12} />
                                        </a>
                                      )}
                                    </div>
                                    {competitor.features && competitor.features.length > 0 && (
                                      <div className="mb-2">
                                        <p className="text-xs font-medium text-gray-600 mb-1">Features:</p>
                                        <div className="flex flex-wrap gap-1">
                                          {competitor.features.map((feature, idx) => (
                                            <span key={idx} className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
                                              {feature}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                    {competitor.functions && competitor.functions.length > 0 && (
                                      <div>
                                        <p className="text-xs font-medium text-gray-600 mb-1">Functions:</p>
                                        <div className="space-y-1">
                                          {competitor.functions.map((func, idx) => (
                                            <div key={idx} className="text-xs">
                                              <span className="font-medium text-gray-700">{func.name}:</span>
                                              <span className="text-gray-600 ml-1">{func.description}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              )}

              {project.impact && project.impact.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors"
                    onClick={() => toggleSection("impacts")}
                  >
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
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
                    <ul className="mt-4 space-y-2 pl-6">
                      {project.impact.map((impact, index) => (
                        <li
                          key={index}
                          className="text-gray-700 list-disc text-sm"
                        >
                          {impact || "Impact not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {project.risks && project.risks.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-red-50 rounded-lg border border-red-200 hover:bg-red-100 transition-colors"
                    onClick={() => toggleSection("risks")}
                  >
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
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
                    <ul className="mt-4 space-y-2 pl-6">
                      {project.risks.map((risk, index) => (
                        <li
                          key={index}
                          className="text-gray-700 list-disc text-sm"
                        >
                          {risk || "Risk not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {project.challenges && project.challenges.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-yellow-50 rounded-lg border border-yellow-200 hover:bg-yellow-100 transition-colors"
                    onClick={() => toggleSection("challenges")}
                  >
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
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
                    <ul className="mt-4 space-y-2 pl-6">
                      {project.challenges.map((challenge, index) => (
                        <li
                          key={index}
                          className="text-gray-700 list-disc text-sm"
                        >
                          {challenge || "Challenge not specified"}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {project.google_meet && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-gray-800">
                    <Calendar className="text-indigo-600" />
                    Update Schedule
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {project.google_meet.update && (
                      <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                        <p className="text-indigo-600 text-sm font-medium">
                          Update Frequency
                        </p>
                        <p className="font-semibold text-gray-800 capitalize">
                          {project.google_meet.update}
                        </p>
                      </div>
                    )}
                    {project.google_meet.time && (
                      <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                        <p className="text-indigo-600 text-sm font-medium">
                          Next Update
                        </p>
                        <p className="font-semibold text-gray-800">
                          {project.google_meet.time}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {project.investors && project.investors.length > 0 && (
              <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg border border-gray-200">
                <h2 className="text-xl md:text-2xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                  <Users className="text-blue-600" />
                  Investors ({project.investors.length})
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.investors.map((investor, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        {investor.photo ? (
                          <img
                            src={`/api/${investor.photo}`}
                            alt={investor.full_name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-blue-400 shadow-sm"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-blue-400 flex items-center justify-center text-white font-bold">
                            {investor.full_name?.charAt(0) || "I"}
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">
                            {investor.full_name || "Anonymous Investor"}
                          </p>
                          {investor.share_percentage && (
                            <p className="text-sm text-blue-600 font-medium">
                              Share: {investor.share_percentage}%
                            </p>
                          )}
                        </div>
                      </div>
                      {investor.amount_invested && (
                        <div className="bg-white/60 rounded px-3 py-1.5 text-sm">
                          <span className="text-gray-600">Investment: </span>
                          <span className="font-semibold text-gray-800">
                            {parseFloat(investor.amount_invested).toLocaleString()} AED
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

         

            {project.fund_breakdown && project.fund_breakdown.length > 0 && (
              <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg border border-gray-200">
                <h2 className="text-xl md:text-2xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                  <AedIcon className="text-green-600 w-5 h-5" />
                  Fund Breakdown
                </h2>
                <div className="space-y-3">
                  {project.fund_breakdown.map((stage, index) => (
                    <div
                      key={index}
                      className="bg-gray-50 p-3 rounded-lg border border-gray-200"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-800">
                          {stage.stage}
                        </span>
                        <span className="text-yellow-600 font-bold">
                          {parseFloat(stage.amount).toLocaleString()} AED
                        </span>
                      </div>
                      {stage.time_interval && (
                        <p className="text-sm text-gray-600 mt-1">
                          Duration: {stage.time_interval} days
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

               {(project.crowdfunding_share ||
              project.crowdfunding_share_amount ||
              project.profit_within_days ||
              project.facebook_profile ||
              project.instagram_profile ||
              project.linkedin_profile ||
              project.company_website) && (
              <div className="bg-white rounded-xl p-4 md:p-6 shadow-lg border border-gray-200">
                <h2 className="text-xl md:text-2xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                  <Building2 className="text-indigo-600" />
                  Additional Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.crowdfunding_share && (
                    <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                      <p className="text-indigo-600 text-sm font-medium">
                        Crowdfunding Share
                      </p>
                      <p className="font-semibold text-gray-800">
                        {project.crowdfunding_share}
                      </p>
                    </div>
                  )}

                  {project.crowdfunding_share_amount && (
                    <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                      <p className="text-indigo-600 text-sm font-medium">
                        Crowdfunding Amount
                      </p>
                      <p className="font-semibold text-gray-800">
                        {project.crowdfunding_share_amount} AED
                      </p>
                    </div>
                  )}

                  {project.profit_within_days && (
                    <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                      <p className="text-green-600 text-sm font-medium">
                        Profit Within
                      </p>
                      <p className="font-semibold text-gray-800">
                        {project.profit_within_days} Days
                      </p>
                    </div>
                  )}
                </div>

                {(project.facebook_profile ||
                  project.instagram_profile ||
                  project.linkedin_profile) && (
                  <div className="mt-4">
                    <h3 className="text-lg font-semibold mb-2 text-gray-800">
                      Social Media
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {project.facebook_profile && (
                        <a
                          href={project.facebook_profile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold py-2 px-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-md text-sm"
                        >
                          Facebook
                        </a>
                      )}
                      {project.instagram_profile && (
                        <a
                          href={project.instagram_profile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold py-2 px-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-md text-sm"
                        >
                          Instagram
                        </a>
                      )}
                      {project.linkedin_profile && (
                        <a
                          href={project.linkedin_profile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold py-2 px-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-md text-sm"
                        >
                          LinkedIn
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
                    className="mt-4 inline-flex items-center justify-center w-full bg-gradient-to-r from-yellow-500 to-yellow-600  text-white py-2.5 rounded-lg  hover:from-yellow-600 hover:to-yellow-700  transition-all font-medium shadow-md"
                  >
                    Visit Company Website{" "}
                    <ExternalLink size={16} className="ml-2" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Investment Card */}
            <div className="bg-white rounded-xl p-4 md:p-5 shadow-lg border border-gray-200 sticky top-24">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                Invest Now
              </h2>
              <form onSubmit={handleInvestmentSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 mb-2 font-medium text-sm">
                    Investment Amount (AED)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={handleAmountChange}
                    className="w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 mb-2 font-medium text-sm">
                    Number of Downloads
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter estimated downloads"
                    value={downloads}
                    onChange={handleDownloadsChange}
                    className="w-full border border-gray-300 rounded-lg p-3 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm"
                  />
                  <p className="text-gray-500 text-xs mt-1">
                    Estimated monthly downloads for profit calculation
                  </p>
                </div>

                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 p-3 rounded-lg border border-yellow-200">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-700 font-medium text-sm">
                        Your Contribution:
                      </span>
                      <span className="font-bold text-yellow-700 text-sm">
                        {investPercent}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700 font-medium text-sm">
                        Profit Share:
                      </span>
                      <span className="font-bold text-yellow-700 text-sm">
                        {profitShare}%
                      </span>
                    </div>
                    {monthlyProfit > 0 && (
                      <div className="flex justify-between pt-2 border-t border-yellow-300">
                        <span className="text-gray-700 font-medium text-sm">
                          Monthly Profit:
                        </span>
                        <span className="font-bold text-green-600 text-sm">
                          {monthlyProfit.toFixed(1)} AED
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold py-3 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Confirm Investment
                </button>
              </form>
            </div>

            {/* Financial Overview */}
            {project.stage_data && (
              <div className="bg-white rounded-xl p-4 md:p-5 shadow-lg border border-gray-200">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                  <TrendingUp className="text-green-600" />
                  Financial Overview
                </h2>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-semibold mb-3 text-gray-800">
                      Stage Information
                    </h3>
                    <div className="space-y-2">
                      {project.stage_data.investment_amount && (
                        <div className="flex justify-between bg-gray-50 p-2 rounded text-sm">
                          <span className="text-gray-600">
                            Investment Amount:
                          </span>
                          <span className="font-semibold text-gray-800">
                            {parseFloat(project.stage_data.investment_amount).toLocaleString()} AED
                          </span>
                        </div>
                      )}
                      {project.stage_data.total_investment && (
                        <div className="flex justify-between bg-gray-50 p-2 rounded text-sm">
                          <span className="text-gray-600">Total Investment:</span>
                          <span className="font-semibold text-gray-800">
                            {project.stage_data.total_investment}
                          </span>
                        </div>
                      )}
                      {project.stage_data.total_shareholders && (
                        <div className="flex justify-between bg-gray-50 p-2 rounded text-sm">
                          <span className="text-gray-600">Total Shareholders:</span>
                          <span className="font-semibold text-gray-800">
                            {project.stage_data.total_shareholders}
                          </span>
                        </div>
                      )}
                      {project.stage_data.public_shares_percentage && (
                        <div className="flex justify-between bg-gray-50 p-2 rounded text-sm">
                          <span className="text-gray-600">Public Shares:</span>
                          <span className="font-semibold text-gray-800">
                            {project.stage_data.public_shares_percentage}
                          </span>
                        </div>
                      )}
                      {project.stage_data.launched_date && (
                        <div className="flex justify-between bg-gray-50 p-2 rounded text-sm">
                          <span className="text-gray-600">Launched:</span>
                          <span className="font-semibold text-gray-800">
                            {new Date(
                              project.stage_data.launched_date
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {project.stage_data.launching_date && (
                        <div className="flex justify-between bg-gray-50 p-2 rounded text-sm">
                          <span className="text-gray-600">Launch Date:</span>
                          <span className="font-semibold text-gray-800">
                            {new Date(
                              project.stage_data.launching_date
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {project.stage_data.revenues && project.stage_data.revenues.length > 0 && (
                    <div>
                      <h3 className="text-base font-semibold mb-3 text-gray-800">
                        Revenues
                      </h3>
                      <div className="space-y-2">
                        {project.stage_data.revenues.map((revenue, index) => (
                          <div
                            key={index}
                            className="bg-green-50 p-2 rounded border border-green-200 text-sm flex justify-between py-3"
                          >
                          <span className="font-semibold">Year {index+1}</span>
                            <span className="text-gray-700 font-semibold">{revenue}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {project.stage_data.profits && project.stage_data.profits.length > 0 && (
                    <div>
                      <h3 className="text-base font-semibold mb-3 text-gray-800">
                        Profits
                      </h3>
                      <div className="space-y-2">
                        {project.stage_data.profits.map((profit, index) => (
                          <div
                            key={index}
                            className="bg-blue-50 p-2 py-3 rounded border border-blue-200 text-sm flex justify-between"
                          >
                           <span className="font-semibold">Year {index+1}</span>
                            <span className="text-gray-700 font-semibold">{profit} AED</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {project.stage_data.next_5_year_projection &&
                    project.stage_data.next_5_year_projection.length > 0 && (
                      <div>
                        <h3 className="text-base font-semibold mb-3 text-gray-800">
                          5 Year Projection
                        </h3>
                        <div className="space-y-2">
                          {project.stage_data.next_5_year_projection.map(
                            (item, index) => (
                              <div
                                key={index}
                                className="bg-green-50 p-2 px-3 rounded border border-green-200 text-sm flex  items-center justify-between"
                              > <span className="font-semibold">Amount :</span>
                                <span className="text-gray-700 font-semibold">
                                  {item ? (
                                    <span className="inline-flex items-center"><AedIcon /> {item}</span>
                                  ) : (
                                    "Projection not specified"
                                  )}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {project.share_value && (
                    <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                      <h3 className="text-base font-semibold mb-2 text-gray-800">
                        Share Value
                      </h3>
                      <div className="flex justify-between">
                        <span className="text-gray-600 text-sm">Value:</span>
                        <span className="font-bold text-yellow-700">
                          <span className="inline-flex items-center"><AedIcon /> {parseFloat(project.share_value).toLocaleString()}</span>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Shareholders Section from stage_data */}
            {hasValidShareholders && (
              <div className="bg-white rounded-xl p-4 md:p-5 shadow-lg border border-gray-200">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                  <PieChart className="text-indigo-600" />
                  Shareholders
                </h2>

                <div className="space-y-3">
                  {shareholders.map((shareholder, index) => {
                    const sharePercentage = shareholder.shares_percentage
                      ? parseFloat(shareholder.shares_percentage)
                      : 0;
                    const investmentAmount = shareholder.amount_invested
                      ? parseFloat(shareholder.amount_invested)
                      : 0;

                    return (
                      <div
                        key={index}
                        className="bg-gradient-to-r from-indigo-50 to-purple-50 p-3 rounded-lg border border-indigo-200 hover:shadow-md transition-all"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                          {shareholder.photo_path || shareholder.photo ? (
  <img
    src={`${process.env.REACT_APP_BACKEND_URL}/${
      (shareholder.photo_path || shareholder.photo).replace(/^\/+/, "")
    }`}
    alt={shareholder.name}
    className="w-8 h-8 rounded-full object-cover border-2 border-indigo-300"
    onError={(e) => {
      e.target.style.display = 'none';
      e.target.nextSibling.style.display = 'flex';
    }}
  />
) : null}
                            <div className={`w-8 h-8 rounded-full bg-indigo-300 items-center justify-center text-white font-bold text-xs ${shareholder.photo_path || shareholder.photo ? 'hidden' : 'flex'}`}>
                              {shareholder.name?.charAt(0) || "?"}
                            </div>
                            <span className="font-semibold text-gray-800 text-sm">
                              {shareholder.name || "Anonymous"}
                            </span>
                          </div>
                          {sharePercentage > 0 && (
                            <span className="text-indigo-600 font-bold text-sm">
                              {sharePercentage}%
                            </span>
                          )}
                        </div>

                        {sharePercentage > 0 && (
                          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div
                              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(sharePercentage, 100)}%` }}
                            ></div>
                          </div>
                        )}

                        {investmentAmount > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Investment:</span>
                            <span className="font-semibold text-gray-800">
                              <span className="inline-flex items-center"><AedIcon /> {investmentAmount.toLocaleString()}</span>
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-3 rounded-lg border-2 border-yellow-300 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-800 text-sm">
                        Total Shareholders:
                      </span>
                      <span className="font-bold text-yellow-700">
                        {shareholders.length}
                      </span>
                    </div>
                    {shareholders.some((sh) => sh.shares_percentage) && (
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-yellow-300">
                        <span className="font-bold text-gray-800 text-sm">
                          Total Share Allocated:
                        </span>
                        <span className="font-bold text-yellow-700">
                          {shareholders
                            .reduce(
                              (sum, sh) =>
                                sum + (parseFloat(sh.shares_percentage) || 0),
                              0
                            )
                            .toFixed(2)}
                          %
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Alternative Shareholders Display - If no stage_data shareholders but have investors */}
            {!hasValidShareholders && project.investors && project.investors.length > 0 && (
              <div className="bg-white rounded-xl p-4 md:p-5 shadow-lg border border-gray-200">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                  <PieChart className="text-indigo-600" />
                  Shareholders
                </h2>

                <div className="space-y-3">
                  {project.investors.map((investor, index) => {
                    const sharePercentage = investor.share_percentage
                      ? parseFloat(investor.share_percentage)
                      : 0;
                    const investmentAmount = investor.amount_invested
                      ? parseFloat(investor.amount_invested)
                      : 0;

                    return (
                      <div
                        key={index}
                        className="bg-gradient-to-r from-indigo-50 to-purple-50 p-3 rounded-lg border border-indigo-200 hover:shadow-md transition-all"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {investor.photo ? (
                              <img
                                src={`/api/${investor.photo}`}
                                alt={investor.full_name}
                                className="w-8 h-8 rounded-full object-cover border-2 border-indigo-300"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                  e.target.nextSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div className={`w-8 h-8 rounded-full bg-indigo-300 items-center justify-center text-white font-bold text-xs ${investor.photo ? 'hidden' : 'flex'}`}>
                              {investor.full_name?.charAt(0) || "?"}
                            </div>
                            <span className="font-semibold text-gray-800 text-sm">
                              {investor.full_name || "Anonymous"}
                            </span>
                          </div>
                          {sharePercentage > 0 && (
                            <span className="text-indigo-600 font-bold text-sm">
                              {sharePercentage.toFixed(2)}%
                            </span>
                          )}
                        </div>

                        {sharePercentage > 0 && (
                          <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div
                              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(sharePercentage, 100)}%` }}
                            ></div>
                          </div>
                        )}

                        {investmentAmount > 0 && (
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Investment:</span>
                            <span className="font-semibold text-gray-800">
                              {investmentAmount.toLocaleString()} AED
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-3 rounded-lg border-2 border-yellow-300 mt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-gray-800 text-sm">
                        Total Shareholders:
                      </span>
                      <span className="font-bold text-yellow-700">
                        {project.investors.length}
                      </span>
                    </div>
                    {project.investors.some((inv) => inv.share_percentage) && (
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-yellow-300">
                        <span className="font-bold text-gray-800 text-sm">
                          Total Share Allocated:
                        </span>
                        <span className="font-bold text-yellow-700">
                          {project.investors
                            .reduce(
                              (sum, inv) =>
                                sum + (parseFloat(inv.share_percentage) || 0),
                              0
                            )
                            .toFixed(2)}
                          %
                        </span>
                      </div>
                    )}
                  </div>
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