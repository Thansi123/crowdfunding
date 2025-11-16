import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, Users } from "lucide-react";
import banner from "../assets/banner-image.jpg";
import axios from "axios";
import AedIcon from "../components/AedIcon";

function Projects() {
  const getFileUrl = (filePath) => {
    if (!filePath) return null;
    if (filePath.startsWith("http://") || filePath.startsWith("https://")) return filePath;

    let cleanPath = filePath.startsWith("/") ? filePath.substring(1) : filePath;
    const isDev = process.env.NODE_ENV !== "production";

    if (isDev) return `/api/${cleanPath}`;

    const backendBase = process.env.REACT_APP_BACKEND_URL || "";
    const baseUrl = backendBase.endsWith("/") ? backendBase.slice(0, -1) : backendBase;
    return `${baseUrl}/api/${cleanPath}`;
  };

  const [loading, setLoading] = useState(true);
  const [allProjects, setAllProjects] = useState([]);
  const [projectStatuses, setProjectStatuses] = useState({});
  const [projectInvestors, setProjectInvestors] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const Projects = await axios.get("/projects/all");
        setAllProjects(Projects.data.projects || []);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, []);

  useEffect(() => {
    const fetchStatuses = async () => {
      if (allProjects.length === 0) return;

      const statuses = {};
      for (const p of allProjects) {
        try {
          const res = await axios.get(`/home/project/status`, {
            params: { project_id: p.project_id },
          });
          statuses[p.project_id] = res.data;
        } catch {
          statuses[p.project_id] = {
            total_amount_raised: 0,
            total_amount_raising: p.fund_raising_amount || 0,
          };
        }
      }

      setProjectStatuses(statuses);
    };

    fetchStatuses();
  }, [allProjects]);

  useEffect(() => {
    const fetchInvestors = async () => {
      if (allProjects.length === 0) return;

      const investors = {};
      for (const p of allProjects) {
        try {
          const res = await axios.get(`/home/project/investors`, {
            params: { project_id: p.project_id },
          });
          investors[p.project_id] = res.data.total_investors || 0;
        } catch {
          investors[p.project_id] = 0;
        }
      }

      setProjectInvestors(investors);
    };

    fetchInvestors();
  }, [allProjects]);

  const handleProjectClick = (p) => navigate(`/project-details/${p.project_id}`);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin h-12 w-12 rounded-full border-b-2 border-yellow-500 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading Projects...</p>
      </div>
    </div>
  );

  return (
    <section className="p-4 sm:p-6 lg:p-10 bg-gray-50 mt-16">
     

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
        {allProjects.length > 0 ? (
          allProjects.map((p, index) => {
            const status = projectStatuses[p.project_id] || {};
            const investors = projectInvestors[p.project_id] ?? 0;

            const raised = parseFloat(status.total_amount_raised) || 0;
            const goal = parseFloat(status.total_amount_raising) || parseFloat(p.fund_raising_amount) || 1;
            const percent = Math.min((raised / goal) * 100, 100);

            const bannerUrl = p.banner_path ? getFileUrl(p.banner_path) : banner;
            const logoUrl = p.logo_path ? getFileUrl(p.logo_path) : null;

            return (
              <div
                key={p.project_id || index}
                className="bg-white shadow-lg rounded-xl overflow-hidden hover:shadow-2xl transition duration-300 flex flex-col"
              >
                {/* Banner */}
                <div className="relative w-full bg-gray-100" style={{ paddingBottom: "33%" }}>
                  <img
                    src={bannerUrl}
                    onError={(e) => (e.target.src = banner)}
                    className="absolute inset-0 w-full h-full object-cover opacity-80"
                    loading="lazy"
                    alt="Project Banner"
                  />

                  {/* Logo */}
                  {logoUrl && (
                    <div className="absolute right-6 bottom-0 transform translate-y-1/2 w-24 h-24 bg-white rounded-full shadow-2xl overflow-hidden flex items-center justify-center z-10">
                      <img
                      alt=""
                        src={logoUrl}
                        className="w-full h-full object-contain p-3"
                        loading="lazy"
                        onError={(e) => (e.target.style.display = "none")}
                      />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4 sm:p-5 flex flex-col flex-grow pt-12">
                  {/* Title + Verified Badge */}
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 line-clamp-2">
                      {p.title}
                    </h3>
                  </div>

                  {/* Category & Stage */}
                  <p className="text-xs text-gray-500 mb-3">
                    {p.category || "No category"} • {p.stage_of_project || "N/A"}
                  </p>

                  {/* Investors under title */}
                  <p className="text-sm text-gray-700 flex items-center gap-1 mb-3 font-medium">
                    <Users size={14} className="text-yellow-600" />
                    {investors} {investors === 1 ? "Investor" : "Investors"}
                  </p>

                  {/* Funding */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <p className="text-gray-600 flex items-center gap-1">
                        Raised: <AedIcon /> <span className="font-semibold">{raised.toLocaleString()}</span>
                      </p>
                      <p className="text-gray-600 flex items-center gap-1">
                        Goal: <AedIcon /> <span className="font-semibold">{goal.toLocaleString()}</span>
                      </p>
                    </div>

                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-yellow-500 h-2 rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 text-right font-medium">
                      {percent.toFixed(1)}% Funded
                    </p>
                  </div>

                  {/* Extra Info */}
                  <div className="text-sm text-gray-700 mb-4 space-y-1">
                    <p>
                      <span className="text-gray-500">Raising for:</span> {p.money_raising_for || "N/A"}
                    </p>
                    <p>
                      <span className="text-gray-500">Bank Location:</span> {p.bank_location || "UAE"}
                    </p>
                  </div>

                  {/* Button */}
                  <button
                    onClick={() => handleProjectClick(p)}
                    className="mt-auto font-semibold px-4 py-3 rounded-lg shadow bg-gradient-to-r from-gray-800 to-yellow-600 text-white hover:from-gray-900 hover:to-yellow-700"
                  >
                    VIEW DETAILS & INVEST
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <p className="col-span-full text-center text-gray-600">No projects available.</p>
        )}
      </div>
    </section>
  );
}

export default Projects;