import React, { useEffect, useState, useRef } from "react";
import { Users, DollarSign, Layers, TrendingUp } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import AuthApiService from "../api/AuthApiService"; // Adjust import path as needed

const COLORS = [
  "#FACC15", // bright yellow (golden)
  "#EAB308", // deep golden yellow
  "#CA8A04", // dark mustard
  "#FDE047", // light yellow
  "#1E293B", // slate/blackish
  "#000000", // pure black
  "#A16207", // bronze/golden brown
];

// ✅ helper function to format numbers like 1K, 2.5M, 1B
const formatNumber = (num) => {
  if (!num && num !== 0) return "0";
  
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";
  } else if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  } else if (num >= 1_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return num.toString();
};

// ✅ Function to map API stage names to display names
const mapStageNames = (apiStages) => {
  const stageMapping = {
    'started': 'Started',
    'ipn': 'IPN',
    'pre.json': 'Pre-Seed',
    'send': 'Seed',
    'serials_id': 'Serial ID',
    'serials_p': 'Serial P',
    'serials_c': 'Serial C',
    'ideation': 'Ideation',
    'pre_seed': 'Pre-Seed',
    'seed': 'Seed'
  };

  return Object.keys(apiStages)
    .filter(stageKey => apiStages[stageKey] > 0) // Only include stages with counts > 0
    .map(stageKey => ({
      name: stageMapping[stageKey] || stageKey, // Use mapped name or fallback to original
      value: apiStages[stageKey],
      originalKey: stageKey
    }));
};

// ✅ Function to calculate total investors across all projects
const calculateTotalInvestors = async (projects) => {
  let totalInvestors = 0;
  
  try {
    // Fetch investor counts for all projects in parallel
    const investorPromises = projects.map(async (project) => {
      try {
        const response = await AuthApiService.getProjectInvestors(project.id || project.project_id);
        return response.total_investor || 0;
      } catch (error) {
        console.warn(`❌ Failed to fetch investors for project ${project.id}:`, error.message);
        return 0; // Return 0 if API call fails for a project
      }
    });

    const investorCounts = await Promise.all(investorPromises);
    totalInvestors = investorCounts.reduce((sum, count) => sum + count, 0);
    
    console.log('💰 Calculated total investors:', totalInvestors);
    
  } catch (error) {
    console.error('❌ Error calculating total investors:', error);
  }
  
  return totalInvestors;
};

function PlatformStats() {
  const [stats, setStats] = useState({
    founders: 0,
    investors: 0, // This will now show total investors across all projects
    raised: 0,
    stages: 0,
  });
  const [stageCounts, setStageCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [totalProjects, setTotalProjects] = useState(0);
  const sectionRef = useRef(null);

  // Fetch data from API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        console.log('🔄 Fetching platform statistics from API...');
        
        // Fetch all required data
        const [humanCountsResponse, stageCountsResponse, projectsResponse] = await Promise.all([
          AuthApiService.getHumanCounts(),
          AuthApiService.getStageCounts(),
          AuthApiService.getProjects() // Get all projects to calculate total investors
        ]);

        console.log('📊 Human Counts API Response:', humanCountsResponse);
        console.log('📈 Stage Counts API Response:', stageCountsResponse);
        console.log('📋 Projects API Response:', projectsResponse);

        // Extract projects array
        const projects = projectsResponse.projects || projectsResponse.data || [];
        console.log('📦 Projects found:', projects.length);

        // Calculate total investors across all projects
        const totalInvestorsAcrossProjects = await calculateTotalInvestors(projects);

        // Map human counts API response to our component state
        const apiStats = {
          founders: humanCountsResponse.founders || humanCountsResponse.founder || projects.length || 0,
          investors: totalInvestorsAcrossProjects || humanCountsResponse.investors || 0, // Use calculated total investors
          raised: humanCountsResponse.amount_raised || humanCountsResponse.amount_pilson || humanCountsResponse.raised || 0,
          stages: 0, // Will be calculated below from stage counts
        };

        console.log('📈 Mapped stats:', apiStats);

        // Map stage counts API response for pie chart
        let stagesData = [];
        let totalStagesCount = 0;
        let totalProjectsFromStages = 0;

        if (stageCountsResponse.stage) {
          // If response has 'stage' object with counts
          stagesData = mapStageNames(stageCountsResponse.stage);
          // Calculate total number of stages (count of unique stage types)
          totalStagesCount = Object.keys(stageCountsResponse.stage).length;
          // Calculate total projects from stage counts
          totalProjectsFromStages = Object.values(stageCountsResponse.stage).reduce((sum, count) => sum + count, 0);
        } else if (Array.isArray(stageCountsResponse)) {
          // If response is an array
          stagesData = stageCountsResponse.map(stage => ({
            name: stage.name || stage.stage_name || 'Unknown',
            value: stage.count || stage.value || 0
          }));
          totalStagesCount = stageCountsResponse.length;
          totalProjectsFromStages = stageCountsResponse.reduce((sum, stage) => sum + (stage.count || stage.value || 0), 0);
        } else if (stageCountsResponse.data) {
          // If response has nested data
          stagesData = mapStageNames(stageCountsResponse.data);
          totalStagesCount = Object.keys(stageCountsResponse.data).length;
          totalProjectsFromStages = Object.values(stageCountsResponse.data).reduce((sum, count) => sum + count, 0);
        } else {
          // Fallback to sample data if API response format is unexpected
          console.warn('⚠️ Unexpected stage counts format, using sample data');
          stagesData = [
            { name: "Pre-Seed", value: 4 },
            { name: "Seed", value: 2 },
            { name: "Ideation", value: 3 },
          ];
          totalStagesCount = stagesData.length;
          totalProjectsFromStages = stagesData.reduce((sum, stage) => sum + stage.value, 0);
        }

        console.log('📊 Mapped stage data:', stagesData);
        console.log('🔢 Total stages count:', totalStagesCount);
        console.log('📦 Total projects from stages:', totalProjectsFromStages);
        console.log('📋 Total projects from API:', projects.length);

        // Update the stages count in stats - use totalStagesCount (number of stage types)
        apiStats.stages = totalStagesCount;

        // Set total projects count (use the higher value between API projects and stage counts)
        const finalTotalProjects = Math.max(projects.length, totalProjectsFromStages);
        setTotalProjects(finalTotalProjects);

        // Set initial stats (will be animated later)
        setStats(apiStats);
        setStageCounts(stagesData);
        setLoading(false);

      } catch (err) {
        console.error('❌ Error fetching stats:', err);
        setError(err.message);
        setLoading(false);
        
        // Fallback to sample data
        const fallbackStages = [
          { name: "Pre-Seed", value: 4 },
          { name: "Seed", value: 2 },
          { name: "Ideation", value: 3 },
        ];
        
        const fallbackStats = {
          founders: 9,
          investors: 27, // Sample investor count
          raised: 0,
          stages: fallbackStages.length,
        };
        
        setStats(fallbackStats);
        setStageCounts(fallbackStages);
        setTotalProjects(fallbackStages.reduce((sum, stage) => sum + stage.value, 0));
      }
    };

    fetchStats();
  }, []);

  // Animation logic
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !hasAnimated && !loading) {
          animateStats();
          setHasAnimated(true);
        }
      },
      { threshold: 0.5 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current);
    };
  }, [hasAnimated, loading]);

  const animateStats = () => {
    const duration = 1500;
    const startTime = performance.now();

    const currentStats = { ...stats };

    const animate = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);

      setStats({
        founders: Math.floor(progress * currentStats.founders),
        investors: Math.floor(progress * currentStats.investors),
        raised: Math.floor(progress * currentStats.raised),
        stages: Math.floor(progress * currentStats.stages),
      });

      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  };

  if (loading) {
    return (
      <section className="p-6 mt-0 bg-gray-50">
        <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-10">
          Platform Statistics
        </h2>
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-600">Loading statistics...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="p-6 mt-0 bg-gray-50">
        <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-10">
          Platform Statistics
        </h2>
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-red-600">
            Error loading statistics: {error}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="p-6 mt-0 bg-gray-50">
      <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-10">
        Platform Statistics
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {/* Stats cards */}
        <div className="bg-white shadow-xl rounded-2xl p-6 flex flex-col justify-center">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Key Metrics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <Users className="text-yellow-600 mx-auto mb-2" />
              <p className="font-semibold text-xl">{stats.founders}</p>
              <p className="text-sm text-gray-500">Founders</p>
            </div>
            <div>
              <TrendingUp className="text-yellow-600 mx-auto mb-2" />
              <p className="font-semibold text-xl">{stats.investors}</p>
              <p className="text-sm text-gray-500">Total Investors</p>
            </div>
            <div>
              <DollarSign className="text-yellow-600 mx-auto mb-2" />
              <p className="font-semibold text-xl">
                {formatNumber(stats.raised)} AED
              </p>
              <p className="text-sm text-gray-500">Raised</p>
            </div>
            <div>
              <Layers className="text-yellow-600 mx-auto mb-2" />
              <p className="font-semibold text-xl">{stats.stages}</p>
              <p className="text-sm text-gray-500">Stages</p>
            </div>
          </div>
          
          {/* Additional summary */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="font-semibold text-lg">{totalProjects}</p>
                <p className="text-sm text-gray-500">Total Projects</p>
              </div>
              <div>
                <p className="font-semibold text-lg">
                  {totalProjects > 0 ? (stats.investors / totalProjects).toFixed(1) : 0}
                </p>
                <p className="text-sm text-gray-500">Avg Investors/Project</p>
              </div>
            </div>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white shadow-xl rounded-2xl p-6">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Projects by Stage
          </h3>
          {stageCounts.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={stageCounts}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  isAnimationActive={true}
                  animationBegin={0}
                  animationDuration={1500}
                  animationEasing="ease-out"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {stageCounts.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name) => [`${value} projects`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex justify-center items-center h-64">
              <div className="text-lg text-gray-500">No stage data available</div>
            </div>
          )}
          <div className="text-center mt-4 text-sm text-gray-600">
            Total Projects: {stageCounts.reduce((sum, stage) => sum + stage.value, 0)}
          </div>
        </div>
      </div>
    </section>
  );
}

export default PlatformStats;