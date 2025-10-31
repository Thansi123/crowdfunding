import React, { useEffect, useState, useRef } from "react";
import { Users, DollarSign, Layers, TrendingUp } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import AuthApiService from "../api/AuthApiService";

const COLORS = [
  "#FACC15", // bright yellow (golden)
  "#EAB308", // deep golden yellow
  "#CA8A04", // dark mustard
  "#FDE047", // light yellow
  "#1E293B", // slate/blackish
  "#000000", // pure black
  "#A16207", // bronze/golden brown
];

// ✅ Helper function to format numbers like 1K, 2.5M, 1B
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

// ✅ FIXED: Function to map API stage names to display names
const mapStageNames = (apiStages) => {
  const stageMapping = {
    'ideation': 'Ideation',
    'pre_seed': 'Pre-Seed',
    'seed': 'Seed',
    'series_a': 'Series A',
    'series_b': 'Series B',
    'series_c': 'Series C',
    'ipo': 'IPO',
    'growth': 'Growth',
    'expansion': 'Expansion',
    'started': 'Started',
    'ipn': 'IPN'
  };

  // Filter out stages with 0 count and map to display format
  return Object.keys(apiStages)
    .filter(stageKey => apiStages[stageKey] > 0)
    .map(stageKey => ({
      name: stageMapping[stageKey] || stageKey.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      value: apiStages[stageKey],
      originalKey: stageKey
    }));
};

function PlatformStats() {
  const [stats, setStats] = useState({
    founders: 0,
    investors: 0,
    raised: 0,
    stages: 0,
  });
  const [stageCounts, setStageCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const [totalProjects, setTotalProjects] = useState(0);
  const sectionRef = useRef(null);

  // ✅ FIXED: Fetch data from PUBLIC API endpoints only
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('🔄 Fetching platform statistics from PUBLIC API endpoints...');
        
        // ✅ Use Promise.allSettled to handle partial failures gracefully
        const [humanCountsResult, stageCountsResult] = await Promise.allSettled([
          AuthApiService.getHumanCounts(),
          AuthApiService.getStageCounts()
        ]);

        console.log('📊 Human Counts Result:', humanCountsResult);
        console.log('📈 Stage Counts Result:', stageCountsResult);

        // ✅ Handle human counts response
        let apiStats = {
          founders: 0,
          investors: 0,
          raised: 0,
          stages: 0,
        };

        if (humanCountsResult.status === 'fulfilled') {
          const humanCountsResponse = humanCountsResult.value;
          apiStats = {
            founders: humanCountsResponse.founders || humanCountsResponse.founder || 0,
            investors: humanCountsResponse.investors || humanCountsResponse.investor || 0,
            raised: humanCountsResponse.amount_raised || humanCountsResponse.amount_pilson || humanCountsResponse.raised || 0,
            stages: 0, // Will be calculated from stage counts
          };
          console.log('✅ Human counts loaded:', apiStats);
        } else {
          console.warn('⚠️ Failed to fetch human counts:', humanCountsResult.reason);
        }

        // ✅ FIXED: Handle stage counts response with correct field name
        let stagesData = [];
        let totalStagesCount = 0;
        let totalProjectsFromStages = 0;

        if (stageCountsResult.status === 'fulfilled') {
          const stageCountsResponse = stageCountsResult.value;
          console.log('🔍 Stage counts response:', stageCountsResponse);
          
          // ✅ CRITICAL FIX: Check for 'stages' field first (not 'stage')
          if (stageCountsResponse.stages) {
            console.log('✅ Found stages data:', stageCountsResponse.stages);
            stagesData = mapStageNames(stageCountsResponse.stages);
            
            // Count only stages with projects > 0
            totalStagesCount = Object.values(stageCountsResponse.stages).filter(count => count > 0).length;
            totalProjectsFromStages = Object.values(stageCountsResponse.stages).reduce((sum, count) => sum + count, 0);
            
            console.log('📊 Processed stages:', {
              stagesData,
              totalStagesCount,
              totalProjectsFromStages
            });
          } else if (stageCountsResponse.stage) {
            // Fallback for 'stage' field
            stagesData = mapStageNames(stageCountsResponse.stage);
            totalStagesCount = Object.values(stageCountsResponse.stage).filter(count => count > 0).length;
            totalProjectsFromStages = Object.values(stageCountsResponse.stage).reduce((sum, count) => sum + count, 0);
          } else if (Array.isArray(stageCountsResponse)) {
            stagesData = stageCountsResponse.map(stage => ({
              name: stage.name || stage.stage_name || 'Unknown',
              value: stage.count || stage.value || 0
            }));
            totalStagesCount = stageCountsResponse.length;
            totalProjectsFromStages = stageCountsResponse.reduce((sum, stage) => sum + (stage.count || stage.value || 0), 0);
          } else if (stageCountsResponse.data) {
            // Check data.stages first, then data.stage
            if (stageCountsResponse.data.stages) {
              stagesData = mapStageNames(stageCountsResponse.data.stages);
              totalStagesCount = Object.values(stageCountsResponse.data.stages).filter(count => count > 0).length;
              totalProjectsFromStages = Object.values(stageCountsResponse.data.stages).reduce((sum, count) => sum + count, 0);
            } else if (stageCountsResponse.data.stage) {
              stagesData = mapStageNames(stageCountsResponse.data.stage);
              totalStagesCount = Object.values(stageCountsResponse.data.stage).filter(count => count > 0).length;
              totalProjectsFromStages = Object.values(stageCountsResponse.data.stage).reduce((sum, count) => sum + count, 0);
            }
          }

          console.log('✅ Stage counts loaded:', stagesData);
          apiStats.stages = totalStagesCount;
        } else {
          console.warn('⚠️ Failed to fetch stage counts:', stageCountsResult.reason);
        }

        // ✅ Set total projects
        const finalTotalProjects = totalProjectsFromStages || apiStats.founders || 0;
        setTotalProjects(finalTotalProjects);

        // ✅ Set stats
        setStats(apiStats);
        setStageCounts(stagesData);
        setLoading(false);

      } catch (err) {
        console.error('❌ Error fetching stats:', err);
        setError('Unable to load platform statistics. Please try again later.');
        setLoading(false);
        
        // ✅ Fallback to empty data on complete failure
        setStats({
          founders: 0,
          investors: 0,
          raised: 0,
          stages: 0,
        });
        setStageCounts([]);
        setTotalProjects(0);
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

  return (
    <section ref={sectionRef} className="p-6 mt-0 bg-gray-50">
      <h2 className="text-3xl font-extrabold text-center text-gray-900 mb-10">
        Platform Statistics
      </h2>

      {error && (
        <div className="max-w-6xl mx-auto mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800">
          <p className="font-medium">Notice</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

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