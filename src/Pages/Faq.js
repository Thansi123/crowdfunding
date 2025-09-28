import React, { useState, useEffect } from "react";

function FAQ() {
  const [activeCategories, setActiveCategories] = useState([]);
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const faqData = [
    {
      category: "General Questions (1-20)",
      questions: [
        {
            q: "1. What is EternalShares?",
            a: "EternalShares is a pioneering, 100% transparent crowdfunding platform operating under UAE regulations, connecting founders with qualified investors for private equity placements. We focus on high-growth startups and SMEs, offering milestone-based funding, daily audits, and ethical investor-founder interactions."
          },
          {
            q: "2. How does EternalShares ensure transparency?",
            a: "Transparency is core to our operations, achieved through real-time dashboards for project stages and financials, daily Google Meet updates with live demos, independent CPA audits shared with all stakeholders, secure escrow accounts for fund holding, and full compliance with SCA and CBUAE reporting requirements."
          },
          {
            q: "3. What is the minimum investment amount?",
            a: "The platform minimum is AED 100 per investment to make it accessible, but contributions are aggregated to meet SCA-qualified investor thresholds (minimum AED 500,000 per investor for professional status)."
          },
          {
            q: "4. Who can join as a founder?",
            a: "Any individual or entity with a viable project can apply as a founder, provided they pass AI validation, interviews, and background checks. Founders must be UAE residents or have valid visas, and projects must align with ethical and legal standards."
          },
          {
            q: "5. Who can join as an investor?",
            a: "Investors must be qualified under SCA criteria: net assets exceeding AED 1 million or annual income over AED 500,000. We welcome international investors compliant with UAE AML/KYC, with enhanced due diligence for high-risk profiles."
          },
          {
            q: "6. What fees does EternalShares charge?",
            a: "We charge a 5% fundraising fee on total capital raised, deducted from escrow upon release, and 10% of profits (after expenses), with the remaining 90% distributed to investors pro-rata. There are no hidden fees."
          },
          {
            q: "7. How are profits distributed?",
            a: "Profits are audited monthly or yearly, with 10% retained by EternalShares for management and the 90% split to investors based on their share percentage. Distributions are made via bank transfers or platform wallets."
          },
          {
            q: "8. What equity does EternalShares take?",
            a: "EternalShares takes 10-50% equity in projects to align interests and provide oversight, determined during agreement based on project risk and size. This ensures founders maintain control while benefiting from our monitoring and network."
          },
          {
            q: "9. Is EternalShares licensed?",
            a: "Yes, we hold SCA Category 3C Fund Management License for Collective Investment Schemes, DET Professional LLC for Mainland operations, and CBUAE approval for escrow accounts."
          },
          {
            q: "10. How does escrow work?",
            a: "Funds are held in CBUAE-licensed bank escrow accounts until funding goals and milestones are met, with tranche releases (e.g., 30% initial, 70% post-milestones). This protects investors from misuse."
          },
          {
            q: "11. What if a founder violates the agreement?",
            a: "Upon detection via audits or reports, funds are returned from escrow to investors, and the founder is restricted from future listings. We focus on resolution without discouragement."
          },
          {
            q: "12. Can I withdraw my investment?",
            a: "Withdrawals are possible via escrow refunds on project failures or violations, but otherwise locked until milestones or secondary market (post-2 years)."
          },
          {
            q: "13. How are disputes resolved?",
            a: "Disputes are resolved through DIAC arbitration as per agreements, with neutral mediators and full documentation provided. We aim for amicable solutions."
          },
          {
            q: "14. Is EternalShares available globally?",
            a: "Primarily focused on UAE and GCC, but open to international qualified investors compliant with UAE KYC/AML. Cross-border investments are supported with multi-currency options."
          },
          {
            q: "15. What currencies are supported?",
            a: "AED is primary for UAE operations, with USD for international investors. Conversions are handled at bank rates, with no additional fees from the platform."
          },
          {
            q: "16. How is AML/KYC handled?",
            a: "We use e-KYC (Jumio) for ID verification, source of funds checks, and enhanced due diligence for high-risk users. Suspicious activities are reported via GoAML."
          },
          {
            q: "17. What is the platform's success rate?",
            a: "Our projected success rate is 85%, based on rigorous AI validation, interviews, and audits. Historical data from similar platforms shows 70-90% completion."
          },
          {
            q: "18. Can I invest anonymously?",
            a: "No, anonymity is not allowed due to KYC/AML requirements. All investors must provide verified identity to comply with regulations."
          },
          {
            q: "19. How long does onboarding take?",
            a: "Onboarding takes 1-3 days for verification, including document submission and KYC checks. Founders may take longer due to interviews."
          },
          {
            q: "20. What is the minimum project funding goal?",
            a: "Minimum goals start at AED 50,000, scalable based on project scope. We assist founders in setting realistic targets during validation."
          }
        ]
      },
      {
        category: "Founder Questions (21-40)",
        questions: [
          {
            q: "21. How do I register as a founder?",
            a: "Visit the platform, click 'Register as Founder,' provide basic details like name, contact, and passport/Emirates ID. After submission, you'll receive confirmation and access to the dashboard."
          },
          {
            q: "22. What documents are needed for founders?",
            a: "Passport or Emirates ID, detailed business plan, CVs of key personnel, financial projections, and proof of any existing registrations."
          },
          {
            q: "23. Is there a fee for founders to list?",
            a: "No upfront listing fee; only the 5% fundraising fee on successful capital raised, deducted transparently from escrow."
          },
          {
            q: "24. How is project validation done?",
            a: "Initial AI screening analyzes feasibility, risks, and market potential (95% accuracy), followed by multi-round office-based interviews focusing on vision, ethics, and projections."
          },
          {
            q: "25. Can I update my project?",
            a: "Yes, via the founder dashboard; updates are reviewed and notified to investors in real-time to maintain transparency."
          },
          {
            q: "26. What if my project doesn't reach the goal?",
            a: "Funds are returned to investors via escrow; no penalties for founders, and we offer guidance to relaunch or refine the project."
          },
          {
            q: "27. How are shares transferred?",
            a: "Through notarized agreements, transferring 10-50% equity to EternalShares as nominee, with legal protections to ensure founder autonomy."
          },
          {
            q: "28. Who appoints the auditor?",
            a: "EternalShares appoints a certified CPA from a Big 4 firm for daily activity monitoring, with reports shared to all parties."
          },
          {
            q: "29. Can founders communicate with investors?",
            a: "Yes, through scheduled Google Meets, dashboard messages, and updates, moderated to prevent misconduct and ensure respectful interactions."
          },
          {
            q: "30. How is founder freedom ensured?",
            a: "We guarantee operational autonomy post-funding, with protections against investor interference, and a zero-tolerance policy for harassment."
          },
          {
            q: "31. What if investors insult me?",
            a: "Report immediately; we investigate and ban violators, enforcing our ethical commitment to protect founders from any form of harassment."
          },
          {
            q: "32. How long is the funding period?",
            a: "Typically 30-60 days, extendable based on progress, with real-time tracking to help founders engage their network effectively."
          },
          {
            q: "33. Can I run multiple projects?",
            a: "Yes, after successful completion of the first project, with priority given to proven founders to build long-term partnerships."
          },
          {
            q: "34. What is the profit reporting process?",
            a: "Founders submit monthly audited financials via dashboard; profits are verified, deducted (10%), and distributed, with full access for review."
          },
          {
            q: "35. How are milestones defined?",
            a: "Collaboratively in the agreement, based on project plan, with clear KPIs for fund releases to ensure accountability without restricting founder creativity."
          },
          {
            q: "36. Can I reject investors?",
            a: "Yes, if they violate ethics or pose risks, with platform support to maintain a positive community."
          },
          {
            q: "37. What support does EternalShares provide?",
            a: "Marketing tools, legal templates, network introductions, and ongoing guidance to help founders succeed without fees beyond agreed shares."
          },
          {
            q: "38. Is there a founder dashboard?",
            a: "Yes, a comprehensive tool for project management, investor communication, and real-time analytics to empower founders fully."
          },
          {
            q: "39. How is IP protected?",
            a: "Through agreements and trademark assistance (e.g., AED 7K allocation in funding), with EternalShares not claiming IP rights beyond equity."
          },
          {
            q: "40. Can I exit the platform?",
            a: "Yes, after fulfilling obligations like profit distributions, with buyback options for shares to ensure smooth transitions."
          }
        ]
      },
      {
        category: "Investor Questions (41-60)",
        questions: [
          {
            q: "41. How do I register as an investor?",
            a: "Create an account, submit KYC documents, and verify eligibility; process takes 1-3 days for qualified investors."
          },
          {
            q: "42. What documents are needed for investors?",
            a: "Passport/Emirates ID, proof of net assets/income, and source of funds declaration for AML compliance."
          },
          {
            q: "43. How do I browse projects?",
            a: "Via dashboard filters by sector, funding goal, ROI potential, with detailed profiles and risk disclosures."
          },
          {
            q: "44. Can I attend Google Meets?",
            a: "Yes, scheduled daily for invested projects, with recordings available for transparency."
          },
          {
            q: "45. How is my investment protected?",
            a: "Escrow holds, daily audits, refunds on violations, and insurance (AED 5M indemnity) against mismanagement."
          },
          {
            q: "46. What is the return process?",
            a: "Pro-rata based on shares, with monthly distributions via bank, tracked on dashboard."
          },
          {
            q: "47. Can I sell my shares?",
            a: "Yes, via secondary market after 2 years, with platform facilitation for liquidity."
          },
          {
            q: "48. How do I track investments?",
            a: "Real-time dashboard with stages, profits, and audit logs for complete visibility."
          },
          {
            q: "49. What if a project fails?",
            a: "Funds returned via escrow; no loss, with detailed post-mortem reports for learning."
          },
          {
            q: "50. Are taxes deducted?",
            a: "No withholding; investors report per local laws, with exemptions for funds pre-2026."
          },
          {
            q: "51. How are profits calculated?",
            a: "Based on audited financials, net of expenses, with hurdle rates for carried interest."
          },
          {
            q: "52. Can I invest in multiple projects?",
            a: "Yes, diversify across portfolio for risk management, with no limits for qualified investors."
          },
          {
            q: "53. What is the investor dashboard?",
            a: "A secure tool for tracking investments, profits, stages, and communications."
          },
          {
            q: "54. How is misconduct handled?",
            a: "Immediate investigation and bans; we protect founders from insult or harassment."
          },
          {
            q: "55. Can I communicate with founders?",
            a: "Yes, via moderated Google Meets and messages to ensure respectful interactions."
          },
          {
            q: "56. What payment methods are supported?",
            a: "Debit/credit cards, bank transfers, with secure gateways like Tap Payments."
          },
          {
            q: "57. How long is the lock-in period?",
            a: "Project-dependent, typically 2 years, with early exit options on secondary market."
          },
          {
            q: "58. Are there investment limits?",
            a: "Per SCA: AED 500K min for qualified; no upper limit but diversification recommended."
          },
          {
            q: "59. How are returns taxed?",
            a: "9% corporate tax on qualifying income, with exemptions for investment funds until 2026."
          },
          {
            q: "60. Can I get refunds?",
            a: "Yes, on project failures or violations, processed via escrow within 7 days."
          }
        ]
      },
      {
        category: "Fees and Profits (61-70)",
        questions: [
          {
            q: "61. What is the fundraising fee?",
            a: "5% on total capital raised, deducted transparently from escrow to cover platform operations and marketing."
          },
          {
            q: "62. What is the profit share?",
            a: "10% retained by EternalShares for management, with 90% distributed to investors pro-rata after audits."
          },
          {
            q: "63. Are there hidden fees?",
            a: "No, all fees are disclosed upfront in agreements and dashboards; we prioritize transparency."
          },
          {
            q: "64. How is the 10% profit calculated?",
            a: "Net of expenses, above an 8% hurdle rate, audited monthly to ensure fair distribution."
          },
          {
            q: "65. When are profits distributed?",
            a: "Monthly or yearly based on project cash flow, with notifications and detailed breakdowns provided."
          },
          {
            q: "66. What if no profits are made?",
            a: "No distributions; focus on project recovery with founder support and investor updates."
          },
          {
            q: "67. Is there a management fee?",
            a: "Included in the 10% profit share; no separate annual fee to keep costs low for all parties."
          },
          {
            q: "68. How are fees deducted?",
            a: "Automatically from escrow or profits, with full transaction logs available for review."
          },
          {
            q: "69. Can fees be waived?",
            a: "No waivers to maintain fairness; standard for all to ensure sustainability."
          },
          {
            q: "70. What is carried interest?",
            a: "10% on profits above hurdle, incentivizing performance while aligning with investor returns."
          }
        ]
      },
      {
        category: "Transparency and Security (71-80)",
        questions: [
          {
            q: "71. How are audits conducted?",
            a: "Daily by Big 4 CPA firms, covering financials, operations, and compliance, with reports shared via dashboard."
          },
          {
            q: "72. What is GoAML?",
            a: "UAE's system for suspicious transaction reporting, used for AML compliance with immediate alerts."
          },
          {
            q: "73. How is data protected?",
            a: "Compliant with Federal Law No. 45/2021 on Personal Data, with encryption, access controls, and annual audits."
          },
          {
            q: "74. What is the dashboard?",
            a: "A secure, real-time tool for tracking projects, finances, and communications, accessible on web and mobile."
          },
          {
            q: "75. How frequent are Google Meets?",
            a: "Daily for active projects, with recordings and transcripts for missed sessions to ensure inclusivity."
          },
          {
            q: "76. Who can see audit reports?",
            a: "All stakeholders via secure dashboard access, promoting trust and accountability."
          },
          {
            q: "77. What is escrow?",
            a: "CBUAE-approved third-party account holding funds until conditions met, with tripartite agreements."
          },
          {
            q: "78. How is fraud prevented?",
            a: "Through KYC/EDD, AI monitoring, transaction thresholds, and GoAML reporting for suspicious activities."
          },
          {
            q: "79. What is the risk framework?",
            a: "COSO-based, with identification, assessment, control, monitoring, and reporting of risks like market volatility."
          },
          {
            q: "80. How is privacy ensured?",
            a: "Data minimization, consent-based processing, and compliance with UAE and international privacy laws."
          }
        ]
      },
      {
        category: "Legal and Compliance (81-90)",
        questions: [
          {
            q: "81. What is SCA Category 3C?",
            a: "License for fund management of Collective Investment Schemes, allowing private placements under SCA rules."
          },
          {
            q: "82. What is Cabinet Resolution No. 36?",
            a: "UAE regulation for crowdfunding, prohibiting public solicitation and requiring qualified investors."
          },
          {
            q: "83. What is Federal Law No. 20/2018?",
            a: "Anti-Money Laundering law, mandating KYC, reporting, and risk-based approaches we fully implement."
          },
          {
            q: "84. What is the trade license?",
            a: "DET-issued Professional LLC for Dubai Mainland, activity code 6499001 for investment management."
          },
          {
            q: "85. What is Emiratization?",
            a: "Policy requiring hiring UAE nationals; we meet 20% quota in Year 1, scaling as per regulations."
          },
          {
            q: "86. What is GoAML?",
            a: "Platform for reporting suspicious transactions to UAE authorities within 10 days."
          },
          {
            q: "87. What is DIAC arbitration?",
            a: "Dubai International Arbitration Centre for resolving disputes fairly and efficiently."
          },
          {
            q: "88. What is the minimum capital?",
            a: "AED 10 million paid-up capital for fund operations, exceeding SCA requirements."
          },
          {
            q: "89. What is the tax rate?",
            a: "9% corporate tax on qualifying income, with exemptions for investment funds until 2026."
          },
          {
            q: "90. What is the investment activity code?",
            a: "6499001 - Investment in Commercial Enterprises & Management, with auxiliary code 6619000 for advisory."
          }
        ]
      },
      {
        category: "Technical and Support (91-100)",
        questions: [
          {
            q: "91. What technology is used?",
            a: "Python-based AI for validation, cloud infrastructure (AWS UAE) for security, and mobile apps for iOS/Android."
          },
          {
            q: "92. How do I reset my password?",
            a: "Use 'Forgot Password' on login page; secure link sent to registered email for reset."
          },
          {
            q: "93. Is there a mobile app?",
            a: "Yes, available on iOS and Android with full dashboard features and push notifications for updates."
          },
          {
            q: "94. How is the platform secured?",
            a: "SSL encryption, annual penetration tests, 2FA, and compliance with cyber security notices from CBUAE."
          },
          {
            q: "95. What if I face technical issues?",
            a: "24/7 support via chat, ticket system, or email, with average resolution time of 2 hours."
          },
          {
            q: "96. Can I integrate my bank?",
            a: "Yes, via secure API for payouts and verifications, supporting major UAE banks like Emirates NBD."
          },
          {
            q: "97. How is AI used?",
            a: "For project validation, risk scoring, fraud detection, and personalized investor matching, with 95% accuracy."
          },
          {
            q: "98. What browsers are supported?",
            a: "Latest versions of Chrome, Firefox, Edge, Safari; optimized for all major devices."
          },
          {
            q: "99. Is there customer support?",
            a: "Yes, multilingual 24/7 support via chat, phone, and email, with dedicated account managers for large investors."
          },
          {
            q: "100. How do I delete my account?",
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto pt-24">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-teal-800 mb-4 animate-fade-in">
            Frequently Asked Questions
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Everything you need to know about our transparent crowdfunding platform
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Search questions or answers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-6 py-4 rounded-2xl border border-gray-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all duration-300 shadow-lg"
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            {searchTerm && (
              <p className="text-sm text-gray-500 mt-2 animate-fade-in">
                Found {filteredData.reduce((acc, cat) => acc + cat.questions.length, 0)} results
              </p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap justify-center gap-4 mb-8 animate-fade-in">
          <button 
            onClick={collapseAllCategories}
            className="px-6 py-3 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors font-semibold"
          >
            Collapse All Categories
          </button>
          <button 
            onClick={expandAllCategories}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-semibold"
          >
            Expand All Categories
          </button>
          <button 
            onClick={() => setSearchTerm("")}
            className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
          >
            Clear Search
          </button>
        </div>

        {/* FAQ Content */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 animate-slide-up">
          {filteredData.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No results found</h3>
              <p className="text-gray-500">Try different search terms or browse all categories</p>
            </div>
          ) : (
            filteredData.map((category, categoryIndex) => (
              <div key={categoryIndex} className="mb-8 last:mb-0 border-b border-gray-100 last:border-b-0 pb-8 last:pb-0">
                <h2 
                  className="text-xl md:text-2xl font-bold text-orange-500 mb-4 cursor-pointer hover:text-orange-600 transition-colors flex justify-between items-center"
                  onClick={() => toggleCategory(categoryIndex)}
                >
                  <span>{category.category}</span>
                  <span className="text-2xl transform transition-transform duration-300">
                    {activeCategories.includes(categoryIndex) ? '−' : '+'}
                  </span>
                </h2>
                
                {activeCategories.includes(categoryIndex) && (
                  <div className="space-y-4 animate-fade-in">
                    {category.questions.map((item, questionIndex) => (
                      <div key={questionIndex} className="border-l-4 border-teal-500 pl-4 md:pl-6">
                        <h3 
                          className="text-lg font-semibold text-teal-700 cursor-pointer hover:text-teal-800 mb-2 flex justify-between items-start"
                          onClick={() => setActiveQuestion(activeQuestion === `${categoryIndex}-${questionIndex}` ? null : `${categoryIndex}-${questionIndex}`)}
                        >
                          <span className="flex-1 pr-4">{item.q}</span>
                          <span className="text-teal-500 transform transition-transform duration-300">
                            {activeQuestion === `${categoryIndex}-${questionIndex}` ? '▲' : '▼'}
                          </span>
                        </h3>
                        {activeQuestion === `${categoryIndex}-${questionIndex}` && (
                          <div className="text-gray-600 mb-4 animate-fade-in bg-teal-50 rounded-lg p-4">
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
        <div className="mt-8 text-center animate-fade-in">
          <p className="text-gray-600 mb-4">Still have questions?</p>
          <div className="flex flex-wrap justify-center gap-4">
            <button 
              onClick={collapseAllCategories}
              className="px-6 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
            >
              Collapse All
            </button>
            <button 
              onClick={expandAllCategories}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              Expand All
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FAQ;