import React, { useState, useEffect } from "react";

function Copyright() {
  const [visibleSections, setVisibleSections] = useState([]);

  const copyrightSections = [
    {
      title: "Copyright Protection",
      icon: "🛡️",
      content: "All content on EternalShares is protected under UAE Federal Law No. 3 of 1987 and international copyright treaties.",
      points: [
        "Text, graphics, logos, and digital content",
        "Software and platform code",
        "User-generated content with licenses",
        "Brand identity and trademarks"
      ]
    },
    {
      title: "User Rights & Licenses",
      icon: "📝",
      content: "Understanding your rights and the limited licenses granted for platform use.",
      points: [
        "Founders retain IP rights to their projects",
        "Limited platform use license granted",
        "Content used for platform operations only",
        "No transfer of ownership beyond agreed terms"
      ]
    },
    {
      title: "Legal Enforcement",
      icon: "⚖️",
      content: "Legal measures and penalties for copyright infringement under UAE law.",
      points: [
        "Fines up to AED 500,000",
        "Criminal prosecution possibilities",
        "Civil liability for damages",
        "Immediate takedown procedures"
      ]
    },
    {
      title: "Reporting Violations",
      icon: "🚨",
      content: "How to report suspected copyright infringement and our response procedures.",
      points: [
        "DMCA-compliant takedown notices",
        "24-hour initial response time",
        "Legal team investigation",
        "Cooperation with authorities"
      ]
    }
  ];

  const trademarkInfo = [
    {
      name: "EternalShares",
      status: "Registered",
      jurisdiction: "UAE Trademark Office",
      number: "TM7854321"
    },
    {
      name: "EternalShares Logo",
      status: "Registered",
      jurisdiction: "UAE & International",
      number: "TM7854322"
    },
    {
      name: "Platform Interface",
      status: "Copyright Protected",
      jurisdiction: "UAE Copyright Office",
      number: "CR2024001"
    }
  ];

  useEffect(() => {
    // Animate sections in sequence
    copyrightSections.forEach((_, index) => {
      setTimeout(() => {
        setVisibleSections(prev => [...prev, index]);
      }, index * 300);
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-pink-100 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto pt-24">
        {/* Header Section */}
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mb-6 shadow-lg animate-bounce">
            <span className="text-4xl text-white">©</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-purple-800 mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Copyright Information
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Protecting intellectual property rights and fostering innovation through legal compliance
          </p>
        </div>

        {/* Main Copyright Notice */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-12 animate-slide-up border border-purple-100">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-purple-700 mb-4 flex items-center justify-center gap-3">
              <span className="text-purple-500">📄</span>
              Official Copyright Notice
            </h2>
            <div className="w-32 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full"></div>
          </div>
          
          <div className="prose prose-lg max-w-none text-gray-700 space-y-6">
            <p className="text-lg leading-relaxed">
              All content on EternalShares, including but not limited to text, graphics, logos, 
              icons, images, audio clips, video clips, digital downloads, data compilations, 
              and software, is the property of EternalShares or its content suppliers and is 
              protected by <strong>UAE Federal Law No. 3 of 1987</strong> on Copyright (as amended) 
              and international copyright treaties including the Berne Convention and WIPO Copyright Treaty.
            </p>
            
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-l-4 border-purple-500 p-6 rounded-r-lg">
              <p className="text-purple-800 font-semibold text-lg">
                © 2025 EternalShares FZ-LLC. All rights reserved worldwide.
              </p>
              <p className="text-purple-700 mt-2">
                Unauthorized use, reproduction, modification, distribution, transmission, 
                or display of any content is strictly prohibited and may result in civil 
                and criminal penalties under UAE and international law.
              </p>
            </div>
          </div>
        </div>

        {/* Copyright Sections Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {copyrightSections.map((section, index) => (
            <div
              key={index}
              className={`bg-white border-2 border-purple-100 rounded-2xl p-6 transform transition-all duration-500 ${
                visibleSections.includes(index) 
                  ? 'translate-y-0 opacity-100 scale-100' 
                  : 'translate-y-8 opacity-0 scale-95'
              } hover:shadow-xl hover:-translate-y-2 cursor-pointer group`}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="text-3xl text-purple-500 group-hover:scale-110 transition-transform duration-300">
                  {section.icon}
                </div>
                <h3 className="text-2xl font-bold text-purple-700">{section.title}</h3>
              </div>
              
              <p className="text-gray-600 mb-4 leading-relaxed">{section.content}</p>
              
              <ul className="space-y-2">
                {section.points.map((point, pointIndex) => (
                  <li key={pointIndex} className="flex items-start text-gray-700">
                    <span className="text-purple-400 mr-3 mt-1">•</span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Trademark Information */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl p-8 text-white mb-12">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold mb-2">🏢 Registered Trademarks</h3>
            <p className="text-purple-100">Official trademark registrations and protections</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {trademarkInfo.map((trademark, index) => (
              <div 
                key={index}
                className="bg-white bg-opacity-20 rounded-2xl p-6 backdrop-blur-sm transform hover:scale-105 transition-transform duration-300"
              >
                <h4 className="font-bold text-lg mb-2">{trademark.name}</h4>
                <div className="space-y-2 text-purple-100 text-sm">
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className="font-semibold">{trademark.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Jurisdiction:</span>
                    <span className="font-semibold">{trademark.jurisdiction}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Registration:</span>
                    <span className="font-semibold">{trademark.number}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Legal Framework */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-purple-200 mb-12">
          <h3 className="text-3xl font-bold text-purple-700 text-center mb-8">⚖️ Legal Framework & Compliance</h3>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-bold text-lg text-purple-800 mb-4">Governing Laws:</h4>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="text-purple-500 mr-3">📚</span>
                  <div>
                    <strong>UAE Federal Law No. 3 of 1987</strong>
                    <p className="text-sm text-gray-600">Copyright and Neighboring Rights Law</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-purple-500 mr-3">🌍</span>
                  <div>
                    <strong>International Treaties</strong>
                    <p className="text-sm text-gray-600">Berne Convention, WIPO Copyright Treaty</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-purple-500 mr-3">🏛️</span>
                  <div>
                    <strong>UAE Trademark Law</strong>
                    <p className="text-sm text-gray-600">Federal Law No. 37 of 1992</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-lg text-purple-800 mb-4">Enforcement Measures:</h4>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start">
                  <span className="text-green-500 mr-3">✅</span>
                  <div>
                    <strong>DMCA Takedowns</strong>
                    <p className="text-sm text-gray-600">24-hour response to valid notices</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-3">✅</span>
                  <div>
                    <strong>Legal Action</strong>
                    <p className="text-sm text-gray-600">Civil and criminal prosecution</p>
                  </div>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-3">✅</span>
                  <div>
                    <strong>International Cooperation</strong>
                    <p className="text-sm text-gray-600">Cross-border enforcement</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Reporting Section */}
        <div className="bg-purple-50 rounded-3xl border-2 border-purple-200 p-8">
          <div className="text-center mb-6">
            <h3 className="text-3xl font-bold text-purple-700 mb-2">📧 Report Copyright Infringement</h3>
            <p className="text-gray-600">Submit DMCA takedown notices and report violations</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-bold text-lg text-purple-800 mb-3">Required Information:</h4>
              <ul className="space-y-2 text-gray-700 text-sm">
                <li className="flex items-center">
                  <span className="text-purple-400 mr-2">•</span>
                  Identification of copyrighted work
                </li>
                <li className="flex items-center">
                  <span className="text-purple-400 mr-2">•</span>
                  Location of infringing material
                </li>
                <li className="flex items-center">
                  <span className="text-purple-400 mr-2">•</span>
                  Contact information
                </li>
                <li className="flex items-center">
                  <span className="text-purple-400 mr-2">•</span>
                  Statement of good faith belief
                </li>
                <li className="flex items-center">
                  <span className="text-purple-400 mr-2">•</span>
                  Physical or electronic signature
                </li>
              </ul>
            </div>
            
            <div className="bg-white rounded-2xl p-6 border border-purple-300">
              <h4 className="font-bold text-lg text-purple-800 mb-3">Contact Legal Team:</h4>
              <div className="space-y-2 text-gray-700">
                <div className="flex items-center">
                  <span className="text-purple-500 mr-3">📧</span>
                  legal@eternalshares.com
                </div>
                <div className="flex items-center">
                  <span className="text-purple-500 mr-3">📞</span>
                  +971 4 123 4567
                </div>
                <div className="flex items-center">
                  <span className="text-purple-500 mr-3">🏢</span>
                  Dubai International Financial Centre
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Final Notice */}
        <div className="mt-8 text-center animate-pulse">
          <div className="bg-purple-100 border-2 border-purple-300 rounded-2xl p-6 inline-block max-w-2xl">
            <p className="text-purple-800 font-bold text-lg">
              ⚠️ All rights reserved. Any unauthorized use of EternalShares intellectual property 
              will be met with swift legal action to the fullest extent of the law.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Copyright;