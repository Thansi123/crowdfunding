import React, { useEffect, useState, useRef } from "react";
import { Users, DollarSign, Layers, TrendingUp } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import AuthApiService from "../api/AuthApiService";

const COLORS = [
  "#FACC15", "#EAB308", "#CA8A04", "#FDE047", "#1E293B", "#000000", "#A16207",
];

// ✅ Helper function to format numbers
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
    .filter(stageKey => apiStages[stageKey] > 0)
    .map(stageKey => ({
      name: stageMapping[stageKey] || stageKey,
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

  // Fetch data from API (without getProjects)
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        console.log('🔄 Fetching platform statistics from API...');

        // Fetch only the APIs that work - remove getProjects()
        const [humanCountsResponse, stageCountsResponse] = await Promise.all([
          AuthApiService.getHumanCounts(),
          AuthApiService.getStageCounts()
        ]);

        console.log('📊 Human Counts API Response:', humanCountsResponse);
        console.log('📈 Stage Counts API Response:', stageCountsResponse);

        // Map human counts API response to our component state
        const apiStats = {
          founders: humanCountsResponse.founders || humanCountsResponse.founder || 0,
          investors: humanCountsResponse.investors || 0,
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

        // Update the stages count in stats - use totalStagesCount (number of stage types)
        apiStats.stages = totalStagesCount;

        // Set total projects count from stage counts (since we removed getProjects)
        setTotalProjects(totalProjectsFromStages);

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
          investors: 27,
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
              <p className="text-sm text-gray-500">Investors</p>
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
            <div className="text-center">
              <div>
                <p className="font-semibold text-lg">{totalProjects}</p>
                <p className="text-sm text-gray-500">Total Projects</p>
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