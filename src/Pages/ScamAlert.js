import React from "react";

function ScamAlert() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">⚠️</span>
          </div>
          <h1 className="text-5xl font-bold text-red-700 mb-4">
            Scam Alert
          </h1>
          <p className="text-xl text-gray-600">
            Stay vigilant and protect yourself from fraudulent activities
          </p>
        </div>

        {/* Content */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
            <h2 className="text-3xl font-bold text-red-700 mb-6">Common Scams</h2>
            <div className="space-y-6">
              <div className="p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                <h3 className="font-semibold text-red-800">Phishing Emails</h3>
                <p className="text-gray-700">Fraudsters impersonating our platform</p>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                <h3 className="font-semibold text-orange-800">Fake Investment Opportunities</h3>
                <p className="text-gray-700">Promising unrealistic returns</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up delay-100">
            <h2 className="text-3xl font-bold text-green-700 mb-6">Protection Tips</h2>
            <div className="space-y-4">
              <div className="flex items-start">
                <span className="text-green-500 text-xl mr-3">🔒</span>
                <div>
                  <h4 className="font-semibold">Verify Communications</h4>
                  <p className="text-gray-700">Always check official domains</p>
                </div>
              </div>
              <div className="flex items-start">
                <span className="text-green-500 text-xl mr-3">📧</span>
                <div>
                  <h4 className="font-semibold">Report Suspicious Activity</h4>
                  <p className="text-gray-700">Contact us immediately</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ScamAlert;