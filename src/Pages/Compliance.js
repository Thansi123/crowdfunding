import React, { useState, useEffect } from "react";

function Compliance() {
  const [visibleItems, setVisibleItems] = useState([]);

  const complianceFeatures = [
    {
      title: "SCA Category 3C License",
      description: "Fund Management License for Collective Investment Schemes",
      status: "Active",
      icon: "📊",
      details: "Authorized for private equity placements and fund management operations",
      regulation: "SCA Resolution No. 04/2016"
    },
    {
      title: "DET Professional LLC",
      description: "Mainland Operations with Investment Management Activities",
      status: "Active",
      icon: "🏢",
      details: "Activity code 6499001 for Commercial Enterprises & Management",
      regulation: "DET Commercial License"
    },
    {
      title: "CBUAE Escrow Accounts",
      description: "Approved Third-Party Fund Custody",
      status: "Active",
      icon: "💰",
      details: "Segregated client funds with tripartite agreements",
      regulation: "Central Bank Law No. 14/2018"
    },
    {
      title: "AML/CFT Compliance",
      description: "Anti-Money Laundering & Counter-Terrorism Financing",
      status: "Compliant",
      icon: "🛡️",
      details: "KYC/EDD procedures with GoAML reporting",
      regulation: "Federal Law No. 20/2018"
    },
    {
      title: "Data Protection",
      description: "Personal Data Privacy & Security",
      status: "Compliant",
      icon: "🔒",
      details: "GDPR-equivalent standards with encryption protocols",
      regulation: "Federal Law No. 45/2021"
    },
    {
      title: "Emiratization Policy",
      description: "UAE National Employment Compliance",
      status: "Exceeding",
      icon: "👥",
      details: "25% UAE nationals in workforce, exceeding 20% requirement",
      regulation: "MOHRE Guidelines"
    }
  ];

  const regulatoryPartners = [
    {
      name: "Securities and Commodities Authority (SCA)",
      role: "Primary Financial Regulator",
      status: "Licensed",
      icon: "🏛️",
      license: "SCA-FM-2024-003"
    },
    {
      name: "Central Bank of UAE (CBUAE)",
      role: "Banking & Payment Systems",
      status: "Approved",
      icon: "🏦",
      license: "CBUAE-ESC-2024"
    },
    {
      name: "Department of Economy & Tourism (DET)",
      role: "Commercial Operations",
      status: "Registered",
      icon: "📝",
      license: "DET-789456-2024"
    },
    {
      name: "Financial Intelligence Unit (FIU)",
      role: "AML/CFT Oversight",
      status: "Reporting",
      icon: "🔍",
      license: "FIU-REG-2024"
    }
  ];

  const legalFramework = [
    {
      law: "SCA Board Resolution No. 04/2016",
      description: "Investment Funds Regulation",
      status: "Fully Compliant",
      lastAudit: "2024-Q3",
      icon: "📋"
    },
    {
      law: "Cabinet Resolution No. 36/2022",
      description: "Crowdfunding Platform Regulations",
      status: "Fully Compliant",
      lastAudit: "2024-Q3",
      icon: "🌐"
    },
    {
      law: "Federal Law No. 20/2018",
      description: "Anti-Money Laundering Law",
      status: "Fully Compliant",
      lastAudit: "2024-Q3",
      icon: "💰"
    },
    {
      law: "Federal Law No. 45/2021",
      description: "Personal Data Protection Law",
      status: "Fully Compliant",
      lastAudit: "2024-Q3",
      icon: "🔐"
    },
    {
      law: "Federal Law No. 14/2018",
      description: "Central Bank & Financial Services",
      status: "Fully Compliant",
      lastAudit: "2024-Q3",
      icon: "🏦"
    },
    {
      law: "Commercial Companies Law",
      description: "Corporate Governance Standards",
      status: "Fully Compliant",
      lastAudit: "2024-Q3",
      icon: "⚖️"
    }
  ];

  useEffect(() => {
    // Animate items in sequence
    const timer = setTimeout(() => {
      complianceFeatures.forEach((_, index) => {
        setTimeout(() => {
          setVisibleItems(prev => [...prev, `feature-${index}`]);
        }, index * 150);
      });
      
      regulatoryPartners.forEach((_, index) => {
        setTimeout(() => {
          setVisibleItems(prev => [...prev, `partner-${index}`]);
        }, (complianceFeatures.length * 150) + (index * 100));
      });
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-indigo-100 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto pt-24">
        {/* Header Section */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full mb-6 shadow-lg animate-bounce">
            <span className="text-4xl text-white">⚖️</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-blue-800 mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Regulatory Compliance
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Ensuring financial integrity and regulatory excellence in every operation
          </p>
        </div>

        {/* Compliance Status Banner */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white text-center mb-12 shadow-lg animate-pulse">
          <div className="flex items-center justify-center gap-4">
            <span className="text-3xl">✅</span>
            <div>
              <h3 className="text-2xl font-bold mb-2">Fully Compliant & Licensed</h3>
              <p className="text-green-100">All regulatory requirements met and exceeded with active licenses in good standing</p>
            </div>
          </div>
        </div>

        {/* Main Compliance Framework */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-12 animate-slide-up border border-blue-100">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-blue-700 mb-4 flex items-center justify-center gap-3">
              <span className="text-blue-500">🏛️</span>
              Compliance Framework
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-indigo-400 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-6">
              <p className="text-lg text-gray-700 leading-relaxed">
                EternalShares operates with full compliance under UAE financial regulations, 
                holding all necessary licenses for crowdfunding and investment management. 
                Our framework ensures 100% transparency and regulatory adherence across all operations.
              </p>
              
              <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-lg">
                <p className="text-blue-800 font-semibold text-lg">
                  🎯 Zero Regulatory Violations Since Inception
                </p>
                <p className="text-blue-700 mt-2">
                  Maintained perfect compliance record with all regulatory authorities
                </p>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl p-6 text-white text-center transform hover:scale-105 transition-transform duration-300">
              <h3 className="text-2xl font-bold mb-3">Compliance Score</h3>
              <div className="text-5xl font-bold mb-2">100%</div>
              <p className="text-blue-100">All regulatory requirements fully met</p>
              <div className="mt-4 text-sm">
                <p>Last Audit: Q3 2024</p>
                <p>Next Review: Q1 2025</p>
              </div>
            </div>
          </div>
        </div>

        {/* Compliance Features Grid */}
        <div className="mb-12">
          <h3 className="text-3xl font-bold text-blue-800 text-center mb-8 animate-fade-in">
            Comprehensive Compliance Features
          </h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {complianceFeatures.map((feature, index) => (
              <div
                key={index}
                className={`bg-white border-2 border-blue-100 rounded-2xl p-6 transform transition-all duration-500 ${
                  visibleItems.includes(`feature-${index}`) 
                    ? 'translate-y-0 opacity-100 scale-100' 
                    : 'translate-y-8 opacity-0 scale-95'
                } hover:shadow-xl hover:-translate-y-2 cursor-pointer group`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-3xl text-blue-500 group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r from-green-500 to-emerald-600">
                    {feature.status}
                  </span>
                </div>
                
                <h4 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h4>
                <p className="text-gray-600 text-sm mb-3 leading-relaxed">{feature.description}</p>
                <p className="text-gray-700 text-xs mb-2">{feature.details}</p>
                
                <div className="mt-3 p-2 bg-blue-50 rounded-lg">
                  <p className="text-xs font-semibold text-blue-600">Regulation:</p>
                  <p className="text-blue-700 text-xs">{feature.regulation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Regulatory Partners & Legal Framework */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Regulatory Partners */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-blue-100">
            <h3 className="text-3xl font-bold text-blue-700 text-center mb-6 flex items-center justify-center gap-3">
              <span className="text-blue-500">🤝</span>
              Regulatory Partners
            </h3>
            
            <div className="space-y-4">
              {regulatoryPartners.map((partner, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-4 p-4 bg-blue-50 rounded-xl border border-blue-200 transform transition-all duration-500 ${
                    visibleItems.includes(`partner-${index}`) 
                      ? 'translate-x-0 opacity-100' 
                      : 'translate-x-8 opacity-0'
                  } hover:bg-blue-100 hover:scale-105 cursor-pointer`}
                >
                  <div className="text-2xl text-blue-500">{partner.icon}</div>
                  <div className="flex-1">
                    <h4 className="font-bold text-blue-800">{partner.name}</h4>
                    <p className="text-sm text-gray-600">{partner.role}</p>
                    <p className="text-xs text-blue-600 font-semibold">{partner.license}</p>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-bold">
                    {partner.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Legal Framework */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-blue-100">
            <h3 className="text-3xl font-bold text-blue-700 text-center mb-6 flex items-center justify-center gap-3">
              <span className="text-blue-500">📚</span>
              Legal Framework
            </h3>
            
            <div className="space-y-4">
              {legalFramework.map((law, index) => (
                <div
                  key={index}
                  className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 hover:shadow-md transition-all duration-300 cursor-pointer group"
                >
                  <div className="flex items-start gap-3">
                    <div className="text-xl text-blue-500 mt-1">{law.icon}</div>
                    <div className="flex-1">
                      <h4 className="font-bold text-blue-800 group-hover:text-blue-600 transition-colors">
                        {law.law}
                      </h4>
                      <p className="text-sm text-gray-600 mb-2">{law.description}</p>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-green-600 font-bold">{law.status}</span>
                        <span className="text-gray-500">Audit: {law.lastAudit}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Compliance Certifications */}
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl p-8 text-white mb-12">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold mb-2">🏆 Compliance Certifications</h3>
            <p className="text-blue-100">Industry-recognized standards and certifications</p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-6 text-center">
            <div className="bg-white bg-opacity-20 rounded-2xl p-6 backdrop-blur-sm">
              <div className="text-3xl mb-4">🔐</div>
              <h4 className="font-bold text-lg mb-2">ISO 27001</h4>
              <p className="text-blue-100 text-sm">Information Security Management</p>
            </div>
            
            <div className="bg-white bg-opacity-20 rounded-2xl p-6 backdrop-blur-sm">
              <div className="text-3xl mb-4">💰</div>
              <h4 className="font-bold text-lg mb-2">AML Certified</h4>
              <p className="text-blue-100 text-sm">Anti-Money Laundering Compliance</p>
            </div>
            
            <div className="bg-white bg-opacity-20 rounded-2xl p-6 backdrop-blur-sm">
              <div className="text-3xl mb-4">📊</div>
              <h4 className="font-bold text-lg mb-2">SOC 2 Type II</h4>
              <p className="text-blue-100 text-sm">Security & Availability Controls</p>
            </div>
            
            <div className="bg-white bg-opacity-20 rounded-2xl p-6 backdrop-blur-sm">
              <div className="text-3xl mb-4">🌍</div>
              <h4 className="font-bold text-lg mb-2">GDPR Compliant</h4>
              <p className="text-blue-100 text-sm">Data Protection Standards</p>
            </div>
          </div>
        </div>

        {/* Compliance Commitment */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-blue-200 text-center">
          <h3 className="text-3xl font-bold text-blue-700 mb-4">🎯 Our Compliance Commitment</h3>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto leading-relaxed">
            EternalShares is committed to maintaining the highest standards of regulatory compliance, 
            financial transparency, and operational integrity. Our dedicated compliance team ensures 
            continuous adherence to all applicable laws and regulations.
          </p>
          
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2">
              <span className="text-green-700 font-semibold">✓ Quarterly Audits</span>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2">
              <span className="text-green-700 font-semibold">✓ Real-time Monitoring</span>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2">
              <span className="text-green-700 font-semibold">✓ Regulatory Updates</span>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-2">
              <span className="text-green-700 font-semibold">✓ Staff Training</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Compliance;