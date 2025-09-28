import React from "react";

function Copyright() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 px-4 sm:px-6 lg:px-8">
      {/* 🔽 ADDED pt-24 */}
      <div className="max-w-4xl mx-auto pt-24">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">©</span>
          </div>
          <h1 className="text-5xl font-bold text-purple-800 mb-4">Copyright Information</h1>
          <p className="text-xl text-gray-600">
            Protecting intellectual property rights and content ownership
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-purple-700">Copyright Notice</h2>
          </div>
          
          <div className="prose prose-lg max-w-none text-gray-700 space-y-6">
            <p>
              All content on EternalShares, including but not limited to text, graphics, logos, 
              icons, images, audio clips, video clips, digital downloads, data compilations, 
              and software, is the property of EternalShares or its content suppliers and is 
              protected by UAE Federal Law No. 3 of 1987 on Copyright (as amended) and international 
              copyright treaties.
            </p>
            
            <p>
              © 2025 EternalShares. All rights reserved. Unauthorized use, reproduction, modification, 
              distribution, transmission, or display of any content is strictly prohibited and may 
              result in civil and criminal penalties, including fines up to AED 500,000 and imprisonment 
              under UAE law.
            </p>
            
            <div className="bg-purple-50 p-6 rounded-lg border-l-4 border-purple-500">
              <h3 className="font-semibold text-purple-800 mb-3">Important Points:</h3>
              <ul className="space-y-2">
                <li className="flex items-center">
                  <span className="text-purple-500 mr-2">•</span>
                  Trademarks: "EternalShares" and logos are registered; unauthorized use prohibited
                </li>
                <li className="flex items-center">
                  <span className="text-purple-500 mr-2">•</span>
                  User Content: Founders/investors grant limited license for platform use
                </li>
                <li className="flex items-center">
                  <span className="text-purple-500 mr-2">•</span>
                  Violations: Report suspected infringements; we investigate and enforce via legal channels
                </li>
                <li className="flex items-center">
                  <span className="text-purple-500 mr-2">•</span>
                  DMCA Policy: Submit notices with evidence for prompt review and action
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Copyright;