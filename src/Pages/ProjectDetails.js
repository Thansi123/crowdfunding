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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-2xl max-w-md w-full border border-yellow-600/30 shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-yellow-600/30">
          <h3 className="text-xl font-bold text-yellow-400 flex items-center gap-2">
            {isSubmitted ? (
              <CheckCircle className="text-green-500" />
            ) : (
              <DollarSign />
            )}
            {isSubmitted ? "Investment Saved!" : "Confirm Investment"}
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {!isSubmitted ? (
            <>
              <div className="mb-6 text-center">
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-4">
                  <p className="text-2xl font-bold text-yellow-400">
                    {parseInt(amount).toLocaleString()} AED
                  </p>
                  <p className="text-gray-300 text-sm">Investment Amount</p>
                </div>
                {monthlyProfit > 0 && (
                  <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 mb-3">
                    <p className="text-lg font-bold text-green-400">
                      {monthlyProfit.toFixed(1)} AED
                    </p>
                    <p className="text-gray-300 text-sm">
                      Estimated Monthly Profit
                    </p>
                  </div>
                )}
                <p className="text-gray-300">
                  You'll receive{" "}
                  <span className="text-yellow-400 font-semibold">
                    {profitShare}%
                  </span>{" "}
                  profit share in {project.title}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-300 mb-2 font-medium flex items-center gap-2">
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
                    className="w-full border border-gray-600 rounded-lg p-3 bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    required
                  />
                  <p className="text-gray-400 text-xs mt-1">
                    We'll save your investment details
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !mobileNumber}
                  className="w-full bg-gradient-to-r from-yellow-600 to-yellow-500 text-white font-bold py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Saving Investment..." : "Confirm Investment"}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center space-y-4">
              <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />

              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-4">
                <p className="text-green-400 font-semibold">
                  Investment Saved Successfully!
                </p>
                <p className="text-gray-300 text-sm mt-1">
                  Details saved for{" "}
                  <span className="font-mono">+{mobileNumber}</span>
                </p>
              </div>

              <div className="bg-gray-700/50 rounded-lg p-4 border border-yellow-600/30">
                <p className="text-gray-300 mb-2">Your Investment Details:</p>
                <div className="text-sm text-gray-400 space-y-1">
                  <p>
                    Amount:{" "}
                    <span className="text-yellow-400">
                      {parseInt(amount).toLocaleString()} AED
                    </span>
                  </p>
                  <p>
                    Profit Share:{" "}
                    <span className="text-yellow-400">{profitShare}%</span>
                  </p>
                  {monthlyProfit > 0 && (
                    <p>
                      Monthly Profit:{" "}
                      <span className="text-green-400">
                        {monthlyProfit.toFixed(1)} AED
                      </span>
                    </p>
                  )}
                  <p>
                    Project:{" "}
                    <span className="text-yellow-400">{project.title}</span>
                  </p>
                </div>
              </div>

              <div className="text-left bg-gray-700/30 rounded-lg p-3">
                <p className="text-gray-300 text-sm">
                  <strong>Next Steps:</strong>
                </p>
                <ul className="text-gray-400 text-xs mt-1 space-y-1">
                  <li>• Your investment has been recorded</li>
                  <li>• We'll contact you for further details</li>
                  <li>• Check your email for confirmation</li>
                </ul>
              </div>

              <button
                onClick={handleClose}
                className="w-full bg-gray-700 text-white font-bold py-3 rounded-lg hover:bg-gray-600 transition-all mt-4"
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
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        const response = await axios.get(`/api/projects/${id}`);
        console.log(response.data.project);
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

  const [amount, setAmount] = useState("");
  const [downloads, setDownloads] = useState("");
  const [saved, setSaved] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    advantages: true,
    disadvantages: false,
    impacts: false,
    risks: false,
    challenges: false,
  });
  const [showInvestmentModal, setShowInvestmentModal] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-yellow-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-400 mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-yellow-900 flex items-center justify-center">
        <div className="text-center text-white">
          <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Error Loading Project</h2>
          <p className="text-gray-300">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-yellow-600 px-6 py-2 rounded-lg hover:bg-yellow-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-yellow-900 flex items-center justify-center">
        <div className="text-center text-white">
          <p className="text-2xl">Project not found.</p>
          <button
            onClick={() => window.history.back()}
            className="mt-4 bg-yellow-600 px-6 py-2 rounded-lg hover:bg-yellow-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Calculate total raised from investors array
  const totalRaised =
    project.investors?.reduce((sum, investor) => {
      return sum + (parseFloat(investor.investment_amount) || 0);
    }, 0) || 0;

  const goal = parseFloat(project.fund_raising_amount) || 0;
  const percent = goal > 0 ? Math.min((totalRaised / goal) * 100, 100) : 0;

  const numericAmount = amount ? parseFloat(amount) : 0;
  const investPercent =
    numericAmount > 0 && goal > 0
      ? ((numericAmount / goal) * 100).toFixed(2)
      : 0;
  const profitShare = investPercent;

  const handleSave = () => {
    setSaved(!saved);
    alert(
      saved ? "Project removed from saved." : "Project saved successfully!"
    );
  };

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
      }else{
        alert("Project not added suceesffully ")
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-yellow-900 text-gray-100">
      <InvestmentModal
        isOpen={showInvestmentModal}
        onClose={() => setShowInvestmentModal(false)}
        project={project}
        amount={amount}
        profitShare={profitShare}
        monthlyProfit={monthlyProfit}
      />

      {/* Banner Section - Redesigned */}
      <div className="relative h-[500px] w-full overflow-hidden">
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
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/95 via-gray-900/85 to-yellow-900/70">
          <div className="container mx-auto px-6 h-full flex items-center">
            <div className="w-full max-w-6xl mx-auto">
              {/* Logo and Title Section */}
              <div className="flex items-center gap-6 mb-8">
                {logoUrl && (
                  <div className="flex-shrink-0">
                    <div className="bg-white rounded-2xl p-3 shadow-2xl border-4 border-yellow-500/30">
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
                        className="w-20 h-20 md:w-28 md:h-28 object-contain"
                      />
                    </div>
                  </div>
                )}

                <div className="flex-1">
                  <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-3 tracking-tight">
                    {project.title}
                  </h1>
                  {project.subtitle && (
                    <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-4">
                      {project.subtitle}
                    </h2>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="max-w-4xl mb-8">
                <p className="text-lg md:text-xl text-gray-100 leading-relaxed">
                  {project.description}
                </p>
              </div>

              {/* Feature Badges */}
              <div className="flex flex-wrap gap-3">
                {project.location && (
                  <div className="flex items-center bg-gray-800/60 backdrop-blur-sm rounded-full px-5 py-2.5 border border-yellow-500/40 shadow-lg">
                    <MapPin
                      size={18}
                      className="mr-2 text-yellow-400 flex-shrink-0"
                    />
                    <span className="text-sm font-medium text-white">
                      {project.location}
                    </span>
                  </div>
                )}
                {project.category && (
                  <div className="flex items-center bg-gray-800/60 backdrop-blur-sm rounded-full px-5 py-2.5 border border-yellow-500/40 shadow-lg">
                    <Target
                      size={18}
                      className="mr-2 text-yellow-400 flex-shrink-0"
                    />
                    <span className="text-sm font-medium text-white">
                      {project.category}
                    </span>
                  </div>
                )}
                {project.stage_of_project && (
                  <div className="flex items-center bg-yellow-500/20 backdrop-blur-sm rounded-full px-5 py-2.5 border border-yellow-500/60 shadow-lg">
                    <TrendingUp
                      size={18}
                      className="mr-2 text-yellow-300 flex-shrink-0"
                    />
                    <span className="text-sm font-semibold text-yellow-100">
                      {project.stage_of_project}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl -mt-20 relative z-10">
        {/* Progress Bar */}
        <div className="bg-gray-800 rounded-xl p-6 mb-8 shadow-lg border border-yellow-600/30">
          <div className="flex justify-between items-center mb-2">
            <span className="text-lg font-semibold text-white">
              Funding Progress
            </span>
            <span className="text-yellow-400 font-bold">
              {percent.toFixed(1)}% Funded
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-yellow-600 to-yellow-400 h-4 rounded-full"
              style={{ width: `${percent}%` }}
            ></div>
          </div>
          <div className="flex justify-between mt-2 text-sm text-gray-300">
            <span>Raised: {totalRaised.toLocaleString()} AED</span>
            <span>Goal: {goal.toLocaleString()} AED</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-yellow-600/30">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-yellow-400">
                <Target className="text-yellow-500" />
                Project Overview
              </h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                {project.category && (
                  <div className="bg-gray-700 p-3 rounded-lg border border-yellow-600/30">
                    <p className="text-yellow-400 text-sm font-medium">
                      Category
                    </p>
                    <p className="font-semibold text-white">
                      {project.category}
                    </p>
                  </div>
                )}
                {project.stage_of_project && (
                  <div className="bg-gray-700 p-3 rounded-lg border border-yellow-600/30">
                    <p className="text-yellow-400 text-sm font-medium">Stage</p>
                    <p className="font-semibold text-white">
                      {project.stage_of_project}
                    </p>
                  </div>
                )}
              </div>
              <p className="text-gray-300 mb-6 leading-relaxed">
                {project.description}
              </p>

              {/* Advantages */}
              {project.advantages && project.advantages.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-gray-700 rounded-lg border border-yellow-600/30"
                    onClick={() => toggleSection("advantages")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-2 text-yellow-400">
                      <TrendingUp className="text-yellow-500" />
                      Advantages
                    </h3>
                    {expandedSections.advantages ? (
                      <ChevronUp className="text-yellow-500" />
                    ) : (
                      <ChevronDown className="text-yellow-500" />
                    )}
                  </div>
                  {expandedSections.advantages && (
                    <ul className="mt-4 space-y-3 pl-6">
                      {project.advantages.map((advantage, index) => (
                        <li key={index} className="text-gray-300 list-disc">
                          {advantage}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Disadvantages */}
              {project.disadvantages && project.disadvantages.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-gray-700 rounded-lg border border-yellow-600/30"
                    onClick={() => toggleSection("disadvantages")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-2 text-yellow-400">
                      <AlertTriangle className="text-yellow-500" />
                      Disadvantages
                    </h3>
                    {expandedSections.disadvantages ? (
                      <ChevronUp className="text-yellow-500" />
                    ) : (
                      <ChevronDown className="text-yellow-500" />
                    )}
                  </div>
                  {expandedSections.disadvantages && (
                    <ul className="mt-4 space-y-3 pl-6">
                      {project.disadvantages.map((disadvantage, index) => (
                        <li key={index} className="text-gray-300 list-disc">
                          {disadvantage}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Market Analysis */}
              {(project.market_alternatives || project.market_competitors) && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3 flex items-center gap-2 text-yellow-400">
                    <Globe className="text-yellow-500" />
                    Market Analysis
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {project.market_alternatives &&
                      project.market_alternatives.length > 0 && (
                        <div className="bg-gray-700 p-3 rounded-lg border border-yellow-600/30">
                          <p className="text-yellow-400 text-sm font-medium">
                            Alternative Companies
                          </p>
                          <p className="font-semibold text-white">
                            {project.market_alternatives[0]?.name || "N/A"}
                          </p>
                        </div>
                      )}
                    {project.market_competitors &&
                      project.market_competitors.length > 0 && (
                        <div className="bg-gray-700 p-3 rounded-lg border border-yellow-600/30">
                          <p className="text-yellow-400 text-sm font-medium">
                            Competitor Companies
                          </p>
                          <p className="font-semibold text-white">
                            {project.market_competitors[0]?.name || "N/A"}
                          </p>
                        </div>
                      )}
                  </div>
                </div>
              )}

              {/* Impacts */}
              {project.impact && project.impact.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-gray-700 rounded-lg border border-yellow-600/30"
                    onClick={() => toggleSection("impacts")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-2 text-yellow-400">
                      <TrendingUp className="text-yellow-500" />
                      Impacts
                    </h3>
                    {expandedSections.impacts ? (
                      <ChevronUp className="text-yellow-500" />
                    ) : (
                      <ChevronDown className="text-yellow-500" />
                    )}
                  </div>
                  {expandedSections.impacts && (
                    <ul className="mt-4 space-y-3 pl-6">
                      {project.impact.map((impact, index) => (
                        <li key={index} className="text-gray-300 list-disc">
                          {impact}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Risks */}
              {project.risks && project.risks.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-gray-700 rounded-lg border border-yellow-600/30"
                    onClick={() => toggleSection("risks")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-2 text-yellow-400">
                      <AlertTriangle className="text-yellow-500" />
                      Risks
                    </h3>
                    {expandedSections.risks ? (
                      <ChevronUp className="text-yellow-500" />
                    ) : (
                      <ChevronDown className="text-yellow-500" />
                    )}
                  </div>
                  {expandedSections.risks && (
                    <ul className="mt-4 space-y-3 pl-6">
                      {project.risks.map((risk, index) => (
                        <li key={index} className="text-gray-300 list-disc">
                          {risk}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Challenges */}
              {project.challenges && project.challenges.length > 0 && (
                <div className="mb-6">
                  <div
                    className="flex justify-between items-center cursor-pointer p-3 bg-gray-700 rounded-lg border border-yellow-600/30"
                    onClick={() => toggleSection("challenges")}
                  >
                    <h3 className="text-xl font-semibold flex items-center gap-2 text-yellow-400">
                      <AlertTriangle className="text-yellow-500" />
                      Challenges
                    </h3>
                    {expandedSections.challenges ? (
                      <ChevronUp className="text-yellow-500" />
                    ) : (
                      <ChevronDown className="text-yellow-500" />
                    )}
                  </div>
                  {expandedSections.challenges && (
                    <ul className="mt-4 space-y-3 pl-6">
                      {project.challenges.map((challenge, index) => (
                        <li key={index} className="text-gray-300 list-disc">
                          {challenge}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Updates */}
              {project.google_meet && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3 flex items-center gap-2 text-yellow-400">
                    <Calendar className="text-yellow-500" />
                    Update Schedule
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {project.google_meet.update && (
                      <div className="bg-gray-700 p-3 rounded-lg border border-yellow-600/30">
                        <p className="text-yellow-400 text-sm font-medium">
                          Updates
                        </p>
                        <p className="font-semibold text-white capitalize">
                          {project.google_meet.update}
                        </p>
                      </div>
                    )}
                    {project.google_meet.time && (
                      <div className="bg-gray-700 p-3 rounded-lg border border-yellow-600/30">
                        <p className="text-yellow-400 text-sm font-medium">
                          Time
                        </p>
                        <p className="font-semibold text-white">
                          {new Date(
                            project.google_meet.time
                          ).toLocaleTimeString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Investment Card */}
            <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-yellow-600/30 ">
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-yellow-400">
                <DollarSign className="text-yellow-500" />
                Invest in {project.title}
              </h2>
              <form onSubmit={handleInvestmentSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Investment Amount (AED)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={handleAmountChange}
                    className="w-full border border-gray-600 rounded-lg p-3 bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    Number of Downloads
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter estimated downloads"
                    value={downloads}
                    onChange={handleDownloadsChange}
                    className="w-full border border-gray-600 rounded-lg p-3 bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  />
                  <p className="text-gray-400 text-xs mt-1">
                    Estimated monthly downloads for profit calculation
                  </p>
                </div>

                <div className="bg-gray-700 p-4 rounded-lg border border-yellow-600/30">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-300">Your Contribution:</span>
                    <span className="font-semibold text-yellow-400">
                      {investPercent}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Profit Share:</span>
                    <span className="font-semibold text-yellow-400">
                      {profitShare}%
                    </span>
                  </div>
                  {monthlyProfit > 0 && (
                    <div className="flex justify-between mt-3 pt-3 border-t border-yellow-600/30">
                      <span className="text-gray-300">Monthly Profit:</span>
                      <span className="font-semibold text-green-400">
                        {monthlyProfit.toFixed(1)} AED
                      </span>
                    </div>
                  )}
                  <div className="text-xs text-gray-400 mt-2">
                    (after 100% equity)
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-gray-800 to-yellow-600 text-white font-bold py-3 rounded-lg hover:opacity-90 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!amount || numericAmount <= 0}
                >
                  Confirm Investment
                </button>
              </form>
            </div>

            {/* Financial Overview - Using stage_data */}
            {project.stage_data && (
              <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-yellow-600/30">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-yellow-400">
                  <TrendingUp className="text-yellow-500" />
                  Financial Overview
                </h2>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                      Stage Information
                    </h3>
                    <div className="space-y-2">
                      {project.stage_data.investment_amount && (
                        <div className="flex justify-between">
                          <span className="text-gray-300">
                            Investment Amount:
                          </span>
                          <span className="font-medium text-white">
                            {project.stage_data.investment_amount}
                          </span>
                        </div>
                      )}
                      {project.stage_data.launched_date && (
                        <div className="flex justify-between">
                          <span className="text-gray-300">Launched:</span>
                          <span className="font-medium text-white">
                            {new Date(
                              project.stage_data.launched_date
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {project.stage_data.launching_date && (
                        <div className="flex justify-between">
                          <span className="text-gray-300">Launch Date:</span>
                          <span className="font-medium text-white">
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
                        <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                          5 Year Projection
                        </h3>
                        <div className="space-y-2">
                          {project.stage_data.next_5_year_projection.map(
                            (item, index) => (
                              <div
                                key={index}
                                className="bg-gray-700 p-2 rounded"
                              >
                                <span className="text-gray-300 text-sm">
                                  {item}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {project.share_value && (
                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-yellow-400">
                        Share Value
                      </h3>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Value:</span>
                        <span className="font-semibold text-yellow-400">
                          {project.share_value}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {project.company_website && (
                  <a
                    href={project.company_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center w-full bg-gray-700 text-yellow-400 py-2 rounded-lg hover:bg-gray-600 transition-all font-medium"
                  >
                    Visit Website <ExternalLink size={16} className="ml-2" />
                  </a>
                )}
              </div>
            )}

            {/* Investors (Shareholders) */}
            {project.investors && project.investors.length > 0 && (
              <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-yellow-600/30">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-yellow-400">
                  <Users className="text-yellow-500" />
                  Investors
                </h2>
                <div className="space-y-4">
                  {project.investors.map((investor, index) => (
                    <div
                      key={index}
                      className="bg-gray-700 p-4 rounded-lg border border-yellow-600/30"
                    >
                      <div className="flex items-center gap-4 mb-3">
                        {investor.photo && (
                          <img
                            src={`/api/${investor.photo}`}
                            alt={investor.name}
                            className="w-14 h-14 rounded-full object-cover border-2 border-yellow-500/50 shadow-sm"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-white">
                            {investor.name}
                          </p>
                          {investor.share_percentage && (
                            <p className="text-sm text-gray-300">
                              Share: {investor.share_percentage}%
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-sm text-gray-300">
                        {investor.investment_amount && (
                          <p>
                            Amount:{" "}
                            {parseFloat(
                              investor.investment_amount
                            ).toLocaleString()}{" "}
                            AED
                          </p>
                        )}
                        {investor.email && (
                          <p className="truncate">Email: {investor.email}</p>
                        )}
                        {investor.phone && <p>Phone: {investor.phone}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Founder Information */}
            {project.founder && (
              <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-yellow-600/30">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-yellow-400">
                  <Users className="text-yellow-500" />
                  Founder
                </h2>
                <div className="bg-gray-700 p-4 rounded-lg border border-yellow-600/30">
                  <p className="font-semibold text-white mb-2">
                    {project.founder.full_name}
                  </p>
                  <div className="text-sm text-gray-300">
                    {project.founder.email && (
                      <p className="truncate">Email: {project.founder.email}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handleSave}
                className="flex-1 flex items-center justify-center gap-2 bg-gray-700 rounded-lg py-3 hover:bg-gray-600 transition-all text-gray-300 font-medium"
              >
                {saved ? (
                  <>
                    <BookmarkCheck size={18} /> Saved
                  </>
                ) : (
                  <>
                    <Bookmark size={18} /> Save
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectDetails;
