import React from "react";

function Compliance() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 sm:px-6 lg:px-8">
      {/* 🔽 ADDED pt-24 (or pt-20) for top spacing */}
      <div className="max-w-6xl mx-auto pt-24"> 
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-5xl font-bold text-blue-800 mb-4">
            Regulatory Compliance
          </h1>
          <p className="text-xl text-gray-600">
            Our commitment to legal and regulatory excellence
          </p>
        </div>

        {/* Content */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Main Content */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
            <h2 className="text-3xl font-bold text-blue-700 mb-6">
              Compliance Framework
            </h2>
            <div className="space-y-6 text-gray-700">
              <p>
                EternalShares is fully compliant with all applicable UAE laws and regulations 
                governing crowdfunding and investment management. We operate as a Professional LLC 
                under the Department of Economy and Tourism (DET) in Dubai Mainland, with activity 
                code 6499001 for Investment in Commercial Enterprises & Management.
              </p>
              
              <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-500">
                <h3 className="font-semibold text-blue-800 mb-3">Key Compliance Features:</h3>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    SCA Category 3C Fund Management License
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    DET Professional LLC Mainland Operations
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    CBUAE-approved Escrow Accounts
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    Anti-Money Laundering (AML) Compliance
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    Emiratization Policy Compliance
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6 animate-slide-up delay-100">
              <h3 className="text-xl font-bold text-blue-700 mb-4">Regulatory Partners</h3>
              <div className="space-y-3">
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  Securities and Commodities Authority (SCA)
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  Central Bank of UAE (CBUAE)
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  Department of Economy and Tourism (DET)
                </div>
                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  Financial Intelligence Unit (FIU)
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-6 animate-slide-up delay-200">
              <h3 className="text-xl font-bold text-blue-700 mb-4">Legal Framework</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">SCA Resolution No. 04/2016</span>
                  <span className="text-green-600">✓ Compliant</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Cabinet Resolution No. 36/2022</span>
                  <span className="text-green-600">✓ Compliant</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Federal Law No. 20/2018 (AML)</span>
                  <span className="text-green-600">✓ Compliant</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="font-medium">Federal Law No. 45/2021 (Data)</span>
                  <span className="text-green-600">✓ Compliant</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Compliance;