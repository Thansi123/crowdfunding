import React, { useState, useEffect } from "react";

function RiskPolicy() {
  const [visibleRisks, setVisibleRisks] = useState([]);

  const risks = [
    {
      type: "Market Risk",
      level: "High",
      mitigation: "Portfolio diversification across 20+ projects with sector allocation limits",
      description: "Risk of financial loss due to market fluctuations, economic downturns, or industry-specific challenges",
      icon: "📈"
    },
    {
      type: "Operational Risk",
      level: "Medium",
      mitigation: "Dual-approval processes, CPA oversight, and automated workflow controls",
      description: "Risk of loss resulting from inadequate internal processes, people, or systems",
      icon: "⚙️"
    },
    {
      type: "Liquidity Risk",
      level: "Medium",
      mitigation: "Secondary market trading after 2 years with platform-facilitated exits",
      description: "Risk of being unable to exit investments quickly without significant price concessions",
      icon: "💧"
    },
    {
      type: "Regulatory Risk",
      level: "Medium",
      mitigation: "Dedicated compliance officer, semi-annual reviews, and legal counsel partnerships",
      description: "Risk of changes in laws or regulations affecting investment viability or platform operations",
      icon: "⚖️"
    },
    {
      type: "Cyber Risk",
      level: "Low",
      mitigation: "Bank-grade encryption, annual penetration tests, and 24/7 security monitoring",
      description: "Risk of financial loss due to cyber attacks, data breaches, or system failures",
      icon: "🔒"
    },
    {
      type: "Credit Risk",
      level: "Medium",
      mitigation: "Escrow refunds, AED 5M insurance coverage, and founder credit assessments",
      description: "Risk of loss from founders' inability to meet financial obligations",
      icon: "💳"
    },
    {
      type: "Concentration Risk",
      level: "Medium",
      mitigation: "Maximum 15% allocation to any single project with sector diversification",
      description: "Risk of over-exposure to a particular project, sector, or geographic region",
      icon: "🎯"
    },
    {
      type: "Founder Risk",
      level: "High",
      mitigation: "Comprehensive background checks, AI validation, and milestone-based funding",
      description: "Risk associated with founder competence, integrity, or commitment to the project",
      icon: "👨‍💼"
    }
  ];

  useEffect(() => {
    // Animate risks in sequence
    risks.forEach((_, index) => {
      setTimeout(() => {
        setVisibleRisks(prev => [...prev, index]);
      }, index * 200);
    });
  }, []);

  const getRiskLevelColor = (level) => {
    switch (level) {
      case 'High': return 'from-red-500 to-red-600';
      case 'Medium': return 'from-yellow-500 to-yellow-600';
      case 'Low': return 'from-green-500 to-green-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getRiskLevelBg = (level) => {
    switch (level) {
      case 'High': return 'bg-red-50 border-red-200';
      case 'Medium': return 'bg-yellow-50 border-yellow-200';
      case 'Low': return 'bg-green-50 border-green-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-100 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto pt-24">
        {/* Header Section */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-100 rounded-full mb-6 animate-bounce">
            <span className="text-3xl">⚠️</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-amber-800 mb-4 bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
            Risk Policy
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Comprehensive risk management framework for informed investment decisions
          </p>
        </div>

        {/* Risk Disclosure Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-12 animate-slide-up border border-amber-100">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-amber-700 mb-4 flex items-center justify-center gap-3">
              <span className="text-amber-500">📊</span>
              Investment Risk Disclosure
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-amber-400 to-orange-400 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <p className="text-lg text-gray-700 leading-relaxed">
                Investing through EternalShares involves significant risks, and you may lose part 
                or all of your invested capital. Early-stage projects carry inherent uncertainties 
                and potential for failure due to various factors beyond our control.
              </p>
              <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-r-lg">
                <p className="text-amber-800 font-semibold">
                  ⚠️ No investment guarantees are provided. Past performance does not indicate future results.
                </p>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-6 text-white text-center transform hover:scale-105 transition-transform duration-300">
              <h3 className="text-2xl font-bold mb-3">Risk Mitigation Score</h3>
              <div className="text-5xl font-bold mb-2">85%</div>
              <p className="text-amber-100">Comprehensive risk management coverage</p>
            </div>
          </div>
        </div>

        {/* Risk Categories Grid */}
        <div className="mb-12">
          <h3 className="text-3xl font-bold text-amber-800 text-center mb-8 animate-fade-in">
            Risk Categories & Mitigation Strategies
          </h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {risks.map((risk, index) => (
              <div
                key={index}
                className={`${getRiskLevelBg(risk.level)} border-2 rounded-2xl p-6 transform transition-all duration-500 ${
                  visibleRisks.includes(index) 
                    ? 'translate-y-0 opacity-100 scale-100' 
                    : 'translate-y-8 opacity-0 scale-95'
                } hover:shadow-lg hover:-translate-y-2 cursor-pointer`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-3xl">{risk.icon}</div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${getRiskLevelColor(risk.level)}`}>
                    {risk.level}
                  </span>
                </div>
                
                <h4 className="text-xl font-bold text-gray-800 mb-2">{risk.type}</h4>
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">{risk.description}</p>
                
                <div className="bg-white rounded-lg p-3 border">
                  <p className="text-sm font-semibold text-gray-700">Mitigation:</p>
                  <p className="text-gray-600 text-sm mt-1">{risk.mitigation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Risk Table */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 animate-slide-up border border-amber-100">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-amber-700 mb-2">Comprehensive Risk Analysis</h3>
            <p className="text-gray-600">Detailed breakdown of all identified risks and countermeasures</p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-amber-500 to-orange-500 text-white">
                  <th className="p-4 text-left font-semibold text-sm uppercase tracking-wider">Risk Type</th>
                  <th className="p-4 text-left font-semibold text-sm uppercase tracking-wider">Risk Level</th>
                  <th className="p-4 text-left font-semibold text-sm uppercase tracking-wider">Description</th>
                  <th className="p-4 text-left font-semibold text-sm uppercase tracking-wider">Mitigation Strategy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {risks.map((risk, index) => (
                  <tr 
                    key={index} 
                    className="hover:bg-amber-50 transition-colors duration-200 group"
                  >
                    <td className="p-4 font-semibold text-gray-800 group-hover:text-amber-700 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{risk.icon}</span>
                        {risk.type}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${getRiskLevelColor(risk.level)}`}>
                        {risk.level}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600 text-sm leading-relaxed">
                      {risk.description}
                    </td>
                    <td className="p-4 text-gray-700 text-sm">
                      {risk.mitigation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risk Management Framework */}
        <div className="mt-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl p-8 text-white animate-pulse">
          <div className="text-center mb-6">
            <h3 className="text-3xl font-bold mb-2">Our Risk Management Framework</h3>
            <p className="text-amber-100">Proactive measures to protect investor interests</p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-6 text-center">
            <div className="bg-white bg-opacity-20 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">🔍</div>
              <h4 className="font-bold mb-2">Due Diligence</h4>
              <p className="text-amber-100 text-sm">Comprehensive project validation and founder screening</p>
            </div>
            
            <div className="bg-white bg-opacity-20 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">📊</div>
              <h4 className="font-bold mb-2">Monitoring</h4>
              <p className="text-amber-100 text-sm">Real-time tracking and performance analytics</p>
            </div>
            
            <div className="bg-white bg-opacity-20 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">🛡️</div>
              <h4 className="font-bold mb-2">Protection</h4>
              <p className="text-amber-100 text-sm">Escrow accounts and insurance coverage</p>
            </div>
            
            <div className="bg-white bg-opacity-20 rounded-2xl p-4 backdrop-blur-sm">
              <div className="text-2xl mb-2">🔄</div>
              <h4 className="font-bold mb-2">Diversification</h4>
              <p className="text-amber-100 text-sm">Portfolio spread across multiple projects</p>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 text-center animate-fade-in">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 inline-block max-w-2xl">
            <p className="text-red-700 font-semibold">
              ⚠️ Important: This document does not constitute financial advice. Investors should consult 
              with qualified financial advisors and conduct their own due diligence before making any 
              investment decisions. All investments carry risk of loss.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiskPolicy;