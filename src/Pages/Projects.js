import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import banner from "../assets/banner-image.jpg";
import axios from "axios";
import AuthApiService from "../api/AuthApiService";

function Projects() {
  const [stage, setStage] = useState("");
  const [loading, setLoading] = useState(true);
  const [allProjects, setAllProjects] = useState([]);
  const [projectStatuses, setProjectStatuses] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const Projects = await axios.get("/projects/all");
        console.log("savad projet", Projects.data.projects);
        setLoading(false);
        setAllProjects(Projects.data.projects || []);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, []);


  useEffect(() => {
  const fetchProjectStatuses = async () => {
    if (allProjects.length > 0) {
      const statuses = {};
      
      for (const project of allProjects) {
        try {
          const statusData = await AuthApiService.getProjectStatus(project.project_id);
          statuses[project.project_id] = statusData;
        } catch (error) {
          console.error(`Error fetching status for ${project.project_id}:`, error);
          statuses[project.project_id] = {
            status: false,
            total_amount_raised: 0,
            total_amount_raising: project.fund_raising_amount || "0"
          };
        }
      }
      
      setProjectStatuses(statuses);
    }
  };

  fetchProjectStatuses();
}, [allProjects]);

  const handleProjectClick = (project) => {
    console.log(project);
    navigate(`/project-details/${project.project_id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Projects...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="p-10 mt-16 bg-gray-50 sm:pt-26">
      {/* Title */}
      <h2 className="text-3xl md:text-4xl font-extrabold text-center text-gray-900 mb-2">
        Explore <span className="text-yellow-600">Opportunities</span>
      </h2>
      <p className="text-center text-gray-600 mb-8">
        Verified projects for profitable investments
      </p>

      {/* Verified Projects Notice */}
      <div className="max-w-7xl mx-auto mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-center">
          <CheckCircle className="text-yellow-600 mr-2" size={20} />
          <span className="font-medium text-yellow-800">
            Only verified projects are available for investment. Look for the
            verified badge.
          </span>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto ">
      {allProjects.length > 0 ? (
  allProjects.map((p, index) => {
    // Get status from API
    const status = projectStatuses[p.project_id] || {
      total_amount_raised: 0,
      total_amount_raising: p.fund_raising_amount || "0"
    };
    
    const raised = parseFloat(status.total_amount_raised) || 0;
    const goal = parseFloat(status.total_amount_raising) || parseFloat(p.fund_raising_amount) || 1;
    const percent = goal > 0 ? Math.min((raised / goal) * 100, 100) : 0;

    return (
      <div
        key={p.project_id || index}
        className={`bg-white shadow-lg rounded-xl overflow-hidden transform hover:scale-105 hover:shadow-2xl transition duration-300 flex flex-col `}
      >
        {/* Banner */}
        <div className="relative">
          <img
            src={
              p.banner_path
                ? `${process.env.REACT_APP_BACKEND_URL}/api/${p.banner_path.replace(/^\/+/, "")}`
                : banner
            }
            onError={(e) => (e.target.src = banner)}
            alt={p.title || "Project"}
            className="w-full h-48 object-cover"
          />

          <div className="absolute top-2 right-2 bg-green-100 text-green-800 px-2 py-1 rounded-full flex items-center text-xs font-medium">
            <CheckCircle size={14} className="mr-1" />
            Verified
          </div>
        </div>

        {/* Info */}
        <div className="p-5 flex flex-col flex-grow">
          <h3 className="text-xl font-bold text-gray-900">
            {p.title || "Untitled Project"}
          </h3>
          <p className="text-sm text-gray-500">
            {p.category || "No category"} • {p.stage_of_project || "N/A"}
          </p>

          {/* Funding Info - NOW USING API DATA */}
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <p className="text-gray-600 text-sm">
                Raised: <span className="font-semibold">{raised.toLocaleString()} AED</span>
              </p>
              <p className="text-gray-600 text-sm">
                Goal: <span className="font-semibold">{goal.toLocaleString()} AED</span>
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-yellow-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${percent}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1 text-right">
              {percent.toFixed(1)}% Funded
            </p>
          </div>

          {/* Additional Info */}
          <div className="mt-3 space-y-1">
            <p className="text-gray-600 text-sm">
              Raising for: <span className="font-semibold">{p.money_raising_for || "Not specified"}</span>
            </p>
            <p className="text-gray-600 text-sm">
              Bank Location: {p.bank_location || "N/A"}
            </p>
          </div>

          {/* Button */}
          <button
            onClick={() => handleProjectClick(p)}
            className={`mt-auto font-semibold px-4 py-2 rounded-lg shadow transition w-full bg-gradient-to-r from-gray-800 to-yellow-600 text-white hover:opacity-90`}
          >
            VIEW DETAILS & INVEST
          </button>
        </div>
      </div>
    );
  })
) : (
  <p className="text-gray-600 col-span-full text-center">
    No projects available.
  </p>
)}
      </div>
    </section>
  );
}

export default Projects;
