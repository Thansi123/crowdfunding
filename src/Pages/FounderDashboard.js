// src/components/FounderDashboard.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Briefcase,
  BarChart3,
  Users,
  LogOut,
  Eye,
  Edit3,
  TrendingUp,
  User,
  Calendar,
  ChevronRight,
  Search,
  Filter,
  MoreVertical,
  X,
  Target,
  PieChart,
  MapPin,
  Tag,
  Share2,
  Clock,
  Trash2, // ADDED: Import for delete functionality
} from "lucide-react";
import AuthApiService from "../api/AuthApiService";
import CreateProjectModal from "./CreateProjectModal";
// import EditProjectModal from "./EditProjectModal";
import FounderInvestorChat from "../components/FounderChat";
import { MessageSquare } from "lucide-react";
import AedIcon from "../components/AedIcon";
import FounderToPlatformChat from "../components/FounderToPlatformChat";

function FounderDashboard() {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showProjectDetails, setShowProjectDetails] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false); // ADDED: Delete modal state
  const [projectToDelete, setProjectToDelete] = useState(null); // ADDED: Project to delete state
  const [isDeleting, setIsDeleting] = useState(false); // ADDED: Delete loading state
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [showPlatformChatModal, setShowPlatformChatModal] = useState(false);
  const [showInvestorChatModal, setShowInvestorChatModal] = useState(false);
  const [dailyFinancials, setDailyFinancials] = useState([]);
  const [loadingFinancials, setLoadingFinancials] = useState(false);
  const [dailyForm, setDailyForm] = useState({ date: "", income: "", expense: "" });
  const [submittingDaily, setSubmittingDaily] = useState(false);
  const [collapsedMonths, setCollapsedMonths] = useState({});
  const [showChatMenu, setShowChatMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadUserData();
    loadProjects();
  }, []);

  const loadUserData = () => {
    const userData = sessionStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  };

  // Helpers for monthly grouping in Daily Financials
  const getDateOnly = (d) => {
    if (!d) return null;
    if (/^\d{4}-\d{2}-\d{2}/.test(d)) return d.slice(0, 10);
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return null;
    return dt.toISOString().slice(0, 10);
  };

  const getMonthKey = (dateStr) => {
    const d = getDateOnly(dateStr);
    if (!d) return "Unknown";
    // YYYY-MM
    return d.slice(0, 7);
  };

  const formatMonthLabel = (monthKey) => {
    if (!monthKey || monthKey === "Unknown") return "Unknown";
    const [y, m] = monthKey.split("-");
    const dt = new Date(Number(y), Number(m) - 1, 1);
    return dt.toLocaleString("en-US", { month: "long", year: "numeric" });
  };

  const groupedByMonth = React.useMemo(() => {
    const groups = {};
    (dailyFinancials || []).forEach((row) => {
      const key = getMonthKey(row.date || row.created_at);
      if (!groups[key]) groups[key] = [];
      groups[key].push(row);
    });
    // Sort months desc and entries desc by date
    const monthKeys = Object.keys(groups).sort((a, b) => String(b).localeCompare(String(a)));
    return monthKeys.map((mk) => {
      const items = groups[mk].slice().sort((a, b) => {
        const da = getDateOnly(a.date || a.created_at) || "";
        const db = getDateOnly(b.date || b.created_at) || "";
        return String(db).localeCompare(String(da));
      });
      const totals = items.reduce(
        (acc, it) => {
          acc.income += Number(it.income || 0);
          acc.expense += Number(it.expense || 0);
          return acc;
        },
        { income: 0, expense: 0 }
      );
      return { key: mk, label: formatMonthLabel(mk), items, totals };
    });
  }, [dailyFinancials]);

  const overallTotals = React.useMemo(() => {
    return (dailyFinancials || []).reduce(
      (acc, it) => {
        acc.income += Number(it.income || 0);
        acc.expense += Number(it.expense || 0);
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [dailyFinancials]);

  const toggleMonth = (mk) => {
    setCollapsedMonths((p) => ({ ...p, [mk]: !p[mk] }));
  };

  useEffect(() => {
    const fetchDaily = async () => {
      if (!showProjectDetails || !selectedProject) return;
      const pid = selectedProject.project_id || selectedProject.id;
      if (!pid) return;
      try {
        setLoadingFinancials(true);
        const res = await AuthApiService.founderGetDailyFinancials(pid);
        const list = res?.financials || res?.data || res || [];
        setDailyFinancials(Array.isArray(list) ? list : []);
      } catch (e) {
        console.error("Failed to load daily financials:", e);
        setDailyFinancials([]);
      } finally {
        setLoadingFinancials(false);
      }
    };
    fetchDaily();
  }, [showProjectDetails, selectedProject]);

  const handleDailyFormChange = (field, value) => {
    setDailyForm((p) => ({ ...p, [field]: value }));
  };

  const submitDailyFinancial = async () => {
    if (!selectedProject) return;
    const pid = selectedProject.project_id || selectedProject.id;
    if (!dailyForm.date) return alert("Please select a date");
    try {
      setSubmittingDaily(true);
      const payload = {
        date: dailyForm.date,
        income: Number(dailyForm.income || 0),
        expense: Number(dailyForm.expense || 0),
        project_id: pid,
      };
      const res = await AuthApiService.founderAddFinancials(payload);
      if (res?.status === false) throw new Error(res.message || "Failed");
      const newDaily = res?.daily || payload;
      setDailyFinancials((prev) => [newDaily, ...prev]);
      setDailyForm({ date: "", income: "", expense: "" });
      alert(res?.message || "Daily financials added successfully");
    } catch (e) {
      alert(e.message || "Failed to add daily financials");
    } finally {
      setSubmittingDaily(false);
    }
  };

  const loadProjects = async () => {
    try {
      setIsLoading(true);

      const userData = sessionStorage.getItem("user");
      let userEmail = null;

      if (userData) {
        try {
          const user = JSON.parse(userData);
          userEmail = user.email;
          console.log("📧 Loading projects for:", userEmail);
        } catch (error) {
          console.error("Failed to parse user data:", error);
        }
      }

      const response = await AuthApiService.getProjects(userEmail);
      const projectsArray = response.projects || response.data || [];

      console.log("🔍 Projects API Response:", response);
      console.log("🔍 Individual Projects:", projectsArray);
      projectsArray.forEach((project, index) => {
        console.log(`Project ${index}:`, {
          id: project.id,
          project_id: project.project_id,
          title: project.title,
          allKeys: Object.keys(project),
        });
      });

      setProjects(projectsArray);

      console.log(`✅ Loaded ${projectsArray.length} projects`);
    } catch (error) {
      console.error("Failed to load projects:", error);
      if (error.message.includes("No projects found")) {
        setProjects([]);
      } else {
        console.error("Project loading error:", error.message);
        setProjects([]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await AuthApiService.logout();
      sessionStorage.removeItem("user");
      sessionStorage.removeItem("isLoggedIn");
      window.dispatchEvent(new Event("authChange"));
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      navigate("/login");
    }
  };

  const handleProjectCreated = () => {
    setShowCreateModal(false);
    loadProjects();
  };

  const handleProjectUpdated = () => {
    setShowEditModal(false);
    loadProjects();
  };

  const handleViewDetails = (project) => {
    setSelectedProject(project);
    setShowProjectDetails(true);
  };

  const handleEditProject = (project, e) => {
    if (e) e.stopPropagation();
    setSelectedProject(project);
    setShowEditModal(true);
  };

  const handleViewProject = (project, e) => {
    if (e) e.stopPropagation();
    alert(
      `👁️ View Project: ${project.title}\n\nFull view functionality will be implemented soon.`
    );
  };

  // ADDED: Delete project handler functions
  const handleDeleteProject = async (project, e) => {
    if (e) e.stopPropagation();
    setProjectToDelete(project);
    setShowDeleteModal(true);
  };

  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;

    try {
      setIsDeleting(true);

      // Use project_id from the project object
      const projectId = projectToDelete.project_id || projectToDelete.id;

      if (!projectId) {
        throw new Error("Project ID not found");
      }

      console.log("🗑️ Deleting project with ID:", projectId);

      await AuthApiService.deleteProject(projectId);

      // Remove project from local state
      setProjects((prevProjects) =>
        prevProjects.filter((p) => (p.project_id || p.id) !== projectId)
      );

      setShowDeleteModal(false);
      setProjectToDelete(null);

      // Show success message
      alert(`✅ Project "${projectToDelete.title}" deleted successfully!`);
    } catch (error) {
      console.error("❌ Failed to delete project:", error);
      alert(`❌ Failed to delete project: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDeleteProject = () => {
    setShowDeleteModal(false);
    setProjectToDelete(null);
  };

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      activeFilter === "all" || project.status === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    totalProjects: projects.length,
    activeProjects: projects.filter((p) => p.status === "active").length,
    totalInvestors: projects.reduce(
      (sum, project) => sum + (project.investors_count || 0),
      0
    ),
    totalFunding: projects.reduce(
      (sum, project) => sum + (parseFloat(project.fund_raising_amount) || 0),
      0
    ),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-yellow-200 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-200 rounded-full blur-3xl opacity-20 animate-pulse delay-1000"></div>
      </div>

      {/* Header */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative mt-10 sm:mt-14 md:mt-20">
        <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200 mb-4">
          <div className=" px-2 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-300">
                    <Briefcase className="h-6 w-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <h1 className=" md:text-xl sm:text-lg text-md lg:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                    Founder Dashboard
                  </h1>
                </div>
              </div>

              <div className="flex items-center sm:spce-x-2 space-x-1 md:space-x-4">
                <div className="text-right">
                  <p className="text-xs sm:text-sm text-gray-600">
                    Welcome back,
                  </p>
                  <p className="font-semibold text-sm sm:text-md  text-gray-900">
                    {user?.name || "Founder"}
                  </p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold shadow-lg">
                  <User size={20} />
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-all duration-300 group"
                >
                  <LogOut
                    size={18}
                    className="group-hover:scale-110 transition-transform"
                  />
                  <span className="font-medium hidden md:block text-red-500">
                    Logout
                  </span>
                </button>
              </div>
            </div>
          </div>
        </header>
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Total Projects
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalProjects}
                </p>
                <p className="text-xs text-green-500 flex items-center mt-1">
                  <TrendingUp size={12} className="mr-1" />
                  +2 this month
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Briefcase className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Active Projects
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.activeProjects}
                </p>
                <p className="text-xs text-blue-500 flex items-center mt-1">
                  <BarChart3 size={12} className="mr-1" />
                  {Math.round(
                    (stats.activeProjects / stats.totalProjects) * 100
                  ) || 0}
                  % active
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <BarChart3 className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Total Investors
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.totalInvestors}
                </p>
                <p className="text-xs text-purple-500 flex items-center mt-1">
                  <Users size={12} className="mr-1" />
                  +5 this week
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-xl">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  Total Funding
                </p>
                <p className="text-3xl font-bold text-gray-900 flex items-center">
                  <AedIcon className="w-5 h-5 mr-1" />{" "}
                  {stats.totalFunding.toLocaleString()}
                </p>
                <p className="text-xs text-yellow-500 flex items-center mt-1">
                  +<AedIcon className="w-3 h-3 mx-1" /> 12.5K raised
                </p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-xl">
                <AedIcon className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Projects Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  My Projects
                </h2>
                <p className="text-gray-600 text-sm mt-1">
                  Manage and track all your fundraising projects
                </p>
              </div>

              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search projects..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 bg-white/50 backdrop-blur-sm transition-all duration-300 w-full sm:w-64"
                  />
                </div>

                {/* Filter Dropdown */}
                <div className="relative">
                  <select
                    value={activeFilter}
                    onChange={(e) => setActiveFilter(e.target.value)}
                    className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 bg-white/50 backdrop-blur-sm transition-all duration-300 w-full sm:w-auto"
                  >
                    <option value="all">All Projects</option>
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="completed">Completed</option>
                  </select>
                  <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
                </div>

                {/* Create Project Button */}
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center space-x-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 group whitespace-nowrap"
                >
                  <Plus
                    size={20}
                    className="group-hover:rotate-90 transition-transform duration-300"
                  />
                  <span>New Project</span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-yellow-500 border-t-transparent mx-auto mb-4"></div>
                <p className="text-gray-600 text-lg">
                  Loading your projects...
                </p>
                <p className="text-gray-500 text-sm">
                  Getting everything ready for you
                </p>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <Briefcase className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  No projects found
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  {searchTerm || activeFilter !== "all"
                    ? "No projects match your search criteria. Try adjusting your filters."
                    : "Start your journey by creating your first fundraising project."}
                </p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 inline-flex items-center space-x-2"
                >
                  <Plus size={20} />
                  <span>Create Your First Project</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProjects.map((project, index) => (
                  <div
                    key={project.project_id || project.id || index}
                    className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2 group cursor-pointer"
                    style={{ animationDelay: `${index * 100}ms` }}
                    onClick={() => handleViewDetails(project)}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 text-lg group-hover:text-yellow-600 transition-colors duration-300 line-clamp-1">
                          {project.title || "Untitled Project"}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                          {project.description || "No description available"}
                        </p>
                      </div>
                      <button
                        className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors duration-300"
                        onClick={(e) => {
                          e.stopPropagation();
                          alert(
                            `⚙️ Project Options for: ${project.title}\n\nMore options coming soon...`
                          );
                        }}
                      >
                        <MoreVertical size={16} />
                      </button>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">
                          Funding Goal
                        </span>
                        <span className="font-semibold text-gray-900 flex items-center">
                          <AedIcon className="w-4 h-4 mr-1" />
                          {parseInt(
                            project.fund_raising_amount || 0
                          ).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Status</span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            project.status === "active"
                              ? "bg-green-100 text-green-800"
                              : project.status === "draft"
                              ? "bg-yellow-100 text-yellow-800"
                              : project.status === "completed"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {project.status?.charAt(0).toUpperCase() +
                            project.status?.slice(1) || "Draft"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Created</span>
                        <span className="text-sm text-gray-700 flex items-center">
                          <Calendar size={12} className="mr-1" />
                          {project.created_at
                            ? new Date(project.created_at).toLocaleDateString()
                            : new Date().toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>Progress</span>
                        <span>{project.progress || 65}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-2 rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${project.progress || 65}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* UPDATED: Project card actions with delete button */}
                    <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                      <div className="flex space-x-2">
                        <button
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 group/delete"
                          onClick={(e) => handleDeleteProject(project, e)}
                        >
                          <Trash2
                            size={16}
                            className="group-hover/delete:scale-110"
                          />
                        </button>
                        <button
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-300 group/view"
                          onClick={(e) => handleViewProject(project, e)}
                        >
                          {/* <Eye
                            size={16}
                            className="group-hover/view:scale-110"
                          /> */}
                        </button>
                        <button
                          className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all duration-300 group/edit"
                          onClick={(e) => handleEditProject(project, e)}
                        >
                          {/* <Edit3
                            size={16}
                            className="group-hover/edit:scale-110"
                          /> */}
                        </button>
                      </div>
                      <button
                        className="flex items-center space-x-1 text-yellow-600 hover:text-yellow-700 font-medium text-sm group/action"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewDetails(project);
                        }}
                      >
                        <span>View Details</span>
                        <ChevronRight
                          size={16}
                          className="group-hover/action:translate-x-1 transition-transform duration-300"
                        />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <CreateProjectModal
          onClose={() => setShowCreateModal(false)}
          onProjectCreated={handleProjectCreated}
        />
      )}

      {/* Edit Project Modal
      {showEditModal && selectedProject && (
        <EditProjectModal
          project={selectedProject}
          onClose={() => setShowEditModal(false)}
          onProjectUpdated={handleProjectUpdated}
        />
      )} */}

      {/* ADDED: Delete Confirmation Modal */}
      {showDeleteModal && projectToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform animate-scale-in">
            <div className="text-center">
              {/* Warning Icon */}
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <Trash2 className="h-8 w-8 text-red-600" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Delete Project?
              </h3>

              <p className="text-gray-600 mb-6">
                Are you sure you want to delete{" "}
                <strong>"{projectToDelete.title}"</strong>? This action cannot
                be undone and all project data will be permanently removed.
              </p>

              <div className="flex space-x-3">
                <button
                  onClick={cancelDeleteProject}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteProject}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center space-x-2"
                >
                  {isDeleting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-4">
                ⚠️ This action is permanent and cannot be reversed.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Project Details Modal - FIXED LAYOUT */}
      {showProjectDetails && selectedProject && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="relative bg-gradient-to-r from-yellow-500 to-yellow-600 p-6 text-white flex-shrink-0">
              <div className="flex justify-between items-start">
                <div className="flex-1 mr-8">
                  <h2 className="text-2xl font-bold mb-1 drop-shadow-sm line-clamp-1">
                    {selectedProject.title || "Untitled Project"}
                  </h2>
                  <p className="text-yellow-100 text-sm opacity-90 line-clamp-1">
                    {selectedProject.subtitle || "No subtitle provided"}
                  </p>
                </div>
                <button
                  onClick={() => setShowProjectDetails(false)}
                  className="flex-shrink-0 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 backdrop-blur-sm"
                >
                  <X size={16} className="text-white" />
                </button>
              </div>

              {/* Status Badge */}
              <div className="absolute -bottom-3 left-6">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold shadow-lg ${
                    selectedProject.status === "active"
                      ? "bg-green-500 text-white"
                      : selectedProject.status === "draft"
                      ? "bg-yellow-500 text-white"
                      : selectedProject.status === "completed"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-500 text-white"
                  }`}
                >
                  {selectedProject.status
                    ? selectedProject.status.charAt(0).toUpperCase() +
                      selectedProject.status.slice(1)
                    : "Draft"}
                </span>
              </div>
            </div>

            {/* Content - Scrollable Area */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content - 2/3 width */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Description Card */}
                  <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center text-base">
                      <Briefcase size={18} className="mr-2 text-yellow-600" />
                      Project Description
                    </h3>
                    <p className="text-gray-700 leading-relaxed text-sm">
                      {selectedProject.description ||
                        "No description available for this project."}
                    </p>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Funding Goal */}
                    <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4 border border-yellow-200">
                      <div className="flex items-center mb-2">
                        <Target size={16} className="text-yellow-600 mr-2" />
                        <h4 className="font-semibold text-gray-900 text-sm">
                          Funding Goal
                        </h4>
                      </div>
                      <p className="text-xl font-bold text-gray-900 mb-1">
                        <span className="inline-flex items-center">
                          <AedIcon className="w-5 h-5 mr-1" />{" "}
                          {parseInt(
                            selectedProject.fund_raising_amount || 0
                          ).toLocaleString()}
                        </span>
                      </p>
                      <p className="text-xs text-yellow-700">
                        Total amount needed
                      </p>
                    </div>

                    {/* Progress */}
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                      <div className="flex items-center mb-2">
                        <PieChart size={16} className="text-blue-600 mr-2" />
                        <h4 className="font-semibold text-gray-900 text-sm">
                          Progress
                        </h4>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold text-gray-900">
                            {selectedProject.progress || 0}%
                          </span>
                          <div className="w-16 bg-white rounded-full h-2 shadow-inner">
                            <div
                              className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out"
                              style={{
                                width: `${selectedProject.progress || 0}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                        <p className="text-xs text-blue-700">
                          Towards funding goal
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Additional Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Investors */}
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                      <div className="flex items-center mb-2">
                        <Users size={14} className="text-green-600 mr-2" />
                        <h4 className="font-semibold text-gray-900 text-sm">
                          Investors
                        </h4>
                      </div>
                      <p className="text-xl font-bold text-gray-900">
                        {selectedProject.investors_count || 0}
                      </p>
                      <p className="text-xs text-green-700">Active investors</p>
                    </div>

                    {/* Timeline */}
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                      <div className="flex items-center mb-2">
                        <Calendar size={14} className="text-purple-600 mr-2" />
                        <h4 className="font-semibold text-gray-900 text-sm">
                          Created
                        </h4>
                      </div>
                      <p className="text-sm font-bold text-gray-900">
                        {selectedProject.created_at
                          ? new Date(
                              selectedProject.created_at
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "Not specified"}
                      </p>
                      <p className="text-xs text-purple-700">
                        Project start date
                      </p>
                    </div>
                  </div>
                  {/* Daily Financials */}
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 flex items-center text-base">
                      <BarChart3 size={18} className="mr-2 text-yellow-600" />
                      Daily Financials
                    </h3>
                    <div className="text-xs">
                      <span className="mr-3 text-green-700 bg-green-50 border border-green-200 px-2 py-1 rounded">Income: <strong>{overallTotals.income.toLocaleString()}</strong></span>
                      <span className="text-red-700 bg-red-50 border border-red-200 px-2 py-1 rounded">Expense: <strong>{overallTotals.expense.toLocaleString()}</strong></span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                    <input
                      type="date"
                      value={dailyForm.date}
                      onChange={(e) => handleDailyFormChange("date", e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                    <input
                      type="number"
                      placeholder="Income (AED)"
                      value={dailyForm.income}
                      onChange={(e) => handleDailyFormChange("income", e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                    <input
                      type="number"
                      placeholder="Expense (AED)"
                      value={dailyForm.expense}
                      onChange={(e) => handleDailyFormChange("expense", e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div className="mb-4">
                    <button
                      onClick={submitDailyFinancial}
                      disabled={submittingDaily}
                      className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm"
                    >
                      {submittingDaily ? 'Saving...' : 'Add Entry'}
                    </button>
                  </div>
                  {loadingFinancials ? (
                    <div className="text-gray-600 text-sm">Loading daily records...</div>
                  ) : dailyFinancials.length === 0 ? (
                    <div className="text-gray-600 text-sm">No daily records yet.</div>
                  ) : (
                    <div className="space-y-3">
                      {groupedByMonth.map((group) => (
                        <div key={group.key} className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => toggleMonth(group.key)}
                            className="w-full flex items-center justify-between px-4 py-2 bg-gray-50 hover:bg-gray-100"
                          >
                            <span className="flex items-center gap-2 font-medium text-gray-800">
                              <ChevronRight
                                size={16}
                                className={`${collapsedMonths[group.key] ? '' : 'rotate-90'} transition-transform text-gray-500`}
                              />
                              {group.label}
                            </span>
                            <span className="text-xs text-gray-600">
                              <span className="mr-3 text-green-700">Income: <strong>{group.totals.income.toLocaleString()}</strong></span>
                              <span className="text-red-700">Expense: <strong>{group.totals.expense.toLocaleString()}</strong></span>
                            </span>
                          </button>
                          {!collapsedMonths[group.key] && (
                            <div className="overflow-x-auto">
                              <table className="w-full text-sm table-fixed">
                                <thead className="bg-gray-50">
                                  <tr>
                                    <th className="px-3 py-2 text-left text-gray-600 w-4/12">Date</th>
                                    <th className="px-3 py-2 text-right text-gray-600 w-4/12">Income</th>
                                    <th className="px-3 py-2 text-right text-gray-600 w-4/12">Expense</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                  {group.items.map((row, idx) => (
                                    <tr key={idx}>
                                      <td className="px-3 py-2 text-gray-900 whitespace-nowrap">{(row.date || row.created_at || '').toString().slice(0,10)}</td>
                                      <td className="px-3 py-2 text-right text-green-700 whitespace-nowrap">
                                        <span className="inline-flex items-center justify-end">
                                          <AedIcon className="w-3 h-3 mr-1" />
                                          {`${Number(row.income || 0).toLocaleString()}`}
                                        </span>
                                      </td>
                                      <td className="px-3 py-2 text-right text-red-700 whitespace-nowrap">
                                        <span className="inline-flex items-center justify-end">
                                          <AedIcon className="w-3 h-3 mr-1" />
                                          {`${Number(row.expense || 0).toLocaleString()}`}
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                </div>

                

                {/* Sidebar - 1/3 width */}
                <div className="space-y-4">
                  {/* Quick Actions Card */}
                  <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                      Quick Actions
                    </h3>
                    <div className="space-y-2">
                      {/* <button
                        onClick={() => {
                          setShowProjectDetails(false);
                          setTimeout(
                            () => handleEditProject(selectedProject),
                            100
                          );
                        }}
                        className="w-full flex items-center justify-center space-x-2 bg-yellow-500 text-white py-2 px-3 rounded-lg font-semibold hover:bg-yellow-600 transition-all duration-300 transform hover:scale-105 text-sm"
                      >
                        <Edit3 size={14} />
                        <span>Edit Project</span>
                      </button> */}
                      <button
                        onClick={() => handleViewProject(selectedProject)}
                        className="w-full flex items-center justify-center space-x-2 bg-blue-500 text-white py-2 px-3 rounded-lg font-semibold hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 text-sm"
                      >
                        <Eye size={14} />
                        <span>View Public Page</span>
                      </button>
                      <button
                        onClick={() =>
                          alert("Share functionality coming soon!")
                        }
                        className="w-full flex items-center justify-center space-x-2 bg-green-500 text-white py-2 px-3 rounded-lg font-semibold hover:bg-green-600 transition-all duration-300 transform hover:scale-105 text-sm"
                      >
                        <Share2 size={14} />
                        <span>Share Project</span>
                      </button>
                      {/* ADDED: Delete button in project details */}
                      <button
                        onClick={() => {
                          setShowProjectDetails(false);
                          setTimeout(
                            () => handleDeleteProject(selectedProject),
                            100
                          );
                        }}
                        className="w-full flex items-center justify-center space-x-2 bg-red-500 text-white py-2 px-3 rounded-lg font-semibold hover:bg-red-600 transition-all duration-300 transform hover:scale-105 text-sm"
                      >
                        <Trash2 size={14} />
                        <span>Delete Project</span>
                      </button>
                    </div>
                  </div>

                  {/* Project Details Card */}
                  {/* Project Details Card */}
                  <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                      Project Details
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 flex items-center">
                          <Tag size={12} className="mr-1" />
                          Category
                        </span>
                        <span className="text-xs font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded">
                          {selectedProject.category ||
                            selectedProject.subCategory ||
                            "Not specified"}
                        </span>
                      </div>

                      {/* FIXED: Share Value Section */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600 flex items-center">
                            <AedIcon size={12} className="mr-1" />
                            Current Share Value
                          </span>
                          <span className="text-xs font-medium text-gray-900 flex items-center">
                            {selectedProject.share_value?.current ? (
                              <>
                                <AedIcon className="w-3 h-3 mr-1" />
                                {selectedProject.share_value.current}
                              </>
                            ) : (
                              "Not set"
                            )}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">
                            After 1 Year
                          </span>
                          <span className="text-xs font-medium text-gray-900 flex items-center">
                            {selectedProject.share_value
                              ?.current_after_1_year ? (
                              <>
                                <AedIcon className="w-3 h-3 mr-1" />
                                {
                                  selectedProject.share_value
                                    .current_after_1_year
                                }
                              </>
                            ) : (
                              "Not set"
                            )}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">
                            After 5 Years
                          </span>
                          <span className="text-xs font-medium text-gray-900 flex items-center">
                            {selectedProject.share_value
                              ?.current_after_5_years ? (
                              <>
                                <AedIcon className="w-3 h-3 mr-1" />
                                {
                                  selectedProject.share_value
                                    .current_after_5_years
                                }
                              </>
                            ) : (
                              "Not set"
                            )}
                          </span>
                        </div>
                      </div>
                      {/* END FIXED SECTION */}

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 flex items-center">
                          <TrendingUp size={12} className="mr-1" />
                          Profit Sharing
                        </span>
                        <span className="text-xs font-medium text-gray-900">
                          {selectedProject.profit_sharing || "Not specified"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-600 flex items-center">
                          <MapPin size={12} className="mr-1" />
                          Location
                        </span>
                        <span className="text-xs font-medium text-gray-900">
                          {selectedProject.location || "Not specified"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Performance Metrics */}
                  <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm">
                      Performance
                    </h3>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">Views</span>
                        <span className="text-xs font-medium text-gray-900">
                          {selectedProject.views || "0"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">
                          Interested Investors
                        </span>
                        <span className="text-xs font-medium text-gray-900">
                          {selectedProject.interested_investors || "0"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-600">
                          Success Rate
                        </span>
                        <span className="text-xs font-medium text-green-600">
                          {selectedProject.success_rate || "0%"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            

            {/* Footer - Always Visible */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center flex-shrink-0">
              <div className="flex items-center space-x-2 text-gray-600">
                <Clock size={12} />
                <span className="text-xs">
                  Updated:{" "}
                  {selectedProject.updated_at
                    ? new Date(selectedProject.updated_at).toLocaleDateString()
                    : "Recently"}
                </span>
              </div>
              <div className="flex space-x-2">
                {/* <button
                  onClick={() => setShowProjectDetails(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium rounded-lg transition-all duration-300 hover:bg-gray-100 text-sm"
                >
                  Close
                </button> */}
                {/* <button
                  onClick={() => {
                    setShowProjectDetails(false);
                    setTimeout(() => handleEditProject(selectedProject), 100);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-medium rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 transform hover:scale-105 text-sm"
                >
                  Edit Project
                </button> */}
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="fixed bottom-4 sm:bottom-6 md:bottom-8 right-4 sm:right-6 md:right-8 z-50">
        {/* Backdrop when menu is open */}
        {showChatMenu && (
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm -z-10"
            onClick={() => setShowChatMenu(false)}
          />
        )}

        {/* Chat Options - Expanded Menu */}
        <div
          className={`absolute bottom-16 sm:bottom-20 right-0 mb-2 sm:mb-4 transition-all duration-300 ease-out ${
            showChatMenu
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-4 pointer-events-none"
          }`}
        >
          <div className="flex flex-col gap-2 sm:gap-3">
            {/* 🟡 Platform Chat Option */}
            <button
              onClick={() => {
                setShowPlatformChatModal(true);
                setShowChatMenu(false);
              }}
              className="group flex items-center gap-2 sm:gap-3 bg-white hover:bg-yellow-50 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border-2 border-yellow-200 hover:border-yellow-400 min-w-[200px] sm:min-w-[240px]"
            >
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-yellow-400/50 transition-shadow">
                  <MessageSquare
                    size={18}
                    className="sm:w-5 sm:h-5 text-white"
                  />
                </div>
                <span className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-yellow-600 text-white text-[10px] sm:text-xs font-bold rounded-full flex items-center justify-center border-2 border-white shadow-md">
                  P
                </span>
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="font-bold text-gray-800 text-sm sm:text-base truncate">
                  Platform Support
                </p>
                <p className="text-xs sm:text-sm text-gray-500 truncate">
                  Chat with admin team
                </p>
              </div>
              <ChevronRight
                size={16}
                className="sm:w-5 sm:h-5 text-yellow-600 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
              />
            </button>

            {/* 🔵 Investor Chat Option */}
            <button
              onClick={() => {
                setShowInvestorChatModal(true);
                setShowChatMenu(false);
              }}
              className="group flex items-center gap-2 sm:gap-3 bg-white hover:bg-blue-50 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border-2 border-blue-200 hover:border-blue-400 min-w-[200px] sm:min-w-[240px]"
            >
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-blue-400/50 transition-shadow">
                  <Users size={18} className="sm:w-5 sm:h-5 text-white" />
                </div>
                <span className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-blue-600 text-white text-[10px] sm:text-xs font-bold rounded-full flex items-center justify-center border-2 border-white shadow-md">
                  I
                </span>
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="font-bold text-gray-800 text-sm sm:text-base truncate">
                  Investor Chat
                </p>
                <p className="text-xs sm:text-sm text-gray-500 truncate">
                  Talk with investors
                </p>
              </div>
              <ChevronRight
                size={16}
                className="sm:w-5 sm:h-5 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
              />
            </button>
          </div>
        </div>

        {/* Main Chat Toggle Button */}
        <button
          onClick={() => setShowChatMenu(!showChatMenu)}
          className={`w-14 h-14 sm:w-16 sm:h-16 md:w-[72px] md:h-[72px] rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110 flex items-center justify-center group relative ${
            showChatMenu
              ? "bg-gradient-to-br from-red-500 to-red-600 rotate-45"
              : "bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600"
          }`}
          title={showChatMenu ? "Close menu" : "Open chat menu"}
        >
          {/* Animated Icon */}
          {showChatMenu ? (
            <X
              size={24}
              className="sm:w-7 sm:h-7 md:w-8 md:h-8 text-white transition-transform group-hover:rotate-90"
            />
          ) : (
            <MessageSquare
              size={24}
              className="sm:w-7 sm:h-7 md:w-8 md:h-8 text-white animate-pulse"
            />
          )}

          {/* Notification Badge (Optional - for unread messages) */}

          {/* Ripple Effect */}
          <span className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-20 transition-opacity"></span>
        </button>

        {/* Tooltip - Desktop Only */}
        {!showChatMenu && (
          <div className="hidden lg:block absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="bg-gray-900 text-white text-xs sm:text-sm px-3 py-2 rounded-lg whitespace-nowrap shadow-xl">
              Click to open chat options
              <div className="absolute top-full right-4 -mt-1 border-4 border-transparent border-t-gray-900"></div>
            </div>
          </div>
        )}
      </div>

      {showPlatformChatModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-[100] animate-fade-in">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-7xl h-[95vh] sm:h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header - Yellow Theme */}
            <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 p-4 sm:p-6 text-white flex justify-between items-center flex-shrink-0">
              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                <MessageSquare
                  size={24}
                  className="sm:w-7 sm:h-7 flex-shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold truncate">
                    Platform Support
                  </h2>
                  <p className="text-yellow-100 text-xs sm:text-sm truncate">
                    Chat with EternalShares team
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPlatformChatModal(false)}
                className="w-8 h-8 sm:w-10 sm:h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 flex-shrink-0 ml-2"
              >
                <X size={18} className="sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Chat Component - Platform */}
            <div className="flex-1 overflow-hidden">
              <FounderToPlatformChat
                currentUserEmail={user?.email}
                currentUserName={user?.name || "Founder"}
              />
            </div>
          </div>
        </div>
      )}

      {/* 🔵 Investor Chat Modal */}
      {showInvestorChatModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-[100] animate-fade-in">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-7xl h-[95vh] sm:h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header - Blue Theme */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 sm:p-6 text-white flex justify-between items-center flex-shrink-0">
              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                <Users size={24} className="sm:w-7 sm:h-7 flex-shrink-0" />
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl md:text-2xl font-bold truncate">
                    Investor Messages
                  </h2>
                  <p className="text-blue-100 text-xs sm:text-sm truncate">
                    Chat with your investors
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowInvestorChatModal(false)}
                className="w-8 h-8 sm:w-10 sm:h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 flex-shrink-0 ml-2"
              >
                <X size={18} className="sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Chat Component - Investor */}
            <div className="flex-1 overflow-hidden">
              <FounderInvestorChat
                currentUserEmail={user?.email}
                currentUserName={user?.name || "Founder"}
              />
            </div>
          </div>
        </div>
      )}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

export default FounderDashboard;
