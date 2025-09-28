import React, { useState, useEffect } from "react";

function FAQ() {
  const [activeCategories, setActiveCategories] = useState([]);
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleItems, setVisibleItems] = useState([]);

  const faqData = [
    {
      category: "General Questions",
      icon: "🌐",
      questions: [
        {
          q: "What is EternalShares?",
          a: "EternalShares is a pioneering, 100% transparent crowdfunding platform operating under UAE regulations, connecting founders with qualified investors for private equity placements. We focus on high-growth startups and SMEs, offering milestone-based funding, daily audits, and ethical investor-founder interactions."
        },
        {
          q: "What is the minimum investment amount?",
          a: "The platform minimum is AED 100 per investment to make it accessible, but contributions are aggregated to meet SCA-qualified investor thresholds (minimum AED 500,000 per investor for professional status)."
        },
        {
          q: "What fees does EternalShares charge?",
          a: "We charge a 5% fundraising fee on total capital raised, deducted from escrow upon release, and 10% of profits (after expenses), with the remaining 90% distributed to investors pro-rata. There are no hidden fees."
        },
        {
          q: "How are profits distributed?",
          a: "Profits are audited monthly or yearly, with 10% retained by EternalShares for management and the 90% split to investors based on their share percentage. Distributions are made via bank transfers or platform wallets."
        },
        {
          q: "What equity does EternalShares take?",
          a: "EternalShares takes 10-50% equity in projects to align interests and provide oversight, determined during agreement based on project risk and size. This ensures founders maintain control while benefiting from our monitoring and network."
        },
        {
          q: "What if a founder violates the agreement?",
          a: "Upon detection via audits or reports, funds are returned from escrow to investors, and the founder is restricted from future listings. We focus on resolution without discouragement."
        },
        {
          q: "Can I withdraw my investment?",
          a: "Withdrawals are possible via escrow refunds on project failures or violations, but otherwise locked until milestones or secondary market (post-2 years)."
        },
        {
          q: "How are disputes resolved?",
          a: "Disputes are resolved through DIAC arbitration as per agreements, with neutral mediators and full documentation provided. We aim for amicable solutions."
        },
        {
          q: "How is AML/KYC handled?",
          a: "We use e-KYC (Jumio) for ID verification, source of funds checks, and enhanced due diligence for high-risk users. Suspicious activities are reported via GoAML."
        },
        {
          q: "What is the platform's success rate?",
          a: "Our projected success rate is 85%, based on rigorous AI validation, interviews, and audits. Historical data from similar platforms shows 70-90% completion."
        },
        {
          q: "Can I invest anonymously?",
          a: "No, anonymity is not allowed due to KYC/AML requirements. All investors must provide verified identity to comply with regulations."
        },
        {
          q: "How long does onboarding take?",
          a: "Onboarding takes 1-3 days for verification, including document submission and KYC checks. Founders may take longer due to interviews."
        },
        {
          q: "What is the minimum project funding goal?",
          a: "Minimum goals start at AED 50,000, scalable based on project scope. We assist founders in setting realistic targets during validation."
        }
      ]
    },
    {
      category: "Founder Questions",
      icon: "🚀",
      questions: [
        {
          q: "How do I register as a founder?",
          a: "Visit the platform, click 'Register as Founder,' provide basic details like name, contact, and passport/Emirates ID. After submission, you'll receive confirmation and access to the dashboard."
        },
        {
          q: "What documents are needed for founders?",
          a: "Passport or Emirates ID, detailed business plan, CVs of key personnel, financial projections, and proof of any existing registrations."
        },
        {
          q: "Is there a fee for founders to list?",
          a: "No upfront listing fee; only the 5% fundraising fee on successful capital raised, deducted transparently from escrow."
        },
        {
          q: "How is project validation done?",
          a: "Initial AI screening analyzes feasibility, risks, and market potential (95% accuracy), followed by multi-round office-based interviews focusing on vision, ethics, and projections."
        },
        {
          q: "Can I update my project?",
          a: "Yes, via the founder dashboard; updates are reviewed and notified to investors in real-time to maintain transparency."
        },
        {
          q: "What if my project doesn't reach the goal?",
          a: "Funds are returned to investors via escrow; no penalties for founders, and we offer guidance to relaunch or refine the project."
        },
        {
          q: "How are shares transferred?",
          a: "Through notarized agreements, transferring 10-50% equity to EternalShares as nominee, with legal protections to ensure founder autonomy."
        },
        {
          q: "Who appoints the auditor?",
          a: "EternalShares appoints a certified CPA from a Big 4 firm for daily activity monitoring, with reports shared to all parties."
        },
        {
          q: "Can founders communicate with investors?",
          a: "Yes, through scheduled Google Meets, dashboard messages, and updates, moderated to prevent misconduct and ensure respectful interactions."
        },
        {
          q: "How is founder freedom ensured?",
          a: "We guarantee operational autonomy post-funding, with protections against investor interference, and a zero-tolerance policy for harassment."
        }
      ]
    },
    {
      category: "Investor Questions",
      icon: "💰",
      questions: [
        {
          q: "How do I register as an investor?",
          a: "Create an account, submit KYC documents, and verify eligibility; process takes 1-3 days for qualified investors."
        },
        {
          q: "What documents are needed for investors?",
          a: "Passport/Emirates ID, proof of net assets/income, and source of funds declaration for AML compliance."
        },
        {
          q: "How do I browse projects?",
          a: "Via dashboard filters by sector, funding goal, ROI potential, with detailed profiles and risk disclosures."
        },
        {
          q: "Can I attend Google Meets?",
          a: "Yes, scheduled daily for invested projects, with recordings available for transparency."
        },
        {
          q: "How is my investment protected?",
          a: "Escrow holds, daily audits, refunds on violations, and insurance (AED 5M indemnity) against mismanagement."
        },
        {
          q: "What is the return process?",
          a: "Pro-rata based on shares, with monthly distributions via bank, tracked on dashboard."
        },
        {
          q: "Can I sell my shares?",
          a: "Yes, via secondary market after 2 years, with platform facilitation for liquidity."
        },
        {
          q: "How do I track investments?",
          a: "Real-time dashboard with stages, profits, and audit logs for complete visibility."
        },
        {
          q: "What if a project fails?",
          a: "Funds returned via escrow; no loss, with detailed post-mortem reports for learning."
        },
        {
          q: "Are taxes deducted?",
          a: "No withholding; investors report per local laws, with exemptions for funds pre-2026."
        }
      ]
    },
    {
      category: "Fees & Profits",
      icon: "💸",
      questions: [
        {
          q: "What is the fundraising fee?",
          a: "5% on total capital raised, deducted transparently from escrow to cover platform operations and marketing."
        },
        {
          q: "What is the profit share?",
          a: "10% retained by EternalShares for management, with 90% distributed to investors pro-rata after audits."
        },
        {
          q: "Are there hidden fees?",
          a: "No, all fees are disclosed upfront in agreements and dashboards; we prioritize transparency."
        },
        {
          q: "How is the 10% profit calculated?",
          a: "Net of expenses, above an 8% hurdle rate, audited monthly to ensure fair distribution."
        },
        {
          q: "When are profits distributed?",
          a: "Monthly or yearly based on project cash flow, with notifications and detailed breakdowns provided."
        },
        {
          q: "What if no profits are made?",
          a: "No distributions; focus on project recovery with founder support and investor updates."
        },
        {
          q: "Is there a management fee?",
          a: "Included in the 10% profit share; no separate annual fee to keep costs low for all parties."
        },
        {
          q: "How are fees deducted?",
          a: "Automatically from escrow or profits, with full transaction logs available for review."
        },
        {
          q: "Can fees be waived?",
          a: "No waivers to maintain fairness; standard for all to ensure sustainability."
        },
        {
          q: "What is carried interest?",
          a: "10% on profits above hurdle, incentivizing performance while aligning with investor returns."
        }
      ]
    },
    {
      category: "Legal & Compliance",
      icon: "⚖️",
      questions: [
        {
          q: "What is SCA Category 3C?",
          a: "License for fund management of Collective Investment Schemes, allowing private placements under SCA rules."
        },
        {
          q: "What is Federal Law No. 20/2018?",
          a: "Anti-Money Laundering law, mandating KYC, reporting, and risk-based approaches we fully implement."
        },
        {
          q: "What is the trade license?",
          a: "DET-issued Professional LLC for Dubai Mainland, activity code 6499001 for investment management."
        },
        {
          q: "What is DIAC arbitration?",
          a: "Dubai International Arbitration Centre for resolving disputes fairly and efficiently."
        },
        {
          q: "What is the minimum capital?",
          a: "AED 10 million paid-up capital for fund operations, exceeding SCA requirements."
        },
        {
          q: "What is the tax rate?",
          a: "9% corporate tax on qualifying income, with exemptions for investment funds until 2026."
        },
        {
          q: "What is the investment activity code?",
          a: "6499001 - Investment in Commercial Enterprises & Management, with auxiliary code 6619000 for advisory."
        }
      ]
    },
    {
      category: "Technical & Support",
      icon: "🔧",
      questions: [
        {
          q: "How do I reset my password?",
          a: "Use 'Forgot Password' on login page; secure link sent to registered email for reset."
        },
        {
          q: "Is there a mobile app?",
          a: "Yes, available on iOS and Android with full dashboard features and push notifications for updates."
        },
        {
          q: "What if I face technical issues?",
          a: "24/7 support via chat, ticket system, or email, with average resolution time of 2 hours."
        },
        {
          q: "How is AI used?",
          a: "For project validation, risk scoring, fraud detection, and personalized investor matching, with 95% accuracy."
        },
        {
          q: "What browsers are supported?",
          a: "Latest versions of Chrome, Firefox, Edge, Safari; optimized for all major devices."
        },
        {
          q: "Is there customer support?",
          a: "Yes, multilingual 24/7 support via chat, phone, and email, with dedicated account managers for large investors."
        },
        {
          q: "How do I delete my account?",
          a: "Via profile settings; data is retained for regulatory periods (e.g., 5 years for AML), then anonymized."
        }
      ]
    }
  ];

  // Filter questions based on search term
  const filteredData = faqData.map(category => ({
    ...category,
    questions: category.questions.filter(item => 
      item.q.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.a.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  // Toggle individual category
  const toggleCategory = (categoryIndex) => {
    if (activeCategories.includes(categoryIndex)) {
      setActiveCategories(activeCategories.filter(index => index !== categoryIndex));
    } else {
      setActiveCategories([...activeCategories, categoryIndex]);
    }
  };

  // Expand all categories
  const expandAllCategories = () => {
    const allIndexes = filteredData.map((_, index) => index);
    setActiveCategories(allIndexes);
  };

  // Collapse all categories
  const collapseAllCategories = () => {
    setActiveCategories([]);
    setActiveQuestion(null);
    setSearchTerm("");
  };

  // Auto-expand category if only one remains after search
  useEffect(() => {
    if (searchTerm && filteredData.length === 1) {
      setActiveCategories([0]);
    } else if (!searchTerm) {
      setActiveCategories([]);
    }
  }, [searchTerm, filteredData.length]);

  // Animate items on load
  useEffect(() => {
    const timer = setTimeout(() => {
      filteredData.forEach((_, index) => {
        setTimeout(() => {
          setVisibleItems(prev => [...prev, index]);
        }, index * 200);
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [filteredData]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto pt-24">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full mb-6 shadow-lg animate-bounce">
            <span className="text-4xl text-white">❓</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent">
            Frequently Asked Questions
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            Everything you need to know about our transparent crowdfunding platform
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <input
              type="text"
              placeholder="Search questions or answers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-6 py-4 rounded-2xl border-2 border-gray-300 focus:border-amber-500 focus:ring-4 focus:ring-amber-200 outline-none transition-all duration-300 shadow-lg bg-white"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <svg className="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          {searchTerm && (
            <p className="text-sm text-gray-600 mt-3 animate-fade-in text-center">
              Found {filteredData.reduce((acc, cat) => acc + cat.questions.length, 0)} results across {filteredData.length} categories
            </p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap justify-center gap-4 mb-12 animate-fade-in">
          <button 
            onClick={collapseAllCategories}
            className="px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-xl hover:from-amber-600 hover:to-yellow-600 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 border-2 border-amber-400"
          >
            Collapse All
          </button>
          <button 
            onClick={expandAllCategories}
            className="px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-xl hover:from-amber-600 hover:to-yellow-600 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 border-2 border-amber-400"
          >
            Expand All
          </button>
          <button 
            onClick={() => setSearchTerm("")}
            className="px-6 py-3 bg-gradient-to-r from-gray-700 to-black text-white rounded-xl hover:from-gray-800 hover:to-black transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 border-2 border-gray-600"
          >
            Clear Search
          </button>
        </div>

        {/* FAQ Content */}
        <div className="space-y-6">
          {filteredData.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl shadow-2xl border-2 border-amber-200">
              <div className="w-32 h-32 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-16 h-16 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No results found</h3>
              <p className="text-gray-600 max-w-md mx-auto">Try different search terms or browse all categories below</p>
            </div>
          ) : (
            filteredData.map((category, categoryIndex) => (
              <div
                key={categoryIndex}
                className={`bg-white rounded-3xl shadow-2xl border-2 border-amber-200 overflow-hidden transform transition-all duration-500 ${
                  visibleItems.includes(categoryIndex) 
                    ? 'translate-y-0 opacity-100 scale-100' 
                    : 'translate-y-8 opacity-0 scale-95'
                } hover:shadow-2xl hover:border-amber-300`}
              >
                {/* Category Header */}
                <div 
                  className="bg-gradient-to-r from-amber-500 to-yellow-500 p-6 cursor-pointer group"
                  onClick={() => toggleCategory(categoryIndex)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="text-3xl text-white group-hover:scale-110 transition-transform duration-300">
                        {category.icon}
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-white">{category.category}</h2>
                        <p className="text-amber-100 text-sm">
                          {category.questions.length} question{category.questions.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-2xl text-white transform transition-transform duration-300 group-hover:scale-125">
                      {activeCategories.includes(categoryIndex) ? '−' : '+'}
                    </span>
                  </div>
                </div>
                
                {/* Questions */}
                {activeCategories.includes(categoryIndex) && (
                  <div className="p-6 space-y-4 animate-fade-in">
                    {category.questions.map((item, questionIndex) => (
                      <div 
                        key={questionIndex} 
                        className="border-l-4 border-amber-400 pl-6 py-4 hover:bg-amber-50 rounded-r-xl transition-all duration-300 group"
                      >
                        <h3 
                          className="text-lg font-semibold text-gray-900 cursor-pointer hover:text-amber-700 mb-2 flex justify-between items-start group-hover:translate-x-2 transition-transform duration-300"
                          onClick={() => setActiveQuestion(activeQuestion === `${categoryIndex}-${questionIndex}` ? null : `${categoryIndex}-${questionIndex}`)}
                        >
                          <span className="flex-1 pr-4">{item.q}</span>
                          <span className="text-amber-500 transform transition-transform duration-300 flex-shrink-0">
                            {activeQuestion === `${categoryIndex}-${questionIndex}` ? '▲' : '▼'}
                          </span>
                        </h3>
                        {activeQuestion === `${categoryIndex}-${questionIndex}` && (
                          <div className="text-gray-700 animate-fade-in bg-amber-50 rounded-xl p-4 border border-amber-200">
                            {item.a}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Support Section */}
        <div className="mt-16 text-center animate-fade-in">
          <div className="bg-gradient-to-r from-amber-500 to-yellow-500 rounded-3xl p-8 text-white shadow-2xl">
            <h3 className="text-3xl font-bold mb-4">Still have questions?</h3>
            <p className="text-amber-100 text-lg mb-6 max-w-2xl mx-auto">
              Our support team is here to help you with any additional questions about our platform and services.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button className="px-8 py-3 bg-white text-amber-600 rounded-xl hover:bg-amber-50 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                Contact Support
              </button>
              <button className="px-8 py-3 bg-black text-white rounded-xl hover:bg-gray-800 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 border-2 border-gray-700">
                Schedule Call
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FAQ;