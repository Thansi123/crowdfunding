import React from "react";

function RiskPolicy() {
  const risks = [
    {
      type: "Market Risk",
      level: "High",
      mitigation: "Portfolio diversification across 20+ projects"
    },
    {
      type: "Operational Risk",
      level: "Medium",
      mitigation: "Dual-approval processes and CPA oversight"
    },
    {
      type: "Liquidity Risk",
      level: "Medium",
      mitigation: "Secondary market trading after 2 years"
    },
    {
      type: "Regulatory Risk",
      level: "Medium",
      mitigation: "Dedicated compliance officer and semi-annual reviews"
    },
    {
      type: "Cyber Risk",
      level: "Low",
      mitigation: "Bank-grade security with annual penetration tests"
    },
    {
      type: "Credit Risk",
      level: "Medium",
      mitigation: "Escrow refunds and AED 5M insurance coverage"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-yellow-100 px-4 sm:px-6 lg:px-8">
      {/* 🔽 ADDED pt-24 */}
      <div className="max-w-6xl mx-auto pt-24">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-5xl font-bold text-amber-800 mb-4">
            Risk Policy
          </h1>
          <p className="text-xl text-gray-600">
            Understanding and managing investment risks
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-amber-700 mb-4">
              Investment Risk Disclosure
            </h2>
            <p className="text-gray-700 text-lg">
              Investing on EternalShares involves significant risks, and you may lose part 
              or all of your capital. Projects are early-stage with potential for failure 
              due to market volatility, operational challenges, regulatory changes, or founder issues. 
              We mitigate through AI validation, daily audits, escrow holds, and diversified portfolios, 
              but no guarantees are provided.
            </p>
          </div>

          {/* Risk Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-amber-500 text-white">
                  <th className="p-4 text-left">Risk Type</th>
                  <th className="p-4 text-left">Level</th>
                  <th className="p-4 text-left">Mitigation Strategy</th>
                </tr>
              </thead>
              <tbody>
                {risks.map((risk, index) => (
                  <tr key={index} className="border-b hover:bg-amber-50 transition-colors">
                    <td className="p-4 font-semibold">{risk.type}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        risk.level === 'High' ? 'bg-red-100 text-red-800' :
                        risk.level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {risk.level}
                      </span>
                    </td>
                    <td className="p-4">{risk.mitigation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiskPolicy;