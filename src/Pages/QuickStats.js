import React, { useState, useEffect } from 'react';
import { RefreshCw, TrendingUp, PieChart, Building, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import AedIcon from '../components/AedIcon';

const QuickStats = ({ investments = [], refreshTrigger }) => {
  const [stats, setStats] = useState({
    totalInvested: 0,
    totalProjects: 0,
    totalReturn: 0,
    avgReturn: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [dataSource, setDataSource] = useState('calculating'); // 'api', 'calculated', 'fallback'

  // Calculate stats from investments data
  const calculateStatsFromInvestments = (investmentsData) => {
    try {
      if (!investmentsData || investmentsData.length === 0) {
        return { totalInvested: 0, totalProjects: 0, totalReturn: 0, avgReturn: 0 };
      }

      const totalInvested = investmentsData.reduce((sum, inv) => sum + (inv.amount || 0), 0);
      const totalProjects = investmentsData.length;
      const totalReturn = investmentsData.reduce((sum, inv) => sum + (inv.return || 0), 0);
      const avgReturn = totalProjects > 0 ? (totalReturn / totalProjects) : 0;

      console.log("📊 QuickStats: Calculated from investments:", {
        totalInvested,
        totalProjects,
        totalReturn,
        avgReturn
      });

      return { totalInvested, totalProjects, totalReturn, avgReturn };
    } catch (error) {
      console.error("❌ QuickStats: Error calculating stats from investments:", error);
      return { totalInvested: 0, totalProjects: 0, totalReturn: 0, avgReturn: 0 };
    }
  };

  // Get the correct API base URL
  const getApiBaseUrl = () => {
    // Use the same base URL as your other API calls
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:3000/api';
    }
    return '/api'; // Relative URL for production
  };

  const loadInvestorStats = async (forceApi = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const token = sessionStorage.getItem('token');
      const userData = sessionStorage.getItem('user');
      
      console.log("🔄 QuickStats: Starting load...", {
        hasToken: !!token,
        hasUser: !!userData,
        investmentsCount: investments?.length,
        forceApi
      });

      // Try API if we have token and either forced or no investments data
      if (token && (forceApi || !investments || investments.length === 0)) {
        try {
          const apiUrl = `${getApiBaseUrl()}/investor/dashboard/quick-stats`;
          console.log("🔄 QuickStats: Calling API:", apiUrl);
          
          const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            credentials: 'include' // Important for cookies/sessions
          });

          console.log("🔍 QuickStats: API Response status:", response.status);

          if (response.ok) {
            const result = await response.json();
            console.log("✅ QuickStats: API response received", result);

            setStats({
              totalInvested: result.totalInvested || result.investedAmount || result.total_invested || 0,
              totalProjects: result.totalProjects || result.projectCount || result.total_projects || 0,
              totalReturn: result.totalReturn || result.returnTotal || result.total_returns || 0,
              avgReturn: result.avgReturn || result.average_return || result.avgReturn || 0,
            });
            setDataSource('api');
            setLastUpdated(new Date());
            setError(null);
            return; // Success - exit early
          } else if (response.status === 401) {
            console.warn("⚠️ QuickStats: API returned 401 - Unauthorized");
            // Don't throw, just fall through to calculated data
          } else {
            console.warn(`⚠️ QuickStats: API returned ${response.status}`);
            // Don't throw, just fall through to calculated data
          }
        } catch (apiError) {
          console.log("🔄 QuickStats: API call failed:", apiError.message);
          // Continue to calculated data
        }
      }

      // Use calculated data from investments (primary fallback)
      if (investments && investments.length > 0) {
        console.log("🔄 QuickStats: Using calculated data from investments");
        const calculatedStats = calculateStatsFromInvestments(investments);
        setStats(calculatedStats);
        setDataSource('calculated');
        setError(null);
      } else {
        // Final fallback: try localStorage or mock data
        console.log("🔄 QuickStats: Using fallback data");
        try {
          const investmentsData = sessionStorage.getItem('investments');
          if (investmentsData) {
            const investmentsFromStorage = JSON.parse(investmentsData);
            const calculatedStats = calculateStatsFromInvestments(investmentsFromStorage);
            setStats(calculatedStats);
            setDataSource('fallback');
          } else {
            // Mock data as final fallback
            setStats({ totalInvested: 150000, totalProjects: 3, totalReturn: 22, avgReturn: 7.3 });
            setDataSource('fallback');
          }
        } catch (fallbackError) {
          console.error("❌ QuickStats: Fallback data failed:", fallbackError);
          setStats({ totalInvested: 0, totalProjects: 0, totalReturn: 0, avgReturn: 0 });
          setDataSource('fallback');
        }
      }
      
      setLastUpdated(new Date());
      
    } catch (error) {
      console.error("❌ QuickStats: Error in loadInvestorStats:", error);
      setError(error.message);
      
      // Emergency fallback
      const emergencyStats = calculateStatsFromInvestments(investments) || 
                           { totalInvested: 0, totalProjects: 0, totalReturn: 0, avgReturn: 0 };
      setStats(emergencyStats);
      setDataSource('fallback');
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  // Load stats on component mount
  useEffect(() => {
    loadInvestorStats();
  }, []);

  // Update when investments prop changes
  useEffect(() => {
    if (investments && investments.length > 0 && dataSource !== 'api') {
      console.log("🔄 QuickStats: Investments updated, recalculating");
      const calculatedStats = calculateStatsFromInvestments(investments);
      setStats(calculatedStats);
      setDataSource('calculated');
      setLastUpdated(new Date());
    }
  }, [investments]);

  // Manual refresh trigger
  useEffect(() => {
    if (refreshTrigger) {
      console.log("🔄 QuickStats: Refresh triggered by parent");
      loadInvestorStats(true); // Force API refresh
    }
  }, [refreshTrigger]);

  // Data source badge text and color
  const getDataSourceInfo = () => {
    switch (dataSource) {
      case 'api':
        return { text: 'Live Data', color: 'text-green-600', bg: 'bg-green-100', icon: <Wifi size={12} /> };
      case 'calculated':
        return { text: 'Calculated', color: 'text-blue-600', bg: 'bg-blue-100', icon: <TrendingUp size={12} /> };
      case 'fallback':
        return { text: 'Fallback', color: 'text-yellow-600', bg: 'bg-yellow-100', icon: <WifiOff size={12} /> };
      default:
        return { text: 'Calculating', color: 'text-gray-600', bg: 'bg-gray-100', icon: null };
    }
  };

  const dataSourceInfo = getDataSourceInfo();

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 w-full shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <TrendingUp size={20} className="text-yellow-600" />
          <h3 className="font-semibold text-gray-800 text-lg">Portfolio Summary</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Data Source Badge */}
          <span 
            className={`text-xs ${dataSourceInfo.color} ${dataSourceInfo.bg} px-2 py-1 rounded flex items-center space-x-1`}
            title={`Data source: ${dataSourceInfo.text}`}
          >
            {dataSourceInfo.icon}
            <span>{dataSourceInfo.text}</span>
          </span>
          
          <button
            onClick={() => loadInvestorStats(true)}
            disabled={loading}
            className="p-2 text-gray-500 hover:text-yellow-600 transition-colors disabled:opacity-50"
            title="Refresh from API"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
          <span className="ml-2 text-gray-600">
            {dataSource === 'api' ? 'Fetching live data...' : 'Calculating...'}
          </span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2 text-yellow-800">
            <AlertCircle size={16} />
            <span className="text-sm">Using calculated data</span>
          </div>
          <div className="text-xs text-yellow-700 mt-1">{error}</div>
          <button
            onClick={() => loadInvestorStats(true)}
            className="text-xs text-yellow-700 hover:text-yellow-900 underline mt-1"
          >
            Retry API
          </button>
        </div>
      )}

      {/* Stats Grid */}
      {!loading && (
        <div className="space-y-3">
          {/* Total Invested */}
          <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 p-4 rounded-lg border border-yellow-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-yellow-800 font-bold text-xl">
                  <span className="inline-flex items-center"><AedIcon /> {stats.totalInvested.toLocaleString()}</span>
                </div>
                <div className="text-sm text-yellow-600 flex items-center">
                  <PieChart size={14} className="mr-1" />
                  Total Invested
                </div>
              </div>
              <div className="text-yellow-400">
                <Building size={24} />
              </div>
            </div>
          </div>

          {/* Project Count */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-blue-800 font-bold text-xl">
                  {stats.totalProjects}
                </div>
                <div className="text-sm text-blue-600">
                  Active Project{stats.totalProjects !== 1 ? 's' : ''}
                </div>
              </div>
              <div className="text-blue-400">
                <TrendingUp size={24} />
              </div>
            </div>
          </div>

          {/* Returns */}
          <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-green-800 font-bold text-xl">
                  {stats.avgReturn > 0 ? '+' : ''}{stats.avgReturn.toFixed(1)}%
                </div>
                <div className="text-sm text-green-600">
                  Average Return
                </div>
                {stats.totalReturn > 0 && (
                  <div className="text-xs text-green-500 mt-1">
                    Total: +{stats.totalReturn.toFixed(1)}%
                  </div>
                )}
              </div>
              <div className="text-green-400">
                <TrendingUp size={24} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      {lastUpdated && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>Last updated</span>
            <span>{lastUpdated.toLocaleTimeString()}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickStats;