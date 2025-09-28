import React from "react";

function Copyright() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-5xl font-bold text-purple-800 mb-4">
            Copyright Information
          </h1>
          <p className="text-xl text-gray-600">
            Protecting intellectual property rights and content ownership
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">©</span>
            </div>
            <h2 className="text-3xl font-bold text-purple-700">Copyright Notice</h2>
          </div>
          
          <div className="prose prose-lg max-w-none text-gray-700">
            <p>
              All content on EternalShares, including but not limited to text, graphics, logos, 
              icons, images, audio clips, video clips, digital downloads, data compilations, 
              and software, is the property of EternalShares or its content suppliers...
            </p>
            
            <div className="bg-purple-50 p-6 rounded-lg mt-6">
              <h3 className="font-semibold text-purple-800 mb-3">Important Points:</h3>
              <ul className="space-y-2">
                <li>• Unauthorized use may result in fines up to AED 500,000</li>
                <li>• Users grant limited license for platform use</li>
                <li>• Report violations through our legal team</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Copyright;