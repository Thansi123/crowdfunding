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

  const complianceMeasures = [
    {
      icon: "✅",
      title: "DMCA Takedowns",
      description: "24-hour response to valid notices",
      details: "Immediate action on verified copyright infringement reports"
    },
    {
      icon: "⚡",
      title: "Rapid Response",
      description: "Quick investigation and resolution",
      details: "Dedicated legal team for fast case processing"
    },
    {
      icon: "🛡️",
      title: "Content Protection",
      description: "Proactive monitoring systems",
      details: "Advanced algorithms to detect and prevent infringement"
    },
    {
      icon: "🌍",
      title: "International Cooperation",
      description: "Cross-border enforcement",
      details: "Global legal partnerships for worldwide protection"
    },
    {
      icon: "📊",
      title: "Compliance Audits",
      description: "Regular system reviews",
      details: "Continuous monitoring and improvement of compliance processes"
    },
    {
      icon: "🔒",
      title: "Legal Action",
      description: "Civil and criminal prosecution",
      details: "Full legal support for rights enforcement"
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
      <div className="max-w-6xl mx-auto pt-24 pb-16">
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
              protected 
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

        {/* Legal Framework & Compliance */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-purple-200 mb-12">
          <h3 className="text-3xl font-bold text-purple-700 text-center mb-8">⚖️ Legal Framework & Compliance</h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {complianceMeasures.map((measure, index) => (
              <div 
                key={index}
                className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-2xl p-6 transform hover:scale-105 transition-all duration-300 hover:shadow-lg group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-2xl bg-white rounded-full p-3 shadow-sm group-hover:scale-110 transition-transform duration-300">
                    {measure.icon}
                  </div>
                  <h4 className="font-bold text-lg text-purple-800">{measure.title}</h4>
                </div>
                
                <p className="text-purple-700 font-semibold text-sm mb-2">
                  {measure.description}
                </p>
                
                <p className="text-gray-600 text-sm leading-relaxed">
                  {measure.details}
                </p>
              </div>
            ))}
          </div>

         
        </div>

        {/* Reporting Section */}
        <div className="bg-purple-50 rounded-3xl border-2 border-purple-200 p-8 mb-12">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-purple-700 mb-2">📧 Report Copyright Infringement</h3>
            <p className="text-gray-600">Submit DMCA takedown notices and report violations</p>
            <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full mt-4"></div>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100">
              <h4 className="font-bold text-xl text-purple-800 mb-6 text-center">Required Information for DMCA Takedown Notice</h4>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="bg-purple-100 rounded-lg p-3 mr-4">
                      <span className="text-purple-600 font-bold">1</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-purple-700 mb-1">Identification of Work</h5>
                      <p className="text-gray-600 text-sm">Detailed description of the copyrighted work claimed to be infringed</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-purple-100 rounded-lg p-3 mr-4">
                      <span className="text-purple-600 font-bold">2</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-purple-700 mb-1">Infringing Material Location</h5>
                      <p className="text-gray-600 text-sm">URLs or specific locations of the allegedly infringing material</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-purple-100 rounded-lg p-3 mr-4">
                      <span className="text-purple-600 font-bold">3</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-purple-700 mb-1">Contact Information</h5>
                      <span className="text-purple-500 mr-3">📧 legal@eternalshares.com</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start">
                    <div className="bg-purple-100 rounded-lg p-3 mr-4">
                      <span className="text-purple-600 font-bold">4</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-purple-700 mb-1">Good Faith Statement</h5>
                      <p className="text-gray-600 text-sm">Statement that you believe the use is not authorized</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-purple-100 rounded-lg p-3 mr-4">
                      <span className="text-purple-600 font-bold">5</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-purple-700 mb-1">Accuracy Statement</h5>
                      <p className="text-gray-600 text-sm">Statement that the information provided is accurate</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-purple-100 rounded-lg p-3 mr-4">
                      <span className="text-purple-600 font-bold">6</span>
                    </div>
                    <div>
                      <h5 className="font-semibold text-purple-700 mb-1">Signature</h5>
                      <p className="text-gray-600 text-sm">Physical or electronic signature of copyright owner</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-sm text-center">
                  <strong>Note:</strong> Submitting false claims may result in legal liability. 
                  Please ensure all information provided is accurate and complete.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Final Notice */}
        <div className="text-center">
          <div className="bg-purple-100 border-2 border-purple-300 rounded-2xl p-6 inline-block max-w-2xl animate-pulse">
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