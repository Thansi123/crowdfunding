import React, { useState, useEffect } from 'react';
import { RefreshCw, TrendingUp, PieChart, Building, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import AedIcon from '../components/AedIcon';
import AuthApiService from '../api/AuthApiService';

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
  const [dataSource, setDataSource] = useState('calculating'); // 'api', 'fallback'
  const [email, setEmail] = useState('');

  const loadInvestorStats = async () => {
    try {
      setLoading(true);
      setError(null);

      try {
        const result = await AuthApiService.getInvestorQuickStats();
        console.log('✅ QuickStats: API response received', result);

        const totalInvested = result.totalInvested || result.total_invested || result.investedAmount || 0;
        const totalProjects = result.totalProjects || result.total_projects || result.number_of_invested_projects || 0;
        const apiEmail = result.email || JSON.parse(sessionStorage.getItem('user') || '{}').email || '';

        // Try to fetch total profit to compute average return
        let avgReturn = 0;
        try {
          if (apiEmail) {
            const profitRes = await AuthApiService.getTotalProfit(apiEmail);
            const totalProfit = (
              profitRes.total_profit ?? profitRes.totalProfit ?? profitRes.total ?? profitRes.amount ?? 0
            );
            if (Number(totalInvested) > 0) {
              avgReturn = (Number(totalProfit) / Number(totalInvested)) * 100;
            }
          }
        } catch (e) {
          console.warn('⚠️ QuickStats: total profit fetch failed, avgReturn set to 0', e?.message);
        }

        setStats({
          totalInvested: Number(totalInvested) || 0,
          totalProjects: Number(totalProjects) || 0,
          totalReturn: 0,
          avgReturn: Number.isFinite(avgReturn) ? avgReturn : 0,
        });
        setEmail(apiEmail);
        setDataSource('api');
        setLastUpdated(new Date());
        setError(null);
      } catch (apiErr) {
        console.warn('⚠️ QuickStats: Using zeros due to API error', apiErr?.message);
        setStats({ totalInvested: 0, totalProjects: 0, totalReturn: 0, avgReturn: 0 });
        setDataSource('fallback');
      }

      setLastUpdated(new Date());
      
    } catch (error) {
      console.error("❌ QuickStats: Error in loadInvestorStats:", error);
      setError(error.message);

      setStats({ totalInvested: 0, totalProjects: 0, totalReturn: 0, avgReturn: 0 });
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

  // Manual refresh trigger
  useEffect(() => {
    if (refreshTrigger) {
      console.log("🔄 QuickStats: Refresh triggered by parent");
      loadInvestorStats();
    }
  }, [refreshTrigger]);

  // Data source badge text and color
  const getDataSourceInfo = () => {
    switch (dataSource) {
      case 'api':
        return { text: 'Live Data', color: 'text-green-600', bg: 'bg-green-100', icon: <Wifi size={12} /> };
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
          <div>
            <h3 className="font-semibold text-gray-800 text-lg">Quick Stats</h3>
            {email && (
              <div className="text-xs text-gray-500">{email}</div>
            )}
          </div>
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
            onClick={() => loadInvestorStats()}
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
            {'Fetching live data...'}
          </span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2 text-yellow-800">
            <AlertCircle size={16} />
            <span className="text-sm">Using fallback data</span>
          </div>
          <div className="text-xs text-yellow-700 mt-1">{error}</div>
          <button
            onClick={() => loadInvestorStats()}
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